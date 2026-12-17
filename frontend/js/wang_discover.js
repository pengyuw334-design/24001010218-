/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-12-07 | 大模型：Gemini 4 Hydrogen */

let wang_disc_state = {
  wang_category: "全部",
  wang_style: "全部",
  wang_orientation: "全部",
  wang_sort: "likes",
  wang_page: 1,
  wang_page_size: 12
};

const wang_disc_cat_kw = {
  "全部": "",
  "插画": "イラスト",
  "漫画": "漫画",
  "动图": "うごイラ",
  "小说封面": "小説表紙",
  "概念设定": "風景"
};

const wang_disc_style_kw = {
  "全部": "",
  "日系厚涂": "厚塗り",
  "赛博朋克": "サイバーパンク",
  "水彩轻透": "水彩",
  "古风国潮": "中華風",
  "赛璐璐": "オリジナル",
  "像素治愈": "ドット絵"
};

function wang_match_orient(wang_item, wang_orient) {
  if (!wang_orient || wang_orient === "全部") return true;
  const wang_w = Number(wang_item.wang_width || 1000);
  const wang_h = Number(wang_item.wang_height || 1000);
  if (wang_orient === "landscape") return wang_w > wang_h * 1.08;
  if (wang_orient === "portrait") return wang_h > wang_w * 1.08;
  if (wang_orient === "square") return Math.abs(wang_w - wang_h) <= Math.max(wang_w, wang_h) * 0.12;
  return true;
}

async function wang_load_discover_mirror() {
  const wang_grid = document.getElementById("wang_discover_grid");
  const wang_badge = document.getElementById("wang_discover_total_badge");
  const wang_desc = document.getElementById("wang_discover_source_desc");

  if (wang_desc) {
    wang_desc.textContent = `当前数据源：Pixiv 实时镜像源 (${wang_get_mirror_host()}) · 全年龄安全过滤`;
  }

  const wang_cat_q = wang_disc_cat_kw[wang_disc_state.wang_category] || "";
  const wang_sty_q = wang_disc_style_kw[wang_disc_state.wang_style] || "";
  const wang_combined_q = [wang_cat_q, wang_sty_q].filter(Boolean).join(" ");

  let wang_items = [];
  if (!wang_combined_q) {
    const wang_rank_mode_map = {
      likes: "daily",
      bookmarks: "weekly",
      views: "monthly",
      newest: "rookie"
    };
    const wang_rmode = wang_rank_mode_map[wang_disc_state.wang_sort] || "daily";
    const wang_mres = await wang_api_mirror_ranking(wang_rmode, 1);
    wang_items = wang_mres.wang_items || [];
  } else {
    const wang_sres = await wang_api_mirror_search(wang_combined_q, 1);
    wang_items = wang_sres.wang_items || [];
  }

  const wang_filtered = wang_items.filter((wang_it) => wang_match_orient(wang_it, wang_disc_state.wang_orientation));
  const wang_total = wang_filtered.length;
  const wang_start = (wang_disc_state.wang_page - 1) * wang_disc_state.wang_page_size;
  const wang_paged = wang_filtered.slice(wang_start, wang_start + wang_disc_state.wang_page_size);

  if (wang_badge) {
    wang_badge.textContent = `镜像源共筛选出 ${wang_total} 件全年龄作品`;
  }

  if (!wang_paged.length) {
    wang_grid.innerHTML = `<div style="grid-column:span 6;text-align:center;padding:60px 20px;background:var(--wang-surface2);border-radius:12px;">
      <i class="wang_iconfont wang_icon_image" style="font-size:40px;color:var(--wang-text-muted);"></i>
      <p style="margin-top:10px;color:var(--wang-text-sub);">镜像结果中暂无符合该筛选条件的作品，试试重置筛选或切换分类。</p>
    </div>`;
    document.getElementById("wang_discover_pagination").innerHTML = "";
    return;
  }

  wang_grid.innerHTML = wang_paged.map((wang_art) => wang_render_mirror_card(wang_art)).join("");
  wang_attach_img_fallback(wang_grid);
  wang_render_pagination("wang_discover_pagination", wang_disc_state.wang_page, wang_disc_state.wang_page_size, wang_total, (wang_next) => {
    wang_disc_state.wang_page = wang_next;
    wang_load_discover_list();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

async function wang_load_discover_list() {
  const wang_grid = document.getElementById("wang_discover_grid");
  const wang_badge = document.getElementById("wang_discover_total_badge");
  const wang_desc = document.getElementById("wang_discover_source_desc");
  if (!wang_grid) return;

  wang_grid.innerHTML = `<div class="wang_skeleton" style="height:210px;"></div>`.repeat(6);

  if (wang_get_source_mode() === "mirror") {
    try {
      await wang_load_discover_mirror();
      return;
    } catch (wang_merr) {
      console.error("[wang_discover] 镜像源加载失败，自动回退本地 Supabase:", wang_merr);
      wang_show_toast("镜像源繁忙，已自动回退至本地 Supabase 画廊", "info");
    }
  }

  if (wang_desc) {
    wang_desc.textContent = "按作品分类、绘画流派、画幅比例与人气维度自由筛选（JSON 数据实时来自 Supabase）";
  }

  try {
    const wang_res = await wang_api_fetch_artworks({
      wang_category: wang_disc_state.wang_category,
      wang_style: wang_disc_state.wang_style,
      wang_orientation: wang_disc_state.wang_orientation,
      wang_sort: wang_disc_state.wang_sort,
      wang_page: wang_disc_state.wang_page,
      wang_limit: wang_disc_state.wang_page_size
    });

    if (wang_badge) {
      wang_badge.textContent = `共筛选出 ${wang_res.wang_total} 件作品`;
    }

    if (!wang_res.wang_items.length) {
      wang_grid.innerHTML = `<div style="grid-column:span 6;text-align:center;padding:60px 20px;background:#fff;border-radius:16px;border:1px solid var(--wang-border);">
        <i class="wang_iconfont wang_icon_image" style="font-size:40px;color:var(--wang-text-muted);"></i>
        <p style="margin-top:10px;color:var(--wang-text-sub);">没有符合当前筛选条件的作品，试试重置筛选条件吧。</p>
      </div>`;
      document.getElementById("wang_discover_pagination").innerHTML = "";
      return;
    }

    wang_grid.innerHTML = wang_res.wang_items.map((wang_art) => wang_render_artwork_card(wang_art)).join("");
    wang_bind_card_actions(wang_grid);
    wang_render_pagination("wang_discover_pagination", wang_disc_state.wang_page, wang_disc_state.wang_page_size, wang_res.wang_total, (wang_next) => {
      wang_disc_state.wang_page = wang_next;
      wang_load_discover_list();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  } catch (wang_err) {
    wang_grid.innerHTML = `<p style="color:#dc2626;">加载失败：${wang_escape_html(wang_err.message)}</p>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  let wang_url_cat = wang_get_param("category").trim();
  if (wang_url_cat === "小说") wang_url_cat = "小说封面";
  if (wang_url_cat) {
    wang_disc_state.wang_category = wang_url_cat;
  }

  wang_render_shell(wang_get_discover_nav_key(wang_disc_state.wang_category, "discover_all"));

  function wang_sync_discover_nav() {
    wang_set_sidebar_active(wang_get_discover_nav_key(wang_disc_state.wang_category, "discover_all"));
    if (window.history && typeof window.history.replaceState === "function") {
      const wang_next_url = wang_disc_state.wang_category && wang_disc_state.wang_category !== "全部"
        ? `./discover.html?category=${encodeURIComponent(wang_disc_state.wang_category)}`
        : "./discover.html";
      window.history.replaceState(null, "", wang_next_url);
    }
  }

  document.querySelectorAll("#wang_discover_tabs .wang_tab_btn").forEach((wang_tab) => {
    const wang_cat = wang_tab.getAttribute("data-wang-cat");
    wang_tab.classList.toggle("wang_tab_btn_active", wang_cat === wang_disc_state.wang_category);
    wang_tab.addEventListener("click", () => {
      document.querySelectorAll("#wang_discover_tabs .wang_tab_btn").forEach((wang_b) => wang_b.classList.remove("wang_tab_btn_active"));
      wang_tab.classList.add("wang_tab_btn_active");
      wang_disc_state.wang_category = wang_cat;
      wang_disc_state.wang_page = 1;
      wang_sync_discover_nav();
      wang_load_discover_list();
    });
  });

  ["wang_disc_style", "wang_disc_orient", "wang_disc_sort"].forEach((wang_id) => {
    const wang_el = document.getElementById(wang_id);
    if (!wang_el) return;
    wang_el.addEventListener("change", () => {
      wang_disc_state.wang_style = document.getElementById("wang_disc_style").value;
      wang_disc_state.wang_orientation = document.getElementById("wang_disc_orient").value;
      wang_disc_state.wang_sort = document.getElementById("wang_disc_sort").value;
      wang_disc_state.wang_page = 1;
      wang_load_discover_list();
    });
  });

  const wang_reset = document.getElementById("wang_disc_reset_btn");
  if (wang_reset) {
    wang_reset.addEventListener("click", () => {
      wang_disc_state = { wang_category: "全部", wang_style: "全部", wang_orientation: "全部", wang_sort: "likes", wang_page: 1, wang_page_size: 12 };
      document.getElementById("wang_disc_style").value = "全部";
      document.getElementById("wang_disc_orient").value = "全部";
      document.getElementById("wang_disc_sort").value = "likes";
      document.querySelectorAll("#wang_discover_tabs .wang_tab_btn").forEach((wang_b) => {
        wang_b.classList.toggle("wang_tab_btn_active", wang_b.getAttribute("data-wang-cat") === "全部");
      });
      wang_sync_discover_nav();
      wang_load_discover_list();
    });
  }

  wang_load_discover_list();
});

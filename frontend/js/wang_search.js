/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-11-30 | 大模型：Gemini 4 Hydrogen */

let wang_search_tag = "";
let wang_tags_cache = [];

function wang_render_search_history_chips() {
  const wang_box = document.getElementById("wang_search_hist_list");
  if (!wang_box) return;
  const wang_list = wang_get_search_history();
  if (!wang_list.length) {
    wang_box.innerHTML = `<span style="font-size:12px;color:var(--wang-text-muted);">暂无历史搜索</span>`;
    return;
  }
  wang_box.innerHTML = wang_list.map((wang_kw) =>
    `<button type="button" class="wang_chip_link" data-wang-hist-kw="${wang_escape_html(wang_kw)}">${wang_escape_html(wang_kw)}</button>`
  ).join("") + `<button type="button" class="wang_chip_link" id="wang_clear_hist_inline" style="color:#dc2626;">清除历史</button>`;

  wang_box.querySelectorAll("[data-wang-hist-kw]").forEach((wang_btn) => {
    wang_btn.addEventListener("click", () => {
      const wang_val = wang_btn.getAttribute("data-wang-hist-kw");
      document.getElementById("wang_search_kw").value = wang_val;
      wang_search_tag = "";
      wang_run_search();
    });
  });

  const wang_clr = document.getElementById("wang_clear_hist_inline");
  if (wang_clr) {
    wang_clr.addEventListener("click", () => {
      localStorage.removeItem("wang_pixiv_search_history");
      wang_render_search_history_chips();
    });
  }
}

async function wang_load_tag_cloud() {
  const wang_cloud = document.getElementById("wang_search_tag_cloud");
  if (!wang_cloud) return;
  try {
    const wang_tags = await wang_api_fetch_tags();
    wang_tags_cache = wang_tags || [];
    wang_cloud.innerHTML = wang_tags_cache.map((wang_t) => {
      const wang_active = wang_search_tag === wang_t.wang_name;
      return `
        <button type="button" class="wang_btn wang_btn_sm wang_trans_btn"
          data-wang-tag-btn="${wang_escape_html(wang_t.wang_name)}"
          style="background:${wang_active ? wang_escape_html(wang_t.wang_color) : "#f1f5f9"};color:${wang_active ? "#fff" : "#334155"};border-color:${wang_active ? "transparent" : "#e2e8f0"};">
          #${wang_escape_html(wang_t.wang_name)} <span style="opacity:0.75;font-size:11px;">(${wang_t.wang_heat_score})</span>
        </button>
      `;
    }).join("");

    wang_cloud.querySelectorAll("[data-wang-tag-btn]").forEach((wang_btn) => {
      wang_btn.addEventListener("click", () => {
        const wang_clicked = wang_btn.getAttribute("data-wang-tag-btn");
        wang_search_tag = wang_search_tag === wang_clicked ? "" : wang_clicked;
        wang_load_tag_cloud();
        wang_run_search();
      });
    });
  } catch (wang_err) {
    console.error("[wang_search] 标签云加载失败:", wang_err);
  }
}

async function wang_run_search() {
  const wang_kw = (document.getElementById("wang_search_kw").value || "").trim();
  const wang_cat = document.getElementById("wang_search_cat").value || "全部";
  const wang_grid = document.getElementById("wang_search_results_grid");
  const wang_heading = document.getElementById("wang_search_result_heading");
  const wang_badge = document.getElementById("wang_search_count_badge");
  if (!wang_grid) return;

  if (wang_kw) {
    wang_push_search_history(wang_kw);
    wang_render_search_history_chips();
  }

  let wang_title_text = "全部作品检索结果";
  if (wang_search_tag) wang_title_text = `标签 #${wang_search_tag} 的作品`;
  else if (wang_kw) wang_title_text = `关键词 “${wang_kw}” 的搜索结果`;
  if (wang_heading) wang_heading.innerHTML = `<i class="wang_iconfont wang_icon_image"></i> ${wang_escape_html(wang_title_text)}`;

  try {
    if (wang_get_source_mode() === "mirror") {
      if (wang_search_tag && !wang_tags_cache.length) {
        try { wang_tags_cache = (await wang_api_fetch_tags()) || []; } catch (_) {}
      }
      const wang_tag_obj = wang_tags_cache.find((wang_t) => wang_t.wang_name === wang_search_tag);
      const wang_mq = (wang_tag_obj && wang_tag_obj.wang_jp_alias) || wang_search_tag || wang_kw || "オリジナル";
      const wang_mres = await wang_api_mirror_search(wang_mq, 1);
      const wang_items = wang_mres.wang_items || [];
      if (wang_badge) wang_badge.textContent = `镜像源返回 ${wang_items.length} 件安全作品`;
      if (!wang_items.length) {
        wang_grid.innerHTML = `<div style="grid-column:span 6;text-align:center;padding:56px;background:var(--wang-surface2);border-radius:12px;">镜像源未检索到相关作品</div>`;
        return;
      }
      wang_grid.innerHTML = wang_items.slice(0, 30).map((wang_item) => wang_render_mirror_card(wang_item)).join("");
      wang_attach_img_fallback(wang_grid);
      return;
    }
    const wang_res = await wang_api_fetch_artworks({
      wang_keyword: wang_kw,
      wang_tag: wang_search_tag,
      wang_category: wang_cat,
      wang_sort: "likes",
      wang_limit: 24,
      wang_page: 1
    });
    if (wang_badge) wang_badge.textContent = `匹配 ${wang_res.wang_total} 件作品`;
    if (!wang_res.wang_items.length) {
      wang_grid.innerHTML = `<div style="grid-column:span 4;text-align:center;padding:56px;background:#fff;border-radius:14px;border:1px solid var(--wang-border);">未找到相关作品，请尝试更换关键词或点击其他热门标签。</div>`;
      return;
    }
    wang_grid.innerHTML = wang_res.wang_items.map((wang_art) => wang_render_artwork_card(wang_art)).join("");
    wang_bind_card_actions(wang_grid);
  } catch (wang_err) {
    wang_grid.innerHTML = `<p style="color:#dc2626;">搜索出错：${wang_escape_html(wang_err.message)}</p>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  wang_render_shell("search");
  const wang_q = wang_get_param("q");
  const wang_tag = wang_get_param("tag");
  if (wang_q) {
    document.getElementById("wang_search_kw").value = wang_q;
    const wang_top_in = document.getElementById("wang_top_search_input");
    if (wang_top_in) wang_top_in.value = wang_q;
  }
  if (wang_tag) wang_search_tag = wang_tag;

  wang_render_search_history_chips();
  wang_load_tag_cloud();
  wang_run_search();

  document.getElementById("wang_search_page_form").addEventListener("submit", (wang_e) => {
    wang_e.preventDefault();
    wang_run_search();
  });
  document.getElementById("wang_search_cat").addEventListener("change", wang_run_search);
});

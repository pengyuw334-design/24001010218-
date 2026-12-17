/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-12-07 | 大模型：Gemini 4 Hydrogen */

let wang_home_category = "全部";
let wang_home_sort = "likes";
let wang_carousel_index = 0;
let wang_carousel_timer = null;

function wang_init_carousel(wang_reset_idx = false) {
  const wang_track = document.getElementById("wang_carousel_track");
  const wang_dots_box = document.getElementById("wang_carousel_dots");
  const wang_hero = document.getElementById("wang_hero_carousel");
  const wang_prev = document.getElementById("wang_carousel_prev");
  const wang_next = document.getElementById("wang_carousel_next");
  if (!wang_track || !wang_dots_box) return;

  if (wang_prev && !wang_prev.innerHTML.trim()) wang_prev.innerHTML = wang_icon_svg("wang_chevron_left");
  if (wang_next && !wang_next.innerHTML.trim()) wang_next.innerHTML = wang_icon_svg("wang_chevron_right");

  const wang_get_total = () => Math.max(1, wang_track.children.length);

  function wang_go(wang_idx) {
    const wang_total = wang_get_total();
    wang_carousel_index = ((wang_idx % wang_total) + wang_total) % wang_total;
    wang_track.style.transform = `translateX(-${wang_carousel_index * 100}%)`;
    wang_dots_box.querySelectorAll(".wang_carousel_dot").forEach((wang_d, wang_i) => {
      wang_d.classList.toggle("wang_carousel_dot_active", wang_i === wang_carousel_index);
    });
  }

  function wang_start_auto() {
    clearInterval(wang_carousel_timer);
    wang_carousel_timer = setInterval(() => wang_go(wang_carousel_index + 1), 4600);
  }

  const wang_total = wang_get_total();
  if (wang_reset_idx) {
    wang_carousel_index = 0;
  } else {
    wang_carousel_index = wang_carousel_index % wang_total;
  }

  wang_dots_box.innerHTML = Array.from({ length: wang_total }, (_, wang_i) =>
    `<button type="button" class="wang_carousel_dot ${wang_i === wang_carousel_index ? "wang_carousel_dot_active" : ""}" data-wang-dot="${wang_i}" aria-label="第 ${wang_i + 1} 张"></button>`
  ).join("");
  wang_track.style.transform = `translateX(-${wang_carousel_index * 100}%)`;

  if (wang_prev && !wang_prev.dataset.wangBound) {
    wang_prev.dataset.wangBound = "1";
    wang_prev.addEventListener("click", () => { wang_go(wang_carousel_index - 1); wang_start_auto(); });
  }
  if (wang_next && !wang_next.dataset.wangBound) {
    wang_next.dataset.wangBound = "1";
    wang_next.addEventListener("click", () => { wang_go(wang_carousel_index + 1); wang_start_auto(); });
  }
  wang_dots_box.querySelectorAll("[data-wang-dot]").forEach((wang_btn) => {
    wang_btn.addEventListener("click", () => {
      wang_go(Number(wang_btn.getAttribute("data-wang-dot")));
      wang_start_auto();
    });
  });

  if (wang_hero && !wang_hero.dataset.wangBound) {
    wang_hero.dataset.wangBound = "1";
    wang_hero.addEventListener("mouseenter", () => clearInterval(wang_carousel_timer));
    wang_hero.addEventListener("mouseleave", wang_start_auto);
  }
  wang_start_auto();
}

async function wang_load_home_carousel_mirror() {
  const wang_track = document.getElementById("wang_carousel_track");
  if (!wang_track || wang_get_source_mode() !== "mirror") return;
  try {
    const wang_mres = await wang_api_mirror_ranking("weekly", 1);
    const wang_items = wang_mres.wang_items || [];
    const wang_picks = wang_items.filter((wang_x) => Number(wang_x.wang_width || 0) >= Number(wang_x.wang_height || 0)).slice(0, 4);
    const wang_seen_pids = new Set(wang_picks.map((wang_x) => wang_x.wang_pid));
    const wang_slides_data = wang_picks.slice();
    for (const wang_cand of wang_items) {
      if (wang_slides_data.length >= 4) break;
      if (!wang_seen_pids.has(wang_cand.wang_pid)) {
        wang_seen_pids.add(wang_cand.wang_pid);
        wang_slides_data.push(wang_cand);
      }
    }
    if (!wang_slides_data.length) return;

    const wang_badges = ["pixivision 镜像特辑", "本周高赞精选", "热门创作者推荐", "Pixiv 全年龄大赏"];
    const wang_colors = ["#0096fa", "#ff4060", "#9b5de5", "#e63946"];

    wang_track.innerHTML = wang_slides_data.map((wang_item, wang_idx) => `
      <div class="wang_carousel_slide" data-wang-slide-idx="${wang_idx}">
        <img src="${wang_escape_html(wang_item.wang_image_url || wang_item.wang_thumb_url)}" data-wang-mirror-img="${wang_escape_html(wang_item.wang_image_url || wang_item.wang_thumb_url)}" referrerpolicy="no-referrer" alt="${wang_escape_html(wang_item.wang_title)}">
        <div class="wang_carousel_overlay"></div>
        <div class="wang_carousel_content">
          <span class="wang_carousel_badge" style="background:${wang_colors[wang_idx % 4]};"><i class="wang_iconfont wang_icon_sparkle"></i> ${wang_badges[wang_idx % 4]}</span>
          <h2 class="wang_carousel_title">${wang_escape_html(wang_item.wang_title)} · ${wang_escape_html(wang_item.wang_author_name)}</h2>
          <p class="wang_carousel_desc">标签：${wang_escape_html((wang_item.wang_tags || []).slice(0, 4).map((wang_t) => "#" + wang_t).join(" "))} · 实时来自 Pixiv 镜像源 (${wang_escape_html(wang_mres.wang_mirror)})</p>
          <a href="./detail.html?pid=${wang_item.wang_pid}" class="wang_btn wang_btn_primary wang_btn_sm wang_trans_btn">欣赏作品详情</a>
        </div>
      </div>
    `).join("");
    wang_attach_img_fallback(wang_track);
    wang_init_carousel(true);
  } catch (wang_err) {
    console.error("[wang_home] 轮播图镜像更新失败:", wang_err);
  }
}

const wang_tag_mirror_queries = {
  "原创": { wang_q: "オリジナル 1000users入り", wang_keys: ["オリジナル", "original", "oc"] },
  "初音未来": { wang_q: "初音ミク 1000users入り", wang_keys: ["初音ミク", "vocaloid"] },
  "少女": { wang_q: "女の子 オリジナル 1000users入り", wang_keys: ["女の子", "少女", "girl"] },
  "赛博朋克": { wang_q: "サイバーパンク オリジナル", wang_keys: ["サイバーパンク", "cyberpunk", "sf", "メカ"] },
  "风景": { wang_q: "風景 背景 1000users入り", wang_keys: ["風景", "背景", "景"] },
  "夜樱": { wang_q: "夜桜 風景", wang_keys: ["夜桜", "桜", "背景"] }
};

function wang_pick_tag_mirror_item(wang_items, wang_keys, wang_used_pids) {
  const wang_banned = ["AI生成", "AIイラスト", "漫画", "R-15", "R-18", "おっぱい", "新刊", "お品書き", "NanoBanana", "Sketch"];
  const wang_clean = (wang_items || []).filter((wang_item) => {
    if (!wang_item || !wang_item.wang_thumb_url) return false;
    if (wang_used_pids.has(String(wang_item.wang_pid))) return false;
    const wang_blob = [...(wang_item.wang_tags || []), wang_item.wang_title || ""].join(" ");
    return !wang_banned.some((wang_b) => wang_blob.toLowerCase().includes(wang_b.toLowerCase()));
  });
  const wang_matched = wang_clean.find((wang_item) => {
    const wang_blob = [...(wang_item.wang_tags || []), wang_item.wang_title || ""].join(" ").toLowerCase();
    return (wang_keys || []).some((wang_k) => wang_blob.includes(String(wang_k).toLowerCase()));
  });
  return wang_matched || wang_clean[0] || (wang_items || [])[0] || null;
}

async function wang_load_home_tags() {
  const wang_ribbon = document.getElementById("wang_tag_ribbon");
  const wang_pop_grid = document.getElementById("wang_popular_tags_grid");
  try {
    const wang_tags = await wang_api_fetch_tags();
    if (wang_ribbon) {
      wang_ribbon.innerHTML = (wang_tags || []).slice(0, 14).map((wang_t) => `
        <a href="./search.html?tag=${encodeURIComponent(wang_t.wang_name)}" class="wang_tag_pill wang_trans_btn" style="background:${wang_escape_html(wang_t.wang_color)};">
          <span>#${wang_escape_html(wang_t.wang_name)}</span>
          <span class="wang_tag_pill_sub">${wang_escape_html(wang_t.wang_jp_alias)}</span>
        </a>
      `).join("");
    }
    if (wang_pop_grid) {
      const wang_top_tags = (wang_tags || []).slice(0, 6);
      const wang_resolved_covers = new Map();

      if (wang_get_source_mode() === "mirror") {
        wang_pop_grid.innerHTML = `<div class="wang_skeleton" style="aspect-ratio:3/4;"></div>`.repeat(wang_top_tags.length || 6);
        const wang_used_pids = new Set();
        const wang_jobs = wang_top_tags.map(async (wang_t) => {
          const wang_cfg = wang_tag_mirror_queries[wang_t.wang_name] || {
            wang_q: wang_t.wang_jp_alias || wang_t.wang_name,
            wang_keys: [wang_t.wang_jp_alias || wang_t.wang_name]
          };
          const wang_mres = await wang_api_mirror_search(wang_cfg.wang_q, 1);
          return { wang_tag: wang_t, wang_cfg, wang_items: (wang_mres && wang_mres.wang_items) || [] };
        });
        const wang_settled = await Promise.allSettled(wang_jobs);
        wang_settled.forEach((wang_res) => {
          if (wang_res.status !== "fulfilled") return;
          const { wang_tag, wang_cfg, wang_items } = wang_res.value;
          const wang_chosen = wang_pick_tag_mirror_item(wang_items, wang_cfg.wang_keys, wang_used_pids);
          if (wang_chosen && wang_chosen.wang_thumb_url) {
            wang_used_pids.add(String(wang_chosen.wang_pid));
            wang_resolved_covers.set(wang_tag.wang_name, wang_chosen);
          }
        });
      }

      wang_pop_grid.innerHTML = wang_top_tags.map((wang_t) => {
        const wang_chosen = wang_resolved_covers.get(wang_t.wang_name);
        const wang_cover = (wang_chosen && wang_chosen.wang_thumb_url) || wang_t.wang_cover_url || "./images/artworks/wang_art_01.jpg";
        const wang_mirror_attrs = wang_chosen
          ? `data-wang-mirror-img="${wang_escape_html(wang_cover)}" data-wang-tag-pid="${wang_escape_html(String(wang_chosen.wang_pid))}"`
          : "";
        return `
          <a href="./search.html?tag=${encodeURIComponent(wang_t.wang_name)}" class="wang_popular_tag_card">
            <img src="${wang_escape_html(wang_cover)}" data-wang-tag-img="${wang_escape_html(wang_t.wang_name)}" ${wang_mirror_attrs} referrerpolicy="no-referrer" alt="${wang_escape_html(wang_t.wang_name)}" onerror="this.onerror=null;this.src='./images/artworks/wang_art_01.jpg';">
            <div class="wang_popular_tag_scrim">
              <div style="font-size:15px;font-weight:800;">#${wang_escape_html(wang_t.wang_name)}</div>
              <div style="font-size:11px;opacity:0.86;">${wang_escape_html(wang_t.wang_jp_alias)} · ${wang_format_num(wang_t.wang_work_count)} 作品</div>
            </div>
          </a>
        `;
      }).join("");
      wang_attach_img_fallback(wang_pop_grid);
    }
  } catch (wang_err) {
    if (wang_ribbon) {
      wang_ribbon.innerHTML = `<span style="color:#dc2626;font-size:13px;">标签加载失败：${wang_escape_html(wang_err.message)}</span>`;
    }
  }
}

async function wang_load_home_ranking() {
  const wang_grid = document.getElementById("wang_home_ranking_grid");
  if (!wang_grid) return;
  try {
    if (wang_get_source_mode() === "mirror") {
      const wang_mres = await wang_api_mirror_ranking("daily", 1);
      wang_grid.innerHTML = (wang_mres.wang_items || []).slice(0, 5)
        .map((wang_item, wang_idx) => wang_render_mirror_card(wang_item, { wang_rank: wang_idx + 1 }))
        .join("");
      wang_attach_img_fallback(wang_grid);
      return;
    }
  } catch (wang_merr) {
    console.error("[wang_home] 镜像排行榜失败，回退本地:", wang_merr);
  }
  try {
    const wang_res = await wang_api_fetch_artworks({ wang_sort: "likes", wang_limit: 5, wang_page: 1 });
    wang_grid.innerHTML = wang_res.wang_items.map((wang_art, wang_idx) =>
      wang_render_artwork_card(wang_art, { wang_rank: wang_idx + 1 })
    ).join("");
    wang_bind_card_actions(wang_grid);
  } catch (wang_err) {
    wang_grid.innerHTML = `<p style="color:#dc2626;">排行榜加载失败</p>`;
  }
}

async function wang_load_home_artworks() {
  const wang_grid = document.getElementById("wang_home_artwork_grid");
  if (!wang_grid) return;
  try {
    if (wang_get_source_mode() === "mirror") {
      let wang_items = [];
      if (wang_home_category === "全部") {
        const wang_sort_map = { likes: "daily", bookmarks: "weekly", views: "monthly", newest: "rookie" };
        const wang_mres = await wang_api_mirror_ranking(wang_sort_map[wang_home_sort] || "daily", 1);
        wang_items = (wang_mres.wang_items || []).slice(5, 17);
        if (wang_items.length < 12) wang_items = (wang_mres.wang_items || []).slice(0, 12);
      } else {
        const wang_cat_map = { "插画": "イラスト", "漫画": "漫画", "小说封面": "小説表紙", "动图": "うごイラ", "概念设定": "風景" };
        const wang_mres = await wang_api_mirror_search(wang_cat_map[wang_home_category] || wang_home_category, 1);
        wang_items = (wang_mres.wang_items || []).slice(0, 12);
      }
      wang_grid.innerHTML = wang_items.map((wang_item) => wang_render_mirror_card(wang_item)).join("");
      wang_attach_img_fallback(wang_grid);
      return;
    }
  } catch (wang_merr) {
    console.error("[wang_home] 镜像推荐作品失败，回退本地:", wang_merr);
  }
  try {
    const wang_res = await wang_api_fetch_artworks({
      wang_category: wang_home_category,
      wang_sort: wang_home_sort,
      wang_limit: 12,
      wang_page: 1
    });
    if (!wang_res.wang_items.length) {
      wang_grid.innerHTML = `<div style="grid-column:span 6;text-align:center;padding:40px;background:var(--wang-surface2);border-radius:8px;">该分类暂无作品</div>`;
      return;
    }
    wang_grid.innerHTML = wang_res.wang_items.map((wang_art) => wang_render_artwork_card(wang_art)).join("");
    wang_bind_card_actions(wang_grid);
  } catch (wang_err) {
    wang_grid.innerHTML = `<p style="color:#dc2626;">作品加载失败：${wang_escape_html(wang_err.message)}</p>`;
  }
}

async function wang_load_home_latest() {
  const wang_grid = document.getElementById("wang_home_latest_grid");
  if (!wang_grid) return;
  try {
    if (wang_get_source_mode() === "mirror") {
      const wang_mres = await wang_api_mirror_ranking("rookie", 1);
      wang_grid.innerHTML = (wang_mres.wang_items || []).slice(0, 6)
        .map((wang_item) => wang_render_mirror_card(wang_item))
        .join("");
      wang_attach_img_fallback(wang_grid);
      return;
    }
  } catch (wang_merr) {
    console.error("[wang_home] 镜像最新作品失败，回退本地:", wang_merr);
  }
  try {
    const wang_res = await wang_api_fetch_artworks({ wang_sort: "newest", wang_limit: 6, wang_page: 1 });
    wang_grid.innerHTML = wang_res.wang_items.map((wang_art) => wang_render_artwork_card(wang_art)).join("");
    wang_bind_card_actions(wang_grid);
  } catch (wang_err) {
    console.error("[wang_home] 最新作品加载失败:", wang_err);
  }
}

async function wang_load_home_creators() {
  const wang_grid = document.getElementById("wang_home_creators_grid");
  if (!wang_grid) return;

  if (wang_get_source_mode() === "mirror") {
    try {
      const wang_mres = await wang_api_mirror_ranking("daily", 1);
      const wang_seen = new Set();
      const wang_top_authors = [];
      for (const wang_it of (wang_mres.wang_items || [])) {
        if (wang_it.wang_user_id && !wang_seen.has(wang_it.wang_user_id)) {
          wang_seen.add(wang_it.wang_user_id);
          wang_top_authors.push(wang_it);
          if (wang_top_authors.length >= 4) break;
        }
      }
      const wang_user_profiles = await Promise.all(
        wang_top_authors.map((wang_a) => wang_api_mirror_user(wang_a.wang_user_id).catch(() => null))
      );
      wang_grid.innerHTML = wang_top_authors.map((wang_a, wang_idx) => {
        const wang_prof = wang_user_profiles[wang_idx];
        const wang_uinfo = (wang_prof && wang_prof.wang_user) || {};
        const wang_works = (wang_prof && wang_prof.wang_items) || [wang_a];
        const wang_t1 = (wang_works[0] && wang_works[0].wang_thumb_url) || wang_a.wang_thumb_url;
        const wang_t2 = (wang_works[1] && wang_works[1].wang_thumb_url) || wang_a.wang_thumb_url;
        const wang_t3 = (wang_works[2] && wang_works[2].wang_thumb_url) || wang_a.wang_thumb_url;
        const wang_av = wang_uinfo.wang_avatar || wang_a.wang_author_avatar || "./images/avatars/wang_avatar_02.jpg";
        const wang_name = wang_uinfo.wang_name || wang_a.wang_author_name;
        const wang_bio = wang_uinfo.wang_bio || `Pixiv 人气认证画师 · 代表作《${wang_a.wang_title}》`;
        return `
          <div class="wang_creator_card wang_trans_card">
            <div class="wang_creator_collage">
              <img src="${wang_escape_html(wang_t1)}" data-wang-mirror-img="${wang_escape_html(wang_t1)}" referrerpolicy="no-referrer" alt="预览1">
              <img src="${wang_escape_html(wang_t2)}" data-wang-mirror-img="${wang_escape_html(wang_t2)}" referrerpolicy="no-referrer" alt="预览2">
              <img src="${wang_escape_html(wang_t3)}" data-wang-mirror-img="${wang_escape_html(wang_t3)}" referrerpolicy="no-referrer" alt="预览3">
            </div>
            <div class="wang_creator_body">
              <img src="${wang_escape_html(wang_av)}" data-wang-mirror-img="${wang_escape_html(wang_av)}" referrerpolicy="no-referrer" alt="${wang_escape_html(wang_name)}" class="wang_creator_avatar">
              <a href="./creators.html?pid_uid=${wang_a.wang_user_id}" class="wang_creator_name">
                ${wang_escape_html(wang_name)}
                <i class="wang_iconfont wang_icon_check_circle" style="color:var(--wang-primary);font-size:14px;" title="Pixiv 画师"></i>
              </a>
              <p class="wang_creator_bio">${wang_escape_html(wang_bio)}</p>
              <a href="./creators.html?pid_uid=${wang_a.wang_user_id}" class="wang_btn wang_btn_primary wang_btn_sm wang_trans_btn" style="width:100%;">查看画师作品集</a>
            </div>
          </div>
        `;
      }).join("");
      wang_attach_img_fallback(wang_grid);
      return;
    } catch (wang_merr) {
      console.error("[wang_home] 镜像画师推荐失败，回退本地:", wang_merr);
    }
  }

  try {
    const [wang_users, wang_all_works] = await Promise.all([
      wang_api_fetch_creators(),
      wang_api_fetch_artworks({ wang_limit: 20, wang_page: 1 })
    ]);
    const wang_works_by_uid = {};
    (wang_all_works.wang_items || []).forEach((wang_w) => {
      if (!wang_works_by_uid[wang_w.wang_user_id]) wang_works_by_uid[wang_w.wang_user_id] = [];
      wang_works_by_uid[wang_w.wang_user_id].push(wang_w.wang_thumb_url);
    });

    const wang_creators = (wang_users || []).filter((wang_u) => wang_u.wang_role !== "member").slice(0, 4);
    wang_grid.innerHTML = wang_creators.map((wang_u, wang_idx) => {
      const wang_thumbs = wang_works_by_uid[wang_u.wang_id] || [];
      const wang_t1 = wang_thumbs[0] || `./images/artworks/wang_art_0${wang_idx + 1}.jpg`;
      const wang_t2 = wang_thumbs[1] || `./images/artworks/wang_art_0${wang_idx + 4}.jpg`;
      const wang_t3 = wang_thumbs[2] || `./images/artworks/wang_art_${String(wang_idx + 10)}.jpg`;
      return `
        <div class="wang_creator_card wang_trans_card">
          <div class="wang_creator_collage">
            <img src="${wang_escape_html(wang_t1)}" alt="预览1">
            <img src="${wang_escape_html(wang_t2)}" alt="预览2">
            <img src="${wang_escape_html(wang_t3)}" alt="预览3">
          </div>
          <div class="wang_creator_body">
            <img src="${wang_escape_html(wang_u.wang_avatar)}" alt="${wang_escape_html(wang_u.wang_nickname)}" class="wang_creator_avatar">
            <a href="./creators.html?uid=${wang_u.wang_id}" class="wang_creator_name">
              ${wang_escape_html(wang_u.wang_nickname)}
              ${wang_u.wang_is_verified ? `<i class="wang_iconfont wang_icon_check_circle" style="color:var(--wang-primary);font-size:14px;" title="认证画师"></i>` : ""}
            </a>
            <p class="wang_creator_bio">${wang_escape_html(wang_u.wang_bio)}</p>
            <button type="button" class="wang_btn wang_btn_primary wang_btn_sm wang_trans_btn" data-wang-follow="${wang_u.wang_id}" style="width:100%;">+ 加关注</button>
          </div>
        </div>
      `;
    }).join("");

    wang_grid.querySelectorAll("[data-wang-follow]").forEach((wang_btn) => {
      wang_btn.addEventListener("click", async () => {
        if (!wang_get_token()) {
          wang_show_toast("请先登录后再关注画师", "error");
          return;
        }
        const wang_uid = Number(wang_btn.getAttribute("data-wang-follow"));
        try {
          const wang_res = await wang_api_toggle_follow(wang_uid);
          wang_btn.textContent = wang_res.wang_following ? "已关注" : "+ 加关注";
          wang_btn.classList.toggle("wang_btn_ghost", Boolean(wang_res.wang_following));
          wang_btn.classList.toggle("wang_btn_primary", !wang_res.wang_following);
          wang_show_toast(wang_res.wang_following ? "已关注该画师" : "已取消关注", "success");
        } catch (wang_err) {
          wang_show_toast(wang_err.message, "error");
        }
      });
    });
  } catch (wang_err) {
    console.error("[wang_home] 画师推荐加载失败:", wang_err);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  let wang_url_cat = wang_get_param("category").trim();
  if (wang_url_cat === "小说") wang_url_cat = "小说封面";
  if (wang_url_cat) {
    wang_home_category = wang_url_cat;
  }

  wang_render_shell(wang_get_discover_nav_key(wang_home_category, "index"));
  wang_init_particle_canvas("wang_hero_canvas", "sakura");
  wang_init_carousel();
  wang_load_home_tags();
  wang_load_home_artworks();
  wang_load_home_ranking();
  wang_load_home_carousel_mirror();
  wang_load_home_creators();
  wang_load_home_latest();

  document.querySelectorAll("#wang_home_tabs .wang_tab_btn").forEach((wang_tab) => {
    const wang_cat = wang_tab.getAttribute("data-wang-cat") || "全部";
    wang_tab.classList.toggle("wang_tab_btn_active", wang_cat === wang_home_category);
    wang_tab.addEventListener("click", () => {
      document.querySelectorAll("#wang_home_tabs .wang_tab_btn").forEach((wang_b) => wang_b.classList.remove("wang_tab_btn_active"));
      wang_tab.classList.add("wang_tab_btn_active");
      wang_home_category = wang_cat;
      wang_set_sidebar_active(wang_get_discover_nav_key(wang_home_category, "index"));
      wang_load_home_artworks();
    });
  });

  const wang_sort_el = document.getElementById("wang_home_sort_select");
  if (wang_sort_el) {
    wang_sort_el.addEventListener("change", () => {
      wang_home_sort = wang_sort_el.value;
      wang_load_home_artworks();
    });
  }
});

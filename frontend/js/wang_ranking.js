/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-11-30 | 大模型：Gemini 4 Hydrogen */

let wang_ranking_mode = "daily";

async function wang_load_ranking() {
  const wang_grid = document.getElementById("wang_ranking_grid");
  const wang_desc = document.getElementById("wang_ranking_mode_desc");
  if (!wang_grid) return;

  const wang_mode_map = {
    daily: { wang_sort: "likes", wang_text: "按今日点赞人气排行" },
    weekly: { wang_sort: "bookmarks", wang_text: "按本周累计收藏数排行" },
    monthly: { wang_sort: "views", wang_text: "按本月总浏览热度排行" },
    rookie: { wang_sort: "newest", wang_text: "按最新投稿时间排行" }
  };

  const wang_cfg = wang_mode_map[wang_ranking_mode] || wang_mode_map.daily;
  if (wang_desc) wang_desc.textContent = wang_cfg.wang_text;

  try {
    if (wang_get_source_mode() === "mirror") {
      if (wang_desc) wang_desc.textContent = `Pixiv 实时镜像源（${wang_get_mirror_host()}）`;
      const wang_mres = await wang_api_mirror_ranking(wang_ranking_mode, 1);
      wang_grid.innerHTML = (wang_mres.wang_items || []).slice(0, 30)
        .map((wang_item, wang_idx) => wang_render_mirror_card(wang_item, { wang_rank: wang_idx + 1 }))
        .join("");
      wang_attach_img_fallback(wang_grid);
      return;
    }
    const wang_res = await wang_api_fetch_artworks({ wang_sort: wang_cfg.wang_sort, wang_limit: 20, wang_page: 1 });
    wang_grid.innerHTML = wang_res.wang_items
      .map((wang_art, wang_idx) => wang_render_artwork_card(wang_art, { wang_rank: wang_idx + 1 }))
      .join("");
    wang_bind_card_actions(wang_grid);
  } catch (wang_err) {
    wang_grid.innerHTML = `<p style="color:#dc2626;">排行榜加载失败：${wang_escape_html(wang_err.message)}</p>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const wang_url_mode = wang_get_param("mode").trim();
  if (["daily", "weekly", "monthly", "rookie"].includes(wang_url_mode)) {
    wang_ranking_mode = wang_url_mode;
  }

  wang_render_shell(wang_ranking_mode === "rookie" ? "rookie" : "ranking");

  document.querySelectorAll("#wang_ranking_tabs .wang_tab_btn").forEach((wang_tab) => {
    const wang_mode = wang_tab.getAttribute("data-wang-mode");
    wang_tab.classList.toggle("wang_tab_btn_active", wang_mode === wang_ranking_mode);
    wang_tab.addEventListener("click", () => {
      document.querySelectorAll("#wang_ranking_tabs .wang_tab_btn").forEach((wang_b) => wang_b.classList.remove("wang_tab_btn_active"));
      wang_tab.classList.add("wang_tab_btn_active");
      wang_ranking_mode = wang_mode;
      wang_set_sidebar_active(wang_ranking_mode === "rookie" ? "rookie" : "ranking");
      if (window.history && typeof window.history.replaceState === "function") {
        const wang_next_url = wang_ranking_mode === "daily"
          ? "./ranking.html"
          : `./ranking.html?mode=${encodeURIComponent(wang_ranking_mode)}`;
        window.history.replaceState(null, "", wang_next_url);
      }
      wang_load_ranking();
    });
  });
  wang_load_ranking();
});

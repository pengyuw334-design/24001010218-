/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-12-14 | 大模型：Gemini 4 Hydrogen */

let wang_ai_mode = "text";
let wang_ai_visual_features = null;
let wang_ai_active_subquery = "";
let wang_ai_last_analysis = null;

function wang_get_ai_history() {
  try {
    return JSON.parse(localStorage.getItem("wang_pixiv_ai_history") || "[]");
  } catch (_) {
    return [];
  }
}

function wang_push_ai_history(wang_q) {
  const wang_clean = String(wang_q || "").trim();
  if (!wang_clean) return;
  let wang_list = wang_get_ai_history().filter((wang_x) => wang_x !== wang_clean);
  wang_list.unshift(wang_clean);
  wang_list = wang_list.slice(0, 6);
  localStorage.setItem("wang_pixiv_ai_history", JSON.stringify(wang_list));
  wang_render_ai_history();
}

function wang_render_ai_history() {
  const wang_row = document.getElementById("wang_ai_hist_row");
  if (!wang_row) return;
  const wang_list = wang_get_ai_history();
  if (!wang_list.length) {
    wang_row.style.display = "none";
    return;
  }
  wang_row.style.display = "flex";
  wang_row.innerHTML = `<span style="font-size:12px;font-weight:700;color:var(--wang-text-muted);"><i class="wang_iconfont wang_icon_history"></i> 最近 AI 搜图：</span>` +
    wang_list.map((wang_kw) =>
      `<button type="button" class="wang_chip_link" data-wang-aihist="${wang_escape_html(wang_kw)}">${wang_escape_html(wang_kw)}</button>`
    ).join("");
  wang_row.querySelectorAll("[data-wang-aihist]").forEach((wang_btn) => {
    wang_btn.addEventListener("click", () => {
      document.getElementById("wang_ai_query_input").value = wang_btn.getAttribute("data-wang-aihist");
      wang_execute_ai_search();
    });
  });
}

function wang_extract_canvas_features(wang_img_el, wang_filename = "reference.jpg") {
  const wang_canvas = document.createElement("canvas");
  const wang_size = 48;
  wang_canvas.width = wang_size;
  wang_canvas.height = wang_size;
  const wang_ctx = wang_canvas.getContext("2d");
  wang_ctx.drawImage(wang_img_el, 0, 0, wang_size, wang_size);
  const wang_data = wang_ctx.getImageData(0, 0, wang_size, wang_size).data;

  const wang_buckets = new Map();
  let wang_luma_sum = 0;
  let wang_px_cnt = 0;

  for (let wang_i = 0; wang_i < wang_data.length; wang_i += 4) {
    const wang_r = wang_data[wang_i];
    const wang_g = wang_data[wang_i + 1];
    const wang_b = wang_data[wang_i + 2];
    wang_luma_sum += 0.299 * wang_r + 0.587 * wang_g + 0.114 * wang_b;
    wang_px_cnt++;

    const wang_qr = Math.min(255, Math.round(wang_r / 32) * 32);
    const wang_qg = Math.min(255, Math.round(wang_g / 32) * 32);
    const wang_qb = Math.min(255, Math.round(wang_b / 32) * 32);
    const wang_hex = "#" + [wang_qr, wang_qg, wang_qb].map((wang_c) => wang_c.toString(16).padStart(2, "0")).join("").toUpperCase();
    wang_buckets.set(wang_hex, (wang_buckets.get(wang_hex) || 0) + 1);
  }

  const wang_top_colors = Array.from(wang_buckets.entries())
    .sort((wang_a, wang_b) => wang_b[1] - wang_a[1])
    .slice(0, 4)
    .map((wang_e) => wang_e[0]);

  const wang_nw = wang_img_el.naturalWidth || 1000;
  const wang_nh = wang_img_el.naturalHeight || 1000;
  let wang_aspect = "square";
  if (wang_nw > wang_nh * 1.15) wang_aspect = "landscape";
  else if (wang_nh > wang_nw * 1.15) wang_aspect = "portrait";

  const wang_avg_luma = wang_px_cnt ? (wang_luma_sum / wang_px_cnt) : 128;
  const wang_brightness = wang_avg_luma < 85 ? "暗夜高对比" : (wang_avg_luma > 175 ? "清新明亮" : "均衡光影");

  return {
    wang_filename,
    wang_colors: wang_top_colors,
    wang_aspect,
    wang_brightness
  };
}

function wang_render_visual_preview(wang_feat) {
  const wang_meta = document.getElementById("wang_ai_visual_meta");
  const wang_pal = document.getElementById("wang_ai_palette_list");
  if (!wang_feat || !wang_meta || !wang_pal) return;
  const wang_aspect_cn = { landscape: "横版宽屏", portrait: "竖屏人像/立绘", square: "方形构图" };
  wang_meta.textContent = `已解析参考图：${wang_feat.wang_filename} · ${wang_aspect_cn[wang_feat.wang_aspect] || wang_feat.wang_aspect} · ${wang_feat.wang_brightness}`;
  wang_pal.innerHTML = `<span style="font-size:11px;color:var(--wang-text-muted);font-weight:700;">提取主色调：</span>` +
    (wang_feat.wang_colors || []).map((wang_hex) =>
      `<span class="wang_ai_swatch"><span class="wang_ai_swatch_dot" style="background:${wang_escape_html(wang_hex)};"></span>${wang_escape_html(wang_hex)}</span>`
    ).join("");
}

function wang_render_ai_analysis(wang_data) {
  const wang_box = document.getElementById("wang_ai_analysis_panel");
  if (!wang_box) return;
  const wang_an = wang_data.wang_analysis || {};
  const wang_usage = wang_data.wang_usage || {};
  const wang_queries = Array.isArray(wang_an.wang_pixiv_queries) ? wang_an.wang_pixiv_queries : [];
  const wang_locals = Array.isArray(wang_an.wang_local_keywords) ? wang_an.wang_local_keywords : [];
  const wang_follow = Array.isArray(wang_an.wang_follow_up_prompts) ? wang_an.wang_follow_up_prompts : [];

  wang_box.style.display = "block";
  wang_box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="wang_ai_badge"><i class="wang_iconfont wang_icon_sparkle"></i> DeepSeek 语义解析完成</span>
        <span style="font-size:13px;font-weight:700;color:var(--wang-text);">${wang_escape_html(wang_an.wang_intent_summary || "已解析搜图语义")}</span>
      </div>
      <span style="font-size:11px;color:var(--wang-text-muted);">
        模型: ${wang_escape_html(wang_data.wang_model || "deepseek-chat")}
        ${wang_usage.total_tokens ? ` · Tokens: ${wang_usage.total_tokens}` : ""}
      </span>
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;">
      <span style="font-size:12px;font-weight:700;color:var(--wang-text-sub);">Pixiv 检索关键词：</span>
      ${wang_queries.map((wang_pq) => `
        <button type="button" class="wang_ai_tag_btn ${wang_ai_active_subquery === wang_pq ? "wang_ai_tag_btn_active" : ""}" data-wang-aipq="${wang_escape_html(wang_pq)}">
          #${wang_escape_html(wang_pq)}
        </button>
      `).join("")}
      <span style="font-size:12px;color:var(--wang-text-muted);margin-left:6px;">
        风格参考：${wang_escape_html(wang_an.wang_style_hint || "二次元插画")}
      </span>
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
      <span style="font-size:12px;font-weight:700;color:var(--wang-text-sub);">本地库标签：</span>
      ${wang_locals.map((wang_lt) => `
        <a href="./search.html?tag=${encodeURIComponent(wang_lt)}" class="wang_chip_link">#${wang_escape_html(wang_lt)}</a>
      `).join("")}
      ${wang_follow.length ? `
        <span style="font-size:12px;font-weight:700;color:var(--wang-text-sub);margin-left:8px;">换个角度搜：</span>
        ${wang_follow.map((wang_fp) => `<button type="button" class="wang_chip_link" data-wang-aifollow="${wang_escape_html(wang_fp)}">${wang_escape_html(wang_fp)}</button>`).join("")}
      ` : ""}
    </div>
  `;

  wang_box.querySelectorAll("[data-wang-aipq]").forEach((wang_btn) => {
    wang_btn.addEventListener("click", () => {
      const wang_sub = wang_btn.getAttribute("data-wang-aipq");
      wang_ai_active_subquery = wang_ai_active_subquery === wang_sub ? "" : wang_sub;
      wang_render_ai_analysis(wang_data);
      wang_fetch_artworks_from_analysis(wang_data.wang_analysis);
    });
  });

  wang_box.querySelectorAll("[data-wang-aifollow]").forEach((wang_btn) => {
    wang_btn.addEventListener("click", () => {
      document.getElementById("wang_ai_query_input").value = wang_btn.getAttribute("data-wang-aifollow");
      wang_execute_ai_search();
    });
  });
}

async function wang_fetch_artworks_from_analysis(wang_analysis) {
  const wang_grid = document.getElementById("wang_ai_results_grid");
  const wang_badge = document.getElementById("wang_ai_result_badge");
  const wang_title = document.getElementById("wang_ai_result_title");
  if (!wang_grid || !wang_analysis) return;

  wang_grid.innerHTML = `<div class="wang_skeleton" style="height:210px;"></div>`.repeat(6);
  const wang_queries = wang_ai_active_subquery
    ? [wang_ai_active_subquery]
    : (Array.isArray(wang_analysis.wang_pixiv_queries) ? wang_analysis.wang_pixiv_queries : ["オリジナル"]);
  const wang_locals = Array.isArray(wang_analysis.wang_local_keywords) ? wang_analysis.wang_local_keywords : [];
  const wang_orient = wang_analysis.wang_orientation_hint || "all";

  if (wang_get_source_mode() === "mirror") {
    try {
      const wang_jobs = wang_queries.slice(0, 3).map((wang_q) => wang_api_mirror_search(wang_q, 1));
      const wang_settled = await Promise.allSettled(wang_jobs);
      const wang_seen = new Set();
      let wang_merged = [];

      wang_settled.forEach((wang_r) => {
        if (wang_r.status !== "fulfilled" || !wang_r.value) return;
        (wang_r.value.wang_items || []).forEach((wang_it) => {
          const wang_pid = String(wang_it.wang_pid);
          if (!wang_seen.has(wang_pid)) {
            wang_seen.add(wang_pid);
            wang_merged.push(wang_it);
          }
        });
      });

      if (wang_orient !== "all" && wang_merged.length > 6) {
        wang_merged.sort((wang_a, wang_b) => {
          const wang_sa = wang_score_orient(wang_a, wang_orient);
          const wang_sb = wang_score_orient(wang_b, wang_orient);
          return wang_sb - wang_sa;
        });
      }

      const wang_show = wang_merged.slice(0, 24);
      if (wang_badge) wang_badge.textContent = `镜像源共匹配 ${wang_show.length} 件全年龄作品`;
      if (wang_title) {
        wang_title.innerHTML = `<i class="wang_iconfont wang_icon_image"></i> ${wang_escape_html(wang_ai_active_subquery ? `子标签 #${wang_ai_active_subquery} 结果` : "AI 推荐匹配作品")}`;
      }

      if (!wang_show.length) {
        wang_grid.innerHTML = `<div style="grid-column:span 6;text-align:center;padding:52px;background:var(--wang-surface2);border-radius:12px;">
          Pixiv 镜像未命中该组合词，建议点击上方单个日文关键词标签或切换至本地画廊检索。
        </div>`;
        return;
      }

      wang_grid.innerHTML = wang_show.map((wang_art) => wang_render_mirror_card(wang_art)).join("");
      wang_attach_img_fallback(wang_grid);
      return;
    } catch (wang_merr) {
      console.error("[wang_ai_search] 镜像搜图失败，自动回退本地画廊:", wang_merr);
      wang_show_toast("镜像源繁忙，已自动切换到本地画廊检索", "info");
    }
  }

  try {
    const wang_res = await wang_api_fetch_artworks({ wang_limit: 24, wang_page: 1, wang_sort: "likes" });
    const wang_all = wang_res.wang_items || [];
    const wang_kw_pool = wang_locals.map((wang_k) => String(wang_k).toLowerCase());
    const wang_scored = wang_all.map((wang_art) => {
      const wang_blob = [wang_art.wang_title, wang_art.wang_description, wang_art.wang_category, wang_art.wang_style, ...(wang_art.wang_tags || [])].join(" ").toLowerCase();
      let wang_score = wang_score_orient(wang_art, wang_orient);
      wang_kw_pool.forEach((wang_k) => {
        if (wang_k && wang_blob.includes(wang_k)) wang_score += 5;
      });
      return { wang_art, wang_score };
    }).sort((wang_a, wang_b) => wang_b.wang_score - wang_a.wang_score);

    const wang_picked = wang_scored.filter((wang_s) => wang_s.wang_score > 0).map((wang_s) => wang_s.wang_art);
    const wang_final = wang_picked.length ? wang_picked : wang_all.slice(0, 12);

    if (wang_badge) wang_badge.textContent = `本地画廊共匹配 ${wang_final.length} 件作品`;
    wang_grid.innerHTML = wang_final.map((wang_art) => wang_render_artwork_card(wang_art)).join("");
    wang_bind_card_actions(wang_grid);
  } catch (wang_err) {
    wang_grid.innerHTML = `<p style="color:#dc2626;">本地检索失败：${wang_escape_html(wang_err.message)}</p>`;
  }
}

function wang_score_orient(wang_item, wang_target) {
  if (!wang_target || wang_target === "all") return 0;
  const wang_w = Number(wang_item.wang_width || 1000);
  const wang_h = Number(wang_item.wang_height || 1000);
  if (wang_target === "landscape" && wang_w > wang_h * 1.1) return 2;
  if (wang_target === "portrait" && wang_h > wang_w * 1.1) return 2;
  if (wang_target === "square" && Math.abs(wang_w - wang_h) <= Math.max(wang_w, wang_h) * 0.15) return 2;
  return 0;
}

async function wang_execute_ai_search() {
  const wang_input = document.getElementById("wang_ai_query_input");
  const wang_btn = document.getElementById("wang_ai_submit_btn");
  const wang_grid = document.getElementById("wang_ai_results_grid");
  const wang_badge = document.getElementById("wang_ai_result_badge");
  const wang_custom_el = document.getElementById("wang_ai_custom_key");

  const wang_q = (wang_input ? wang_input.value : "").trim();
  const wang_use_visual = wang_ai_mode === "image" ? wang_ai_visual_features : null;
  if (!wang_q && !wang_use_visual) {
    wang_show_toast("请先输入画面描述，或切换到「参考图特征找图」上传图片", "error");
    return;
  }

  wang_ai_active_subquery = "";
  if (wang_q) wang_push_ai_history(wang_q);
  if (wang_btn) {
    wang_btn.disabled = true;
    wang_btn.innerHTML = `<i class="wang_iconfont wang_icon_sparkle"></i> DeepSeek 语义推理中...`;
  }
  if (wang_badge) wang_badge.textContent = "DeepSeek 推理中...";
  if (wang_grid) wang_grid.innerHTML = `<div class="wang_skeleton" style="height:210px;"></div>`.repeat(6);

  try {
    const wang_res = await wang_api_ai_search({
      query: wang_q,
      visual_features: wang_use_visual,
      custom_key: wang_custom_el ? wang_custom_el.value.trim() : ""
    });
    wang_ai_last_analysis = wang_res;
    wang_render_ai_analysis(wang_res);
    await wang_fetch_artworks_from_analysis(wang_res.wang_analysis);
  } catch (wang_err) {
    if (wang_badge) wang_badge.textContent = "AI 解析失败";
    if (wang_grid) {
      wang_grid.innerHTML = `<div style="grid-column:span 6;padding:36px;background:#fef2f2;border:1px solid #fecaca;border-radius:12px;color:#b91c1c;">
        AI 搜图调用失败：${wang_escape_html(wang_err.message)}（详情已记录在控制台 Console）
      </div>`;
    }
    wang_show_toast("AI 搜图失败：" + wang_err.message, "error");
  } finally {
    if (wang_btn) {
      wang_btn.disabled = false;
      wang_btn.innerHTML = `<i class="wang_iconfont wang_icon_sparkle"></i> AI 解析并搜图`;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  wang_render_shell("ai_search");

  const wang_src_badge = document.getElementById("wang_ai_source_badge");
  if (wang_src_badge) {
    wang_src_badge.textContent = wang_get_source_mode() === "mirror"
      ? `检索源：Pixiv 实时镜像 (${wang_get_mirror_host()})`
      : "检索源：本地 Supabase 画廊";
  }

  /* 提取默认预览图主色调 */
  const wang_preview = document.getElementById("wang_ai_ref_preview");
  if (wang_preview) {
    const wang_init_preview_feat = () => {
      try {
        wang_ai_visual_features = wang_extract_canvas_features(wang_preview, "示例参考图 (wang_art_19.jpg)");
        wang_render_visual_preview(wang_ai_visual_features);
      } catch (_) {}
    };
    if (wang_preview.complete && wang_preview.naturalWidth > 0) wang_init_preview_feat();
    else wang_preview.addEventListener("load", wang_init_preview_feat, { once: true });
  }

  /* 切换文本搜图 / 参考图搜图 Tab */
  document.querySelectorAll("#wang_ai_mode_tabs .wang_tab_btn").forEach((wang_tab) => {
    wang_tab.addEventListener("click", () => {
      document.querySelectorAll("#wang_ai_mode_tabs .wang_tab_btn").forEach((wang_b) => wang_b.classList.remove("wang_tab_btn_active"));
      wang_tab.classList.add("wang_tab_btn_active");
      wang_ai_mode = wang_tab.getAttribute("data-wang-aimode") || "text";
      const wang_img_box = document.getElementById("wang_ai_image_box");
      if (wang_img_box) wang_img_box.style.display = wang_ai_mode === "image" ? "block" : "none";
    });
  });

  /* 高级设置折叠 */
  const wang_cfg_btn = document.getElementById("wang_ai_toggle_cfg_btn");
  const wang_cfg_box = document.getElementById("wang_ai_cfg_box");
  if (wang_cfg_btn && wang_cfg_box) {
    wang_cfg_btn.addEventListener("click", () => {
      wang_cfg_box.style.display = wang_cfg_box.style.display === "none" ? "block" : "none";
    });
  }

  /* 本地参考图文件读取 + Canvas 色板提取 */
  const wang_file_in = document.getElementById("wang_ai_file_input");
  if (wang_file_in && wang_preview) {
    wang_file_in.addEventListener("change", (wang_e) => {
      const wang_file = wang_e.target.files && wang_e.target.files[0];
      if (!wang_file) return;
      const wang_reader = new FileReader();
      wang_reader.onload = (wang_ev) => {
        const wang_img = new Image();
        wang_img.onload = () => {
          wang_preview.src = wang_ev.target.result;
          wang_ai_visual_features = wang_extract_canvas_features(wang_img, wang_file.name);
          wang_render_visual_preview(wang_ai_visual_features);
          wang_show_toast("已提取参考图主色调与构图特征", "success");
        };
        wang_img.src = wang_ev.target.result;
      };
      wang_reader.readAsDataURL(wang_file);
    });
  }

  /* 示例词条与表单提交 */
  document.querySelectorAll("[data-wang-aiex]").forEach((wang_chip) => {
    wang_chip.addEventListener("click", () => {
      document.getElementById("wang_ai_query_input").value = wang_chip.getAttribute("data-wang-aiex");
      wang_execute_ai_search();
    });
  });

  const wang_form = document.getElementById("wang_ai_search_form");
  if (wang_form) {
    wang_form.addEventListener("submit", (wang_e) => {
      wang_e.preventDefault();
      wang_execute_ai_search();
    });
  }

  wang_render_ai_history();

  /* 初始化展示引导占位或自动执行 URL ?q= 搜索 */
  const wang_url_q = wang_get_param("q");
  if (wang_url_q) {
    document.getElementById("wang_ai_query_input").value = wang_url_q;
    wang_execute_ai_search();
  } else {
    const wang_grid = document.getElementById("wang_ai_results_grid");
    if (wang_grid) {
      wang_grid.innerHTML = `<div style="grid-column:span 6;padding:42px 24px;text-align:center;background:var(--wang-surface2);border-radius:12px;border:1px dashed #cbd5e1;">
        <i class="wang_iconfont wang_icon_sparkle" style="font-size:32px;color:var(--wang-primary);"></i>
        <p style="font-size:14px;font-weight:700;margin-top:8px;color:var(--wang-text);">输入画面印象、配色或角色设定，让 DeepSeek 为你智能匹配 Pixiv 作品</p>
        <p style="font-size:12px;color:var(--wang-text-muted);margin-top:4px;">支持直接点击上方示例词条一键体验，或切换至「参考图特征找图」提取色板搜相似插画</p>
      </div>`;
    }
  }
});

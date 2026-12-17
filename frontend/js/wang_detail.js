/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-11-30 | 大模型：Gemini 4 Hydrogen */

let wang_current_artwork = null;

function wang_render_comment_item(wang_c) {
  const wang_avatar = (wang_c.wang_author && wang_c.wang_author.wang_avatar) || wang_c.wang_author_avatar || "./images/avatars/wang_avatar_20.jpg";
  const wang_nick = (wang_c.wang_author && wang_c.wang_author.wang_nickname) || wang_c.wang_author_nickname || "匿名用户";
  return `
    <div class="wang_comment_item wang_anim_enter">
      <img src="${wang_escape_html(wang_avatar)}" alt="头像">
      <div style="flex:1;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <strong style="font-size:13px;">${wang_escape_html(wang_nick)}</strong>
          <span style="font-size:11px;color:var(--wang-text-muted);">${wang_format_date(wang_c.wang_created_at)}</span>
        </div>
        <p style="font-size:13px;color:var(--wang-text-sub);">${wang_escape_html(wang_c.wang_content)}</p>
      </div>
    </div>
  `;
}

async function wang_load_mirror_detail(wang_pid) {
  try {
    const wang_res = await wang_api_mirror_illust(wang_pid);
    const wang_item = wang_res.wang_item;
    wang_current_artwork = {
      wang_id: 0,
      wang_pid: wang_item.wang_pid,
      wang_image_url: wang_item.wang_image_url,
      wang_title: wang_item.wang_title
    };

    document.title = wang_item.wang_title + " | Pixiv 镜像详情";
    document.getElementById("wang_detail_crumb").textContent = `PID ${wang_item.wang_pid} · ${wang_item.wang_title}`;

    const wang_img_el = document.getElementById("wang_detail_img");
    wang_img_el.setAttribute("referrerpolicy", "no-referrer");
    wang_img_el.setAttribute("data-wang-mirror-img", wang_item.wang_image_url);
    wang_img_el.src = wang_item.wang_image_url;
    wang_img_el.alt = wang_item.wang_title;
    wang_attach_img_fallback(document.getElementById("wang_detail_img_box"));

    document.getElementById("wang_detail_title").textContent = wang_item.wang_title;
    document.getElementById("wang_detail_desc").textContent = wang_item.wang_description || `Pixiv 原作 PID: ${wang_item.wang_pid}（通过 ${wang_res.wang_mirror} 实时镜像加载）`;
    document.getElementById("wang_detail_cat").textContent = "Pixiv 镜像作品";
    document.getElementById("wang_detail_style").textContent = "全年龄安全内容";
    document.getElementById("wang_detail_size").textContent = `${wang_item.wang_width} × ${wang_item.wang_height}`;
    document.getElementById("wang_detail_tools").textContent = `多页数量：${(wang_item.wang_pages || []).length || 1}P`;
    document.getElementById("wang_detail_date").textContent = wang_format_date(wang_item.wang_created_at);
    document.getElementById("wang_detail_likes_cnt").textContent = wang_item.wang_likes;
    document.getElementById("wang_detail_bm_cnt").textContent = wang_item.wang_bookmarks;
    document.getElementById("wang_detail_views_cnt").textContent = wang_item.wang_views;
    document.getElementById("wang_detail_comments_cnt").textContent = wang_item.wang_comments_count;

    const wang_m_tags = wang_item.wang_tags || [];
    const wang_m_nav = wang_m_tags.some((wang_t) => /小説|novel/i.test(wang_t))
      ? "novel"
      : wang_m_tags.some((wang_t) => /漫画|manga|4コマ/i.test(wang_t))
        ? "manga"
        : wang_m_tags.some((wang_t) => /風景|背景|コンセプト/i.test(wang_t))
          ? "concept"
          : "discover";
    wang_set_sidebar_active(wang_m_nav);

    document.getElementById("wang_detail_tags").innerHTML = wang_m_tags.map((wang_t) =>
      `<a href="./mirror.html?q=${encodeURIComponent(wang_t)}" class="wang_tag_chip">#${wang_escape_html(wang_t)}</a>`
    ).join("");

    const wang_av_el = document.getElementById("wang_author_avatar");
    const wang_av_url = wang_item.wang_author_avatar || "./images/avatars/wang_avatar_03.jpg";
    wang_av_el.setAttribute("referrerpolicy", "no-referrer");
    if (wang_item.wang_author_avatar) wang_av_el.setAttribute("data-wang-mirror-img", wang_av_url);
    wang_av_el.src = wang_av_url;
    wang_attach_img_fallback(document.getElementById("wang_detail_author_card"));
    document.getElementById("wang_author_link").textContent = wang_item.wang_author_name || "Pixiv 画师";
    document.getElementById("wang_author_link").href = `./creators.html?pid_uid=${wang_item.wang_user_id}`;
    document.getElementById("wang_author_works_link").href = `./creators.html?pid_uid=${wang_item.wang_user_id}`;
    document.getElementById("wang_author_works_link").textContent = "TA的主页";
    document.getElementById("wang_author_followers").textContent = `Pixiv UID ${wang_item.wang_user_id}`;
    document.getElementById("wang_author_bio").textContent = "实时来自 Pixiv 镜像源的画师公开作品，可点击下方按钮将本作品元信息收录至本地画廊库。";

    const wang_follow_btn = document.getElementById("wang_detail_follow_btn");
    wang_follow_btn.textContent = "收录到本地库";
    wang_follow_btn.onclick = async () => {
      if (!wang_get_token()) {
        wang_show_toast("请先登录后再收录作品到 Supabase", "error");
        return;
      }
      try {
        const wang_saved = await wang_api_submit_artwork({
          wang_title: wang_item.wang_title,
          wang_description: `${wang_item.wang_description || ""} (Pixiv 镜像收录 PID:${wang_item.wang_pid})`,
          wang_category: "插画",
          wang_style: "日系厚涂",
          wang_tags: (wang_item.wang_tags || ["原创"]).slice(0, 5),
          wang_image_url: wang_item.wang_image_url,
          wang_width: wang_item.wang_width,
          wang_height: wang_item.wang_height,
          wang_tools: "Pixiv 镜像导入"
        });
        wang_show_toast("已成功收录到本地 Supabase 画廊！", "success");
        setTimeout(() => { window.location.href = `./detail.html?id=${wang_saved.wang_artwork.wang_id}`; }, 800);
      } catch (wang_ex) {
        wang_show_toast(wang_ex.message, "error");
      }
    };

    const wang_c_list = document.getElementById("wang_comment_list");
    if ((wang_item.wang_pages || []).length > 1) {
      wang_c_list.innerHTML = `
        <h3 style="font-size:15px;font-weight:800;margin-bottom:10px;">作品多图分镜预览 (${wang_item.wang_pages.length} 张)</h3>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;">
          ${wang_item.wang_pages.map((wang_pg, wang_idx) => `
            <img src="${wang_escape_html(wang_pg.wang_regular)}" data-wang-mirror-img="${wang_escape_html(wang_pg.wang_regular)}" referrerpolicy="no-referrer" alt="第${wang_idx + 1}页" style="width:100%;border-radius:8px;border:1px solid var(--wang-border);">
          `).join("")}
        </div>
      `;
      wang_attach_img_fallback(wang_c_list);
    } else {
      wang_c_list.innerHTML = `<p style="color:var(--wang-text-muted);font-size:13px;">镜像模式下实时展示 Pixiv 作品原图与元数据；收录到本地库后支持站内评论互动。</p>`;
    }

    const wang_rel = await wang_api_mirror_ranking("daily", 1);
    const wang_rel_box = document.getElementById("wang_related_works_list");
    wang_rel_box.innerHTML = (wang_rel.wang_items || []).slice(0, 4).map((wang_x) => `
      <a href="./detail.html?pid=${wang_x.wang_pid}" style="display:block;border-radius:8px;overflow:hidden;border:1px solid var(--wang-border);">
        <img src="${wang_escape_html(wang_x.wang_thumb_url)}" data-wang-mirror-img="${wang_escape_html(wang_x.wang_thumb_url)}" referrerpolicy="no-referrer" alt="${wang_escape_html(wang_x.wang_title)}" style="width:100%;aspect-ratio:1;object-fit:cover;">
        <div style="padding:6px 8px;font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${wang_escape_html(wang_x.wang_title)}</div>
      </a>
    `).join("");
    wang_attach_img_fallback(wang_rel_box);
  } catch (wang_err) {
    document.getElementById("wang_detail_root").innerHTML = `<div style="grid-column:span 2;background:#fff;padding:40px;border-radius:16px;text-align:center;">镜像作品加载失败：${wang_escape_html(wang_err.message)}</div>`;
  }
}

async function wang_load_detail_page() {
  const wang_pid_param = wang_get_param("pid");
  if (wang_pid_param) {
    await wang_load_mirror_detail(Number(wang_pid_param));
    return;
  }
  const wang_id_param = wang_get_param("id");
  const wang_art_id = Number(wang_id_param) > 0 ? Number(wang_id_param) : 1;

  try {
    const wang_art = await wang_api_fetch_artwork_detail(wang_art_id);
    wang_current_artwork = wang_art;
    wang_push_view_history(wang_art);

    document.title = wang_art.wang_title + " | pixiv 作品详情";
    document.getElementById("wang_detail_crumb").textContent = wang_art.wang_title;
    document.getElementById("wang_detail_img").src = wang_art.wang_image_url;
    document.getElementById("wang_detail_img").alt = wang_art.wang_title;
    document.getElementById("wang_detail_title").textContent = wang_art.wang_title;
    document.getElementById("wang_detail_desc").textContent = wang_art.wang_description;
    document.getElementById("wang_detail_cat").textContent = wang_art.wang_category;
    wang_set_sidebar_active(wang_get_discover_nav_key(wang_art.wang_category, "discover_all"));
    document.getElementById("wang_detail_style").textContent = wang_art.wang_style;
    document.getElementById("wang_detail_size").textContent = `${wang_art.wang_width} × ${wang_art.wang_height}`;
    document.getElementById("wang_detail_tools").textContent = wang_art.wang_tools;
    document.getElementById("wang_detail_date").textContent = wang_format_date(wang_art.wang_created_at);
    document.getElementById("wang_detail_likes_cnt").textContent = wang_art.wang_likes;
    document.getElementById("wang_detail_bm_cnt").textContent = wang_art.wang_bookmarks;
    document.getElementById("wang_detail_views_cnt").textContent = wang_art.wang_views;
    document.getElementById("wang_detail_comments_cnt").textContent = wang_art.wang_comments_count;

    const wang_tags_box = document.getElementById("wang_detail_tags");
    wang_tags_box.innerHTML = (wang_art.wang_tags || []).map((wang_t) =>
      `<a href="./search.html?tag=${encodeURIComponent(wang_t)}" class="wang_tag_chip">#${wang_escape_html(wang_t)}</a>`
    ).join("");

    const wang_author = wang_art.wang_author || {};
    document.getElementById("wang_author_avatar").src = wang_author.wang_avatar || "./images/avatars/wang_avatar_02.jpg";
    document.getElementById("wang_author_link").textContent = wang_author.wang_nickname || "创作者";
    document.getElementById("wang_author_link").href = `./creators.html?uid=${wang_author.wang_id || wang_art.wang_user_id}`;
    document.getElementById("wang_author_works_link").href = `./creators.html?uid=${wang_author.wang_id || wang_art.wang_user_id}`;
    document.getElementById("wang_author_followers").textContent = `粉丝 ${wang_format_num(wang_author.wang_followers_count || 0)} · ${wang_author.wang_location || ""}`;
    document.getElementById("wang_author_bio").textContent = wang_author.wang_bio || "";

    /* 更新点赞按钮态 */
    const wang_like_btn = document.getElementById("wang_detail_like_btn");
    if (wang_is_liked(wang_art.wang_id)) {
      wang_like_btn.classList.add("wang_btn_pink");
      wang_like_btn.classList.remove("wang_btn_outline");
      wang_like_btn.querySelector("i").className = "wang_iconfont wang_icon_heart";
    }

    /* 浏览量自增 */
    wang_api_increment_view(wang_art.wang_id).then((wang_v) => {
      if (wang_v && wang_v.wang_views !== undefined) {
        document.getElementById("wang_detail_views_cnt").textContent = wang_v.wang_views;
      }
    }).catch((wang_e) => console.error("[wang_detail] 浏览量更新失败:", wang_e));

    /* 加载评论与同分类推荐 */
    const wang_comments = await wang_api_fetch_comments(wang_art.wang_id);
    const wang_c_list = document.getElementById("wang_comment_list");
    wang_c_list.innerHTML = wang_comments.length
      ? wang_comments.map(wang_render_comment_item).join("")
      : `<p style="color:var(--wang-text-muted);font-size:13px;">暂无评论，快来抢沙发留下你的第一条评论吧！</p>`;

    const wang_related = await wang_api_fetch_artworks({ wang_category: wang_art.wang_category, wang_limit: 5, wang_page: 1 });
    const wang_rel_box = document.getElementById("wang_related_works_list");
    wang_rel_box.innerHTML = wang_related.wang_items
      .filter((wang_item) => Number(wang_item.wang_id) !== Number(wang_art.wang_id))
      .slice(0, 4)
      .map((wang_item) => `
        <a href="./detail.html?id=${wang_item.wang_id}" style="display:block;border-radius:10px;overflow:hidden;border:1px solid var(--wang-border);">
          <img src="${wang_escape_html(wang_item.wang_thumb_url)}" alt="${wang_escape_html(wang_item.wang_title)}" style="width:100%;aspect-ratio:1;object-fit:cover;">
          <div style="padding:6px 8px;font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${wang_escape_html(wang_item.wang_title)}</div>
        </a>
      `).join("");
  } catch (wang_err) {
    document.getElementById("wang_detail_root").innerHTML = `<div style="grid-column:span 2;background:#fff;padding:40px;border-radius:16px;text-align:center;">作品不存在或加载失败：${wang_escape_html(wang_err.message)}</div>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  wang_render_shell("discover_all");
  wang_load_detail_page();

  /* 灯箱原图预览与缩放 */
  const wang_img_box = document.getElementById("wang_detail_img_box");
  const wang_lightbox = document.getElementById("wang_lightbox_modal");
  const wang_lb_img = document.getElementById("wang_lightbox_img");
  if (wang_img_box && wang_lightbox && wang_lb_img) {
    wang_img_box.addEventListener("click", () => {
      if (!wang_current_artwork) return;
      wang_lb_img.setAttribute("referrerpolicy", "no-referrer");
      wang_lb_img.src = wang_current_artwork.wang_image_url;
      wang_lb_img.style.transform = "scale(1)";
      wang_lightbox.classList.add("wang_modal_open");
    });
    document.getElementById("wang_zoom_1x").addEventListener("click", () => { wang_lb_img.style.transform = "scale(1)"; });
    document.getElementById("wang_zoom_15x").addEventListener("click", () => { wang_lb_img.style.transform = "scale(1.35)"; });
    document.getElementById("wang_lightbox_close").addEventListener("click", () => { wang_lightbox.classList.remove("wang_modal_open"); });
    wang_lightbox.addEventListener("click", (wang_e) => {
      if (wang_e.target === wang_lightbox) wang_lightbox.classList.remove("wang_modal_open");
    });
  }

  /* 点赞 */
  document.getElementById("wang_detail_like_btn").addEventListener("click", async () => {
    if (!wang_current_artwork) return;
    if (wang_current_artwork.wang_pid) {
      wang_show_toast("镜像预览点赞成功（请点击右侧「收录到本地库」永久保存）", "success");
      return;
    }
    const wang_liked = wang_is_liked(wang_current_artwork.wang_id);
    try {
      const wang_res = await wang_api_toggle_like(wang_current_artwork.wang_id, wang_liked ? -1 : 1);
      wang_save_liked_state(wang_current_artwork.wang_id, !wang_liked);
      const wang_btn = document.getElementById("wang_detail_like_btn");
      wang_btn.classList.toggle("wang_btn_pink", !wang_liked);
      wang_btn.classList.toggle("wang_btn_outline", wang_liked);
      wang_btn.classList.add("wang_anim_heart_active");
      setTimeout(() => wang_btn.classList.remove("wang_anim_heart_active"), 450);
      wang_btn.querySelector("i").className = "wang_iconfont " + (!wang_liked ? "wang_icon_heart" : "wang_icon_heart_line");
      document.getElementById("wang_detail_likes_cnt").textContent = wang_res.wang_likes;
      wang_show_toast(!wang_liked ? "已赞该作品！" : "已取消赞", "success");
    } catch (wang_err) {
      wang_show_toast(wang_err.message, "error");
    }
  });

  /* 收藏 */
  document.getElementById("wang_detail_bookmark_btn").addEventListener("click", async () => {
    if (!wang_current_artwork) return;
    if (wang_current_artwork.wang_pid) {
      document.getElementById("wang_detail_follow_btn").click();
      return;
    }
    if (!wang_get_token()) {
      wang_show_toast("请先登录后收藏作品", "error");
      setTimeout(() => { window.location.href = "./login.html"; }, 900);
      return;
    }
    try {
      const wang_res = await wang_api_toggle_bookmark(wang_current_artwork.wang_id);
      document.getElementById("wang_detail_bm_cnt").textContent = wang_res.wang_bookmarks;
      wang_show_toast(wang_res.wang_bookmarked ? "收藏成功！已加入个人收藏夹" : "已取消收藏", "success");
    } catch (wang_err) {
      wang_show_toast(wang_err.message, "error");
    }
  });

  /* 关注画师 */
  document.getElementById("wang_detail_follow_btn").addEventListener("click", async () => {
    if (!wang_current_artwork || wang_current_artwork.wang_pid) return;
    if (!wang_get_token()) {
      wang_show_toast("请先登录后关注画师", "error");
      setTimeout(() => { window.location.href = "./login.html"; }, 900);
      return;
    }
    try {
      const wang_res = await wang_api_toggle_follow(wang_current_artwork.wang_user_id);
      const wang_btn = document.getElementById("wang_detail_follow_btn");
      wang_btn.textContent = wang_res.wang_following ? "已关注画师" : "+ 关注画师";
      document.getElementById("wang_author_followers").textContent = `粉丝 ${wang_format_num(wang_res.wang_followers_count)}`;
      wang_show_toast(wang_res.wang_following ? "关注画师成功" : "已取消关注", "success");
    } catch (wang_err) {
      wang_show_toast(wang_err.message, "error");
    }
  });

  /* 提交评论 */
  document.getElementById("wang_comment_form").addEventListener("submit", async (wang_e) => {
    wang_e.preventDefault();
    const wang_err_el = document.getElementById("wang_comment_error");
    const wang_input = document.getElementById("wang_comment_input");
    const wang_text = wang_input.value.trim();
    wang_err_el.textContent = "";

    if (!wang_get_token()) {
      wang_err_el.textContent = "请先登录后再发表评论";
      wang_show_toast("请先登录账号", "error");
      return;
    }
    if (wang_text.length < 2) {
      wang_err_el.textContent = "评论内容至少需要 2 个字符";
      return;
    }
    try {
      const wang_res = await wang_api_add_comment(wang_current_artwork.wang_id, wang_text);
      const wang_list = document.getElementById("wang_comment_list");
      const wang_empty_p = wang_list.querySelector("p");
      if (wang_empty_p && wang_empty_p.textContent.includes("暂无评论")) wang_list.innerHTML = "";
      wang_list.insertAdjacentHTML("afterbegin", wang_render_comment_item(wang_res.wang_comment));
      wang_input.value = "";
      const wang_cnt_el = document.getElementById("wang_detail_comments_cnt");
      wang_cnt_el.textContent = Number(wang_cnt_el.textContent || 0) + 1;
      wang_show_toast("评论发布成功！", "success");
    } catch (wang_err) {
      wang_err_el.textContent = wang_err.message;
      wang_show_toast(wang_err.message, "error");
    }
  });
});

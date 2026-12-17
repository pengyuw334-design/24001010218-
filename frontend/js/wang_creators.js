/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-12-07 | 大模型：Gemini 4 Hydrogen */

let wang_all_creators = [];

function wang_paint_creators(wang_list) {
  const wang_grid = document.getElementById("wang_creators_directory");
  if (!wang_grid) return;
  if (!wang_list.length) {
    wang_grid.innerHTML = `<div style="grid-column:span 4;text-align:center;padding:40px;background:#fff;border-radius:12px;">没有匹配的画师</div>`;
    return;
  }
  wang_grid.innerHTML = wang_list.map((wang_u) => {
    if (wang_u.wang_is_mirror) {
      return `
        <div class="wang_creator_card wang_trans_card wang_anim_enter">
          <div class="wang_creator_banner" style="background-image:url('${wang_escape_html(wang_u.wang_banner)}');"></div>
          <div class="wang_creator_body">
            <img src="${wang_escape_html(wang_u.wang_avatar)}" data-wang-mirror-img="${wang_escape_html(wang_u.wang_avatar)}" referrerpolicy="no-referrer" alt="${wang_escape_html(wang_u.wang_nickname)}" class="wang_creator_avatar">
            <a href="./creators.html?pid_uid=${wang_u.wang_id}" class="wang_creator_name">
              ${wang_escape_html(wang_u.wang_nickname)}
              <i class="wang_iconfont wang_icon_check_circle" style="color:var(--wang-primary);font-size:15px;"></i>
            </a>
            <span style="font-size:11px;color:var(--wang-text-muted);">Pixiv UID ${wang_u.wang_id}</span>
            <p class="wang_creator_bio">${wang_escape_html(wang_u.wang_bio)}</p>
            <a href="./creators.html?pid_uid=${wang_u.wang_id}" class="wang_btn wang_btn_primary wang_btn_sm wang_trans_btn" style="width:100%;">查看镜像主页作品</a>
          </div>
        </div>
      `;
    }
    return `
      <div class="wang_creator_card wang_trans_card wang_anim_enter">
        <div class="wang_creator_banner" style="background-image:url('${wang_escape_html(wang_u.wang_banner)}');"></div>
        <div class="wang_creator_body">
          <img src="${wang_escape_html(wang_u.wang_avatar)}" alt="${wang_escape_html(wang_u.wang_nickname)}" class="wang_creator_avatar">
          <a href="./creators.html?uid=${wang_u.wang_id}" class="wang_creator_name">
            ${wang_escape_html(wang_u.wang_nickname)}
            ${wang_u.wang_is_verified ? `<i class="wang_iconfont wang_icon_check_circle" style="color:var(--wang-primary);font-size:15px;"></i>` : ""}
          </a>
          <span style="font-size:11px;color:var(--wang-text-muted);">@${wang_escape_html(wang_u.wang_username)}</span>
          <p class="wang_creator_bio">${wang_escape_html(wang_u.wang_bio)}</p>
          <div class="wang_creator_stats">
            <span>粉丝 <b id="wang_f_cnt_${wang_u.wang_id}">${wang_format_num(wang_u.wang_followers_count)}</b></span>
            <span>📍 ${wang_escape_html(wang_u.wang_location)}</span>
          </div>
          <div style="display:flex;gap:8px;width:100%;">
            <a href="./creators.html?uid=${wang_u.wang_id}" class="wang_btn wang_btn_outline wang_btn_sm" style="flex:1;">查看作品集</a>
            <button type="button" class="wang_btn wang_btn_primary wang_btn_sm wang_trans_btn" data-wang-follow-id="${wang_u.wang_id}" style="flex:1;">+ 关注</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  wang_attach_img_fallback(wang_grid);

  wang_grid.querySelectorAll("[data-wang-follow-id]").forEach((wang_btn) => {
    wang_btn.addEventListener("click", async () => {
      if (!wang_get_token()) {
        wang_show_toast("请先登录后关注画师", "error");
        setTimeout(() => { window.location.href = "./login.html"; }, 900);
        return;
      }
      const wang_id = Number(wang_btn.getAttribute("data-wang-follow-id"));
      try {
        const wang_res = await wang_api_toggle_follow(wang_id);
        wang_btn.textContent = wang_res.wang_following ? "已关注" : "+ 关注";
        wang_btn.classList.toggle("wang_btn_ghost", Boolean(wang_res.wang_following));
        wang_btn.classList.toggle("wang_btn_primary", !wang_res.wang_following);
        const wang_cnt_el = document.getElementById("wang_f_cnt_" + wang_id);
        if (wang_cnt_el) wang_cnt_el.textContent = wang_format_num(wang_res.wang_followers_count);
        wang_show_toast(wang_res.wang_following ? "关注画师成功" : "已取消关注", "success");
      } catch (wang_err) {
        wang_show_toast(wang_err.message, "error");
      }
    });
  });
}

async function wang_show_mirror_creator_profile(wang_pid_uid) {
  const wang_box = document.getElementById("wang_creator_spotlight");
  const wang_all_btn = document.getElementById("wang_creator_all_btn");
  if (!wang_box) return;
  if (wang_all_btn) wang_all_btn.style.display = "inline-flex";
  wang_box.style.display = "block";
  wang_box.innerHTML = `<div class="wang_skeleton" style="height:280px;"></div>`;

  try {
    const wang_res = await wang_api_mirror_user(wang_pid_uid);
    const wang_u = wang_res.wang_user || {};
    const wang_items = wang_res.wang_items || [];
    const wang_banner = wang_u.wang_banner || (wang_items[0] && wang_items[0].wang_thumb_url) || "./images/banners/wang_banner_01.jpg";
    wang_box.innerHTML = `
      <div style="background:#fff;border:1px solid var(--wang-border);border-radius:18px;overflow:hidden;">
        <div style="height:180px;background:url('${wang_escape_html(wang_banner)}') center/cover no-repeat;"></div>
        <div style="padding:0 28px 26px;">
          <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:-42px;margin-bottom:16px;">
            <div style="display:flex;align-items:flex-end;gap:16px;">
              <img src="${wang_escape_html(wang_u.wang_avatar || "./images/avatars/wang_avatar_02.jpg")}" data-wang-mirror-img="${wang_escape_html(wang_u.wang_avatar || "")}" referrerpolicy="no-referrer" alt="头像" style="width:92px;height:92px;border-radius:50%;border:4px solid #fff;object-fit:cover;background:#fff;box-shadow:var(--wang-shadow-md);">
              <div style="padding-bottom:6px;">
                <h2 style="font-size:22px;font-weight:800;display:flex;align-items:center;gap:6px;">
                  ${wang_escape_html(wang_u.wang_name)}
                  <i class="wang_iconfont wang_icon_check_circle" style="color:var(--wang-primary);"></i>
                </h2>
                <div style="font-size:13px;color:var(--wang-text-muted);">Pixiv UID ${wang_u.wang_user_id} · 实时镜像数据源 (${wang_res.wang_mirror})</div>
              </div>
            </div>
            <a href="./mirror.html" class="wang_btn wang_btn_outline wang_btn_sm">返回镜像浏览站</a>
          </div>
          <p style="font-size:14px;color:var(--wang-text-sub);margin-bottom:22px;">${wang_escape_html(wang_u.wang_bio)}</p>
          <h3 style="font-size:16px;font-weight:800;margin-bottom:14px;">TA 的近期公开作品 (${wang_items.length})</h3>
          <div class="wang_artwork_grid" id="wang_creator_works_grid">
            ${wang_items.length
              ? wang_items.map((wang_art) => wang_render_mirror_card(wang_art)).join("")
              : `<p style="color:var(--wang-text-muted);">暂未加载到公开作品。</p>`}
          </div>
        </div>
      </div>
    `;
    wang_attach_img_fallback(wang_box);
  } catch (wang_err) {
    wang_box.innerHTML = `<div style="padding:30px;background:#fff1f2;color:#be123c;border-radius:12px;">加载画师镜像主页失败：${wang_escape_html(wang_err.message)}</div>`;
  }
}

async function wang_show_creator_profile(wang_uid) {
  const wang_box = document.getElementById("wang_creator_spotlight");
  const wang_all_btn = document.getElementById("wang_creator_all_btn");
  if (!wang_box) return;
  const wang_creator = wang_all_creators.find((wang_u) => Number(wang_u.wang_id) === Number(wang_uid));
  if (!wang_creator) return;

  if (wang_all_btn) wang_all_btn.style.display = "inline-flex";
  wang_box.style.display = "block";
  const wang_works_res = await wang_api_fetch_artworks({ wang_user_id: wang_uid, wang_sort: "newest", wang_limit: 20 });

  wang_box.innerHTML = `
    <div style="background:#fff;border:1px solid var(--wang-border);border-radius:18px;overflow:hidden;">
      <div style="height:170px;background:url('${wang_escape_html(wang_creator.wang_banner)}') center/cover no-repeat;"></div>
      <div style="padding:0 28px 26px;">
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:-42px;margin-bottom:16px;">
          <div style="display:flex;align-items:flex-end;gap:16px;">
            <img src="${wang_escape_html(wang_creator.wang_avatar)}" alt="头像" style="width:92px;height:92px;border-radius:50%;border:4px solid #fff;object-fit:cover;background:#fff;box-shadow:var(--wang-shadow-md);">
            <div style="padding-bottom:6px;">
              <h2 style="font-size:22px;font-weight:800;display:flex;align-items:center;gap:6px;">
                ${wang_escape_html(wang_creator.wang_nickname)}
                ${wang_creator.wang_is_verified ? `<i class="wang_iconfont wang_icon_check_circle" style="color:var(--wang-primary);"></i>` : ""}
              </h2>
              <div style="font-size:13px;color:var(--wang-text-muted);">@${wang_escape_html(wang_creator.wang_username)} · 📍 ${wang_escape_html(wang_creator.wang_location)} · 粉丝 ${wang_format_num(wang_creator.wang_followers_count)}</div>
            </div>
          </div>
          <button type="button" class="wang_btn wang_btn_primary wang_trans_btn" id="wang_spotlight_follow_btn">+ 关注该画师</button>
        </div>
        <p style="font-size:14px;color:var(--wang-text-sub);margin-bottom:22px;">${wang_escape_html(wang_creator.wang_bio)}</p>
        <h3 style="font-size:16px;font-weight:800;margin-bottom:14px;">Ta 的全部作品 (${wang_works_res.wang_items.length})</h3>
        <div class="wang_artwork_grid" id="wang_creator_works_grid">
          ${wang_works_res.wang_items.length
            ? wang_works_res.wang_items.map((wang_art) => wang_render_artwork_card(wang_art)).join("")
            : `<p style="color:var(--wang-text-muted);">该画师暂未发布公开作品。</p>`}
        </div>
      </div>
    </div>
  `;
  const wang_works_grid = document.getElementById("wang_creator_works_grid");
  wang_bind_card_actions(wang_works_grid);

  const wang_s_btn = document.getElementById("wang_spotlight_follow_btn");
  if (wang_s_btn) {
    wang_s_btn.addEventListener("click", async () => {
      if (!wang_get_token()) {
        wang_show_toast("请先登录后关注画师", "error");
        return;
      }
      try {
        const wang_res = await wang_api_toggle_follow(wang_uid);
        wang_s_btn.textContent = wang_res.wang_following ? "已关注" : "+ 关注该画师";
        wang_show_toast(wang_res.wang_following ? "关注成功" : "已取消关注", "success");
      } catch (wang_err) {
        wang_show_toast(wang_err.message, "error");
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  wang_render_shell("creators");
  const wang_pid_uid = wang_get_param("pid_uid");
  if (wang_pid_uid) {
    await wang_show_mirror_creator_profile(wang_pid_uid);
  }

  if (wang_get_source_mode() === "mirror") {
    try {
      const wang_mres = await wang_api_mirror_ranking("daily", 1);
      const wang_seen = new Set();
      const wang_m_list = [];
      for (const wang_it of (wang_mres.wang_items || [])) {
        if (wang_it.wang_user_id && !wang_seen.has(wang_it.wang_user_id)) {
          wang_seen.add(wang_it.wang_user_id);
          wang_m_list.push({
            wang_id: wang_it.wang_user_id,
            wang_nickname: wang_it.wang_author_name,
            wang_username: "uid_" + wang_it.wang_user_id,
            wang_avatar: wang_it.wang_author_avatar || "./images/avatars/wang_avatar_02.jpg",
            wang_banner: wang_it.wang_thumb_url,
            wang_bio: `代表作：《${wang_it.wang_title}》`,
            wang_location: "Pixiv 镜像画师",
            wang_is_mirror: true
          });
          if (wang_m_list.length >= 16) break;
        }
      }
      wang_all_creators = wang_m_list;
      wang_paint_creators(wang_all_creators);
    } catch (wang_merr) {
      console.error("[wang_creators] 镜像画师列表失败，回退本地:", wang_merr);
      wang_all_creators = await wang_api_fetch_creators();
      wang_paint_creators(wang_all_creators);
    }
  } else {
    try {
      wang_all_creators = await wang_api_fetch_creators();
      wang_paint_creators(wang_all_creators);
      const wang_uid = wang_get_param("uid");
      if (wang_uid) {
        await wang_show_creator_profile(wang_uid);
      }
    } catch (wang_err) {
      console.error("[wang_creators] 加载画师列表失败:", wang_err);
    }
  }

  const wang_filter = document.getElementById("wang_creator_filter_input");
  if (wang_filter) {
    wang_filter.addEventListener("input", () => {
      const wang_q = wang_filter.value.trim().toLowerCase();
      const wang_filtered = wang_all_creators.filter((wang_u) =>
        (wang_u.wang_nickname || "").toLowerCase().includes(wang_q) ||
        (wang_u.wang_username || "").toLowerCase().includes(wang_q) ||
        (wang_u.wang_location || "").toLowerCase().includes(wang_q)
      );
      wang_paint_creators(wang_filtered);
    });
  }
});

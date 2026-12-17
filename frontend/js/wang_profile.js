/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-11-30 | 大模型：Gemini 4 Hydrogen */

let wang_prof_user = null;
let wang_prof_tab = "collections";

async function wang_init_profile_user() {
  if (wang_get_token()) {
    try {
      wang_prof_user = await wang_api_me();
    } catch (wang_err) {
      wang_prof_user = null;
      wang_clear_auth();
    }
  }

  const wang_avatar_el = document.getElementById("wang_prof_avatar");
  const wang_nick_el = document.getElementById("wang_prof_nickname");
  const wang_meta_el = document.getElementById("wang_prof_meta");
  const wang_bg_el = document.getElementById("wang_profile_banner_bg");
  const wang_actions_el = document.getElementById("wang_prof_actions");

  if (wang_prof_user) {
    wang_avatar_el.src = wang_prof_user.wang_avatar;
    wang_nick_el.textContent = wang_prof_user.wang_nickname;
    wang_meta_el.textContent = `@${wang_prof_user.wang_username} · ${wang_prof_user.wang_location} · 粉丝 ${wang_format_num(wang_prof_user.wang_followers_count)} · ${wang_prof_user.wang_bio}`;
    if (wang_prof_user.wang_banner) wang_bg_el.style.backgroundImage = `url('${wang_prof_user.wang_banner}')`;
    wang_actions_el.innerHTML = `
      <a href="./submit.html" class="wang_btn wang_btn_primary"><i class="wang_iconfont wang_icon_upload"></i> 投稿新作</a>
      ${wang_prof_user.wang_role === "admin" ? `<a href="./admin.html" class="wang_btn wang_btn_outline"><i class="wang_iconfont wang_icon_shield"></i> 进入后台</a>` : ""}
    `;
  }
  wang_render_profile_tab();
}

async function wang_render_profile_tab() {
  const wang_panel = document.getElementById("wang_profile_panel");
  if (!wang_panel) return;

  if (wang_prof_tab === "history") {
    const wang_hist = wang_get_view_history();
    if (!wang_hist.length) {
      wang_panel.innerHTML = `<div style="background:#fff;padding:48px;border-radius:14px;text-align:center;color:var(--wang-text-muted);">暂无本地浏览历史，去首页或插画广场逛逛吧！</div>`;
      return;
    }
    wang_panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <span style="font-size:13px;color:var(--wang-text-sub);">保存在浏览器 LocalStorage 的最近浏览记录（共 ${wang_hist.length} 条）</span>
        <button type="button" id="wang_clear_view_hist_btn" class="wang_btn wang_btn_ghost wang_btn_sm">清空浏览历史</button>
      </div>
      <div class="wang_artwork_grid">
        ${wang_hist.map((wang_h) => `
          <a href="./detail.html?id=${wang_h.wang_id}" class="wang_artwork_card wang_trans_card">
            <div class="wang_artwork_thumb_box">
              <img src="${wang_escape_html(wang_h.wang_thumb_url)}" alt="${wang_escape_html(wang_h.wang_title)}" class="wang_trans_img">
            </div>
            <div class="wang_card_body">
              <div class="wang_card_title">${wang_escape_html(wang_h.wang_title)}</div>
              <div style="font-size:12px;color:var(--wang-text-muted);">浏览于 ${wang_format_date(wang_h.wang_viewed_at)}</div>
            </div>
          </a>
        `).join("")}
      </div>
    `;
    document.getElementById("wang_clear_view_hist_btn").addEventListener("click", () => {
      localStorage.removeItem("wang_pixiv_view_history");
      wang_render_profile_tab();
    });
    return;
  }

  if (!wang_prof_user) {
    wang_panel.innerHTML = `
      <div style="background:#fff;padding:54px;border-radius:16px;text-align:center;border:1px solid var(--wang-border);">
        <i class="wang_iconfont wang_icon_lock" style="font-size:40px;color:var(--wang-primary);"></i>
        <h2 style="margin-top:12px;font-size:18px;">请先登录账号</h2>
        <p style="font-size:13px;color:var(--wang-text-muted);margin:8px 0 18px;">登录后即可管理您的云端收藏夹、投稿作品、关注画师列表及个人资料设置</p>
        <a href="./login.html" class="wang_btn wang_btn_primary">前往登录</a>
        <a href="./register.html" class="wang_btn wang_btn_outline" style="margin-left:8px;">注册新账号</a>
      </div>
    `;
    return;
  }

  if (wang_prof_tab === "collections") {
    const wang_cols = await wang_api_fetch_user_collections(wang_prof_user.wang_id);
    if (!wang_cols.length) {
      wang_panel.innerHTML = `<div style="background:#fff;padding:48px;border-radius:14px;text-align:center;">您还没有收藏作品，快去发现广场收藏心仪画作吧！</div>`;
      return;
    }
    wang_panel.innerHTML = `<div class="wang_artwork_grid" id="wang_prof_cols_grid">${
      wang_cols.map((wang_c) => wang_render_artwork_card(wang_c.wang_artwork)).join("")
    }</div>`;
    wang_bind_card_actions(document.getElementById("wang_prof_cols_grid"));
  } else if (wang_prof_tab === "works") {
    const wang_res = await wang_api_fetch_artworks({ wang_user_id: wang_prof_user.wang_id, wang_limit: 20 });
    if (!wang_res.wang_items.length) {
      wang_panel.innerHTML = `<div style="background:#fff;padding:48px;border-radius:14px;text-align:center;">您还没有发布作品，<a href="./submit.html" style="color:var(--wang-primary);font-weight:700;">立即去投稿</a></div>`;
      return;
    }
    wang_panel.innerHTML = `<div class="wang_artwork_grid" id="wang_prof_works_grid">${
      wang_res.wang_items.map((wang_a) => wang_render_artwork_card(wang_a)).join("")
    }</div>`;
    wang_bind_card_actions(document.getElementById("wang_prof_works_grid"));
  } else if (wang_prof_tab === "following") {
    const wang_follows = await wang_api_fetch_user_follows(wang_prof_user.wang_id);
    if (!wang_follows.length) {
      wang_panel.innerHTML = `<div style="background:#fff;padding:48px;border-radius:14px;text-align:center;">暂无关注画师，<a href="./creators.html" style="color:var(--wang-primary);font-weight:700;">去画师广场看看</a></div>`;
      return;
    }
    wang_panel.innerHTML = `<div class="wang_creators_grid">${
      wang_follows.map((wang_f) => {
        const wang_u = wang_f.wang_following;
        return `
          <div class="wang_creator_card wang_trans_card">
            <div class="wang_creator_banner" style="background-image:url('${wang_escape_html(wang_u.wang_banner)}');"></div>
            <div class="wang_creator_body">
              <img src="${wang_escape_html(wang_u.wang_avatar)}" alt="头像" class="wang_creator_avatar">
              <a href="./creators.html?uid=${wang_u.wang_id}" class="wang_creator_name">${wang_escape_html(wang_u.wang_nickname)}</a>
              <span class="wang_role_badge" style="margin-top:4px;">${wang_escape_html(wang_f.wang_group_label)}</span>
              <p class="wang_creator_bio">${wang_escape_html(wang_u.wang_bio)}</p>
              <a href="./creators.html?uid=${wang_u.wang_id}" class="wang_btn wang_btn_outline wang_btn_sm" style="width:100%;">进入画师主页</a>
            </div>
          </div>
        `;
      }).join("")
    }</div>`;
  } else if (wang_prof_tab === "settings") {
    const wang_avatars = Array.from({ length: 8 }, (_, wang_i) => `./images/avatars/wang_avatar_0${wang_i + 1}.jpg`);
    wang_panel.innerHTML = `
      <div style="background:#fff;border:1px solid var(--wang-border);border-radius:16px;padding:26px 30px;max-width:680px;">
        <h2 style="font-size:17px;font-weight:800;margin-bottom:18px;">编辑个人资料与头像</h2>
        <form id="wang_profile_save_form">
          <div class="wang_form_group">
            <label class="wang_form_label">选择个性头像</label>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              ${wang_avatars.map((wang_av) => `
                <label style="cursor:pointer;">
                  <input type="radio" name="wang_av_choice" value="${wang_av}" ${wang_prof_user.wang_avatar === wang_av ? "checked" : ""} style="display:none;">
                  <img src="${wang_av}" alt="可选头像" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:3px solid ${wang_prof_user.wang_avatar === wang_av ? "var(--wang-primary)" : "#e2e8f0"};">
                </label>
              `).join("")}
            </div>
          </div>
          <div class="wang_form_group">
            <label class="wang_form_label" for="wang_set_nick">显示昵称</label>
            <input type="text" id="wang_set_nick" class="wang_form_control" value="${wang_escape_html(wang_prof_user.wang_nickname)}" required>
          </div>
          <div class="wang_form_group">
            <label class="wang_form_label" for="wang_set_loc">所在地 / 城市</label>
            <input type="text" id="wang_set_loc" class="wang_form_control" value="${wang_escape_html(wang_prof_user.wang_location)}">
          </div>
          <div class="wang_form_group">
            <label class="wang_form_label" for="wang_set_bio">个人简介与约稿说明</label>
            <textarea id="wang_set_bio" class="wang_form_control" rows="3">${wang_escape_html(wang_prof_user.wang_bio)}</textarea>
          </div>
          <button type="submit" class="wang_btn wang_btn_primary wang_trans_btn">保存修改</button>
        </form>
      </div>
    `;

    wang_panel.querySelectorAll('input[name="wang_av_choice"]').forEach((wang_radio) => {
      wang_radio.addEventListener("change", () => {
        wang_panel.querySelectorAll('input[name="wang_av_choice"] + img').forEach((wang_img) => {
          wang_img.style.borderColor = "#e2e8f0";
        });
        wang_radio.nextElementSibling.style.borderColor = "var(--wang-primary)";
      });
    });

    document.getElementById("wang_profile_save_form").addEventListener("submit", async (wang_e) => {
      wang_e.preventDefault();
      const wang_picked = wang_panel.querySelector('input[name="wang_av_choice"]:checked');
      try {
        wang_prof_user = await wang_api_update_profile({
          wang_nickname: document.getElementById("wang_set_nick").value.trim(),
          wang_location: document.getElementById("wang_set_loc").value.trim(),
          wang_bio: document.getElementById("wang_set_bio").value.trim(),
          wang_avatar: wang_picked ? wang_picked.value : wang_prof_user.wang_avatar
        });
        wang_show_toast("个人资料已更新！", "success");
        setTimeout(() => window.location.reload(), 600);
      } catch (wang_err) {
        wang_show_toast("保存失败：" + wang_err.message, "error");
      }
    });
  }
}

function wang_get_profile_nav_key(wang_tab) {
  return wang_tab === "following" ? "profile" : "collection";
}

document.addEventListener("DOMContentLoaded", () => {
  const wang_url_tab = wang_get_param("tab").trim();
  const wang_valid_tabs = ["collections", "works", "following", "history", "settings"];
  if (wang_valid_tabs.includes(wang_url_tab)) {
    wang_prof_tab = wang_url_tab;
  } else if (window.location.hash === "#history") {
    wang_prof_tab = "history";
  }

  wang_render_shell(wang_get_profile_nav_key(wang_prof_tab));

  document.querySelectorAll("#wang_profile_tabs .wang_tab_btn").forEach((wang_tab) => {
    const wang_key = wang_tab.getAttribute("data-wang-ptab");
    wang_tab.classList.toggle("wang_tab_btn_active", wang_key === wang_prof_tab);
    wang_tab.addEventListener("click", () => {
      document.querySelectorAll("#wang_profile_tabs .wang_tab_btn").forEach((wang_b) => wang_b.classList.remove("wang_tab_btn_active"));
      wang_tab.classList.add("wang_tab_btn_active");
      wang_prof_tab = wang_key;
      wang_set_sidebar_active(wang_get_profile_nav_key(wang_prof_tab));
      if (window.history && typeof window.history.replaceState === "function") {
        window.history.replaceState(null, "", `./profile.html?tab=${encodeURIComponent(wang_prof_tab)}`);
      }
      wang_render_profile_tab();
    });
  });
  wang_init_profile_user();
});

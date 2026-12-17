/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-12-03 | 大模型：Gemini 4 Hydrogen */

function wang_escape_html(wang_str) {
  return String(wang_str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wang_get_param(wang_name) {
  const wang_params = new URLSearchParams(window.location.search);
  return wang_params.get(wang_name) || "";
}

function wang_format_date(wang_iso) {
  if (!wang_iso) return "";
  const wang_d = new Date(wang_iso);
  if (Number.isNaN(wang_d.getTime())) return String(wang_iso);
  const wang_y = wang_d.getFullYear();
  const wang_m = String(wang_d.getMonth() + 1).padStart(2, "0");
  const wang_day = String(wang_d.getDate()).padStart(2, "0");
  return `${wang_y}-${wang_m}-${wang_day}`;
}

function wang_format_num(wang_n) {
  const wang_val = Number(wang_n || 0);
  if (wang_val >= 10000) return (wang_val / 10000).toFixed(1) + "w";
  return String(wang_val);
}

function wang_show_toast(wang_msg, wang_type = "info") {
  const wang_old = document.querySelector(".wang_toast");
  if (wang_old) wang_old.remove();
  const wang_el = document.createElement("div");
  wang_el.className = "wang_toast" + (wang_type === "success" ? " wang_toast_success" : wang_type === "error" ? " wang_toast_error" : "");
  wang_el.textContent = wang_msg;
  document.body.appendChild(wang_el);
  setTimeout(() => {
    if (wang_el.parentNode) wang_el.remove();
  }, 2600);
}

/* ==================== 本地存储：搜索历史 / 浏览历史 / 点赞缓存 ==================== */

function wang_get_search_history() {
  try {
    return JSON.parse(localStorage.getItem("wang_pixiv_search_history") || "[]");
  } catch (wang_e) {
    return [];
  }
}

function wang_push_search_history(wang_term) {
  const wang_clean = String(wang_term || "").trim();
  if (!wang_clean) return;
  let wang_list = wang_get_search_history().filter((wang_item) => wang_item !== wang_clean);
  wang_list.unshift(wang_clean);
  wang_list = wang_list.slice(0, 8);
  localStorage.setItem("wang_pixiv_search_history", JSON.stringify(wang_list));
}

function wang_get_view_history() {
  try {
    const wang_list = JSON.parse(localStorage.getItem("wang_pixiv_view_history") || "[]");
    if (!Array.isArray(wang_list)) return [];
    let wang_changed = false;
    const wang_clean = wang_list.map((wang_item) => {
      if (!wang_item || typeof wang_item !== "object") return wang_item;
      const wang_norm = wang_normalize_asset_url(wang_item.wang_thumb_url, "./images/artworks/wang_art_01.jpg");
      if (wang_norm !== wang_item.wang_thumb_url) {
        wang_changed = true;
        return Object.assign({}, wang_item, { wang_thumb_url: wang_norm });
      }
      return wang_item;
    });
    if (wang_changed) {
      localStorage.setItem("wang_pixiv_view_history", JSON.stringify(wang_clean));
    }
    return wang_clean;
  } catch (wang_e) {
    return [];
  }
}

function wang_push_view_history(wang_art) {
  if (!wang_art || !wang_art.wang_id) return;
  let wang_list = wang_get_view_history().filter((wang_item) => Number(wang_item.wang_id) !== Number(wang_art.wang_id));
  wang_list.unshift({
    wang_id: wang_art.wang_id,
    wang_title: wang_art.wang_title,
    wang_thumb_url: wang_normalize_asset_url(wang_art.wang_thumb_url || wang_art.wang_image_url, "./images/artworks/wang_art_01.jpg"),
    wang_viewed_at: new Date().toISOString()
  });
  wang_list = wang_list.slice(0, 12);
  localStorage.setItem("wang_pixiv_view_history", JSON.stringify(wang_list));
}

function wang_get_liked_ids() {
  try {
    return JSON.parse(localStorage.getItem("wang_pixiv_liked_ids") || "[]");
  } catch (wang_e) {
    return [];
  }
}

function wang_is_liked(wang_id) {
  return wang_get_liked_ids().includes(Number(wang_id));
}

function wang_save_liked_state(wang_id, wang_liked) {
  let wang_ids = wang_get_liked_ids().filter((wang_x) => wang_x !== Number(wang_id));
  if (wang_liked) wang_ids.push(Number(wang_id));
  localStorage.setItem("wang_pixiv_liked_ids", JSON.stringify(wang_ids));
}

function wang_icon_svg(wang_key) {
  if (typeof wang_pixiv_svgs !== "undefined" && wang_pixiv_svgs[wang_key]) {
    return wang_pixiv_svgs[wang_key];
  }
  return "";
}

/* ==================== 原版 Pixiv 侧边抽屉导航、64px 顶栏、页脚 ==================== */

function wang_get_discover_nav_key(wang_cat, wang_default_key = "discover_all") {
  const wang_map = {
    "插画": "discover",
    "漫画": "manga",
    "小说": "novel",
    "小说封面": "novel",
    "概念设定": "concept"
  };
  return wang_map[wang_cat] || wang_default_key;
}

function wang_set_sidebar_active(wang_active_key) {
  document.querySelectorAll("#wang_sidebar [data-wang-nav-key]").forEach((wang_el) => {
    const wang_is_match = wang_el.getAttribute("data-wang-nav-key") === wang_active_key;
    wang_el.classList.toggle("wang_nav_item_active", wang_is_match);
    if (wang_is_match) {
      wang_el.setAttribute("aria-current", "page");
    } else {
      wang_el.removeAttribute("aria-current");
    }
  });
}

function wang_render_shell(wang_active_key) {
  const wang_user = wang_get_cached_user();
  const wang_history = wang_get_view_history().slice(0, 6);

  const wang_groups = [
    [
      { wang_key: "index", wang_href: "./index.html", wang_svg: "wang_home", wang_label: "首页" },
      { wang_key: "discover", wang_href: "./discover.html?category=%E6%8F%92%E7%94%BB", wang_svg: "wang_illust", wang_label: "插画" },
      { wang_key: "manga", wang_href: "./discover.html?category=%E6%BC%AB%E7%94%BB", wang_svg: "wang_manga", wang_label: "漫画" },
      { wang_key: "novel", wang_href: "./discover.html?category=%E5%B0%8F%E8%AF%B4%E5%B0%81%E9%9D%A2", wang_svg: "wang_novel", wang_label: "小说" }
    ],
    [
      { wang_key: "profile", wang_href: "./profile.html?tab=following", wang_svg: "wang_following", wang_label: "已关注用户的最新作品" },
      { wang_key: "discover_all", wang_href: "./discover.html", wang_svg: "wang_discover", wang_label: "发现" },
      { wang_key: "ai_search", wang_href: "./ai_search.html", wang_svg: "wang_idea", wang_label: "AI 灵感搜图" },
      { wang_key: "mirror", wang_href: "./mirror.html", wang_svg: "wang_sparkles", wang_label: "Pixiv 镜像源直连" }
    ],
    [
      { wang_key: "ranking", wang_href: "./ranking.html", wang_svg: "wang_ranking", wang_label: "排行榜" },
      { wang_key: "rookie", wang_href: "./ranking.html?mode=rookie", wang_svg: "wang_sparkles", wang_label: "本站的最新作品" },
      { wang_key: "creators", wang_href: "./creators.html", wang_svg: "wang_contest", wang_label: "比赛 · 人气画师" },
      { wang_key: "submit", wang_href: "./submit.html", wang_svg: "wang_request", wang_label: "约稿 · 投稿发布" },
      { wang_key: "collection", wang_href: "./profile.html?tab=collections", wang_svg: "wang_collection", wang_label: "珍藏册" }
    ],
    [
      { wang_key: "search", wang_href: "./search.html", wang_svg: "wang_event", wang_label: "用户企划 · 标签" },
      { wang_key: "sketch", wang_href: "./submit.html?mode=sketch", wang_svg: "wang_pencil", wang_label: "绘图方法 · 涂鸦" },
      { wang_key: "concept", wang_href: "./discover.html?category=%E6%A6%82%E5%BF%B5%E8%AE%BE%E5%AE%9A", wang_svg: "wang_idea", wang_label: "创作点子" }
    ],
    [
      { wang_key: "login", wang_href: "./login.html", wang_svg: "wang_news", wang_label: "用户登录 / 动态" },
      { wang_key: "register", wang_href: "./register.html", wang_svg: "wang_group", wang_label: "新用户注册" }
    ]
  ];

  const wang_sidebar_el = document.getElementById("wang_sidebar_mount");
  if (wang_sidebar_el) {
    wang_sidebar_el.innerHTML = `
      <aside class="wang_sidebar" id="wang_sidebar">
        <div class="wang_brand_box">
          <button type="button" class="wang_menu_icon_btn" id="wang_sidebar_toggle_btn" title="菜单">
            ${wang_icon_svg("wang_menu")}
          </button>
          <a href="./index.html" class="wang_brand_logo_link" title="pixiv">
            <img src="./images/wang_pixiv_logo.svg" alt="pixiv" class="wang_brand_logo_img" width="82" height="34">
          </a>
        </div>

        <div class="wang_sidebar_scroll">
          ${wang_groups.map((wang_grp) => `
            <ul class="wang_nav_group">
              ${wang_grp.map((wang_item) => `
                <li>
                  <a href="${wang_item.wang_href}" data-wang-nav-key="${wang_item.wang_key}" ${wang_active_key === wang_item.wang_key ? 'aria-current="page"' : ""} class="wang_nav_item ${wang_active_key === wang_item.wang_key ? "wang_nav_item_active" : ""}">
                    ${wang_icon_svg(wang_item.wang_svg)}
                    <span class="wang_nav_label">${wang_item.wang_label}</span>
                  </a>
                </li>
              `).join("")}
            </ul>
          `).join("")}

          <ul class="wang_nav_group">
            <li>
              <a href="./admin.html" data-wang-nav-key="admin" ${wang_active_key === "admin" ? 'aria-current="page"' : ""} class="wang_nav_item ${wang_active_key === "admin" ? "wang_nav_item_active" : ""}">
                <i class="wang_iconfont wang_icon_shield"></i>
                <span class="wang_nav_label">后台管理控制台</span>
              </a>
            </li>
          </ul>

          <div class="wang_sidebar_collapse_row">
            <button type="button" class="wang_sidebar_hide_btn" id="wang_sidebar_hide_btn">
              ${wang_icon_svg("wang_chevron_up")}
              <span class="wang_nav_label">隐藏</span>
            </button>
          </div>

          <div class="wang_history_mini">
            <div class="wang_history_mini_title">
              <span><i class="wang_iconfont wang_icon_history"></i> 最近浏览</span>
              <a href="./profile.html#history" style="color:var(--wang-primary);">全部</a>
            </div>
            <div class="wang_history_thumbs">
              ${wang_history.length ? wang_history.map((wang_h) => `
                <a href="./detail.html?id=${wang_h.wang_id}" class="wang_history_thumb_item" title="${wang_escape_html(wang_h.wang_title)}">
                  <img src="${wang_escape_html(wang_h.wang_thumb_url)}" alt="${wang_escape_html(wang_h.wang_title)}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='./images/artworks/wang_art_01.jpg';">
                </a>
              `).join("") : `<span style="grid-column:span 3;font-size:11px;color:var(--wang-text-muted);">暂无浏览记录</span>`}
            </div>
          </div>

          <div class="wang_sidebar_legal">
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <a href="./discover.html">广场</a>
              <a href="./ranking.html">排行榜</a>
              <a href="./search.html">标签</a>
              <a href="./creators.html">画师</a>
              <a href="./admin_login.html">后台登录</a>
            </div>
            <div style="margin-top:4px;">© pixiv · 王鹏宇 24001010218</div>
          </div>
        </div>
      </aside>
    `;
  }

  const wang_topbar_el = document.getElementById("wang_topbar_mount");
  if (wang_topbar_el) {
    const wang_user_html = wang_user ? `
      <a href="./profile.html" class="wang_user_pill" title="进入个人中心">
        <img src="${wang_escape_html(wang_normalize_asset_url(wang_user.wang_avatar, "./images/avatars/wang_avatar_01.jpg"))}" alt="头像" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='./images/avatars/wang_avatar_01.jpg';">
        <span class="wang_user_pill_name">${wang_escape_html(wang_user.wang_nickname)}</span>
        <span class="wang_role_badge ${wang_user.wang_role === "admin" ? "wang_role_badge_admin" : ""}">${wang_user.wang_role === "admin" ? "管理员" : "画师"}</span>
      </a>
      <button type="button" class="wang_btn wang_btn_ghost wang_btn_sm wang_trans_btn" id="wang_logout_btn" title="退出登录">
        <i class="wang_iconfont wang_icon_logout"></i> 退出
      </button>
    ` : `
      <a href="./login.html" class="wang_btn wang_btn_outline wang_btn_sm wang_trans_btn">登录</a>
      <a href="./register.html" class="wang_btn wang_btn_primary wang_btn_sm wang_trans_btn">注册</a>
    `;

    wang_topbar_el.innerHTML = `
      <header class="wang_topbar" id="wang_topbar">
        <div class="wang_topbar_left">
          <div class="wang_search_wrap" id="wang_search_wrap">
            <form class="wang_search_box" id="wang_top_search_form">
              <span class="wang_search_icon_prefix">${wang_icon_svg("wang_search")}</span>
              <input type="text" class="wang_search_input" id="wang_top_search_input" placeholder="搜索插画、漫画" autocomplete="off">
              <button type="button" class="wang_search_scope_btn" id="wang_search_scope_btn" title="切换检索范围">
                <span id="wang_search_scope_text">插画·漫画</span>
                ${wang_icon_svg("wang_chevron_down")}
              </button>
            </form>
            <div class="wang_search_dropdown" id="wang_search_dropdown">
              <div class="wang_dropdown_group_title">
                <span><i class="wang_iconfont wang_icon_history"></i> 搜索历史</span>
                <button type="button" id="wang_clear_search_hist_btn" style="border:none;background:none;color:var(--wang-primary);cursor:pointer;font-size:12px;">清空</button>
              </div>
              <div class="wang_dropdown_chips" id="wang_hist_chips"></div>
              <div class="wang_dropdown_group_title">
                <span><i class="wang_iconfont wang_icon_fire"></i> 热门创作标签</span>
              </div>
              <div class="wang_dropdown_chips">
                <a class="wang_chip_link" href="./search.html?tag=%E5%8E%9F%E5%88%9B">#原创</a>
                <a class="wang_chip_link" href="./search.html?tag=%E8%B5%9B%E5%8D%9A%E6%9C%8B%E5%85%8B">#赛博朋克</a>
                <a class="wang_chip_link" href="./search.html?tag=%E5%A4%9C%E6%A8%B1">#夜樱</a>
                <a class="wang_chip_link" href="./search.html?tag=%E5%88%9D%E9%9F%B3%E6%9C%AA%E6%9D%A5">#初音未来</a>
                <a class="wang_chip_link" href="./search.html?tag=%E5%9B%BD%E9%A3%8E">#国风</a>
                <a class="wang_chip_link" href="./search.html?tag=%E9%A3%8E%E6%99%AF">#风景</a>
              </div>
              <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--wang-border);display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:12px;color:var(--wang-text-muted);">记不清标签或想用画面描述搜图？</span>
                <a href="./ai_search.html" style="font-size:12px;font-weight:700;color:var(--wang-primary);">使用 DeepSeek AI 搜图 →</a>
              </div>
            </div>
          </div>
          <a href="./ai_search.html" class="wang_ai_topbar_btn" title="DeepSeek AI 语义与参考图搜图">
            <i class="wang_iconfont wang_icon_sparkle"></i> AI 搜图
          </a>
          <a href="./search.html" class="wang_icon_btn_clean" title="高级筛选与标签云">
            ${wang_icon_svg("wang_dots")}
          </a>
        </div>

        <div class="wang_topbar_actions">
          <button type="button" id="wang_source_switch_btn" class="wang_source_switch_btn ${wang_get_source_mode() === "mirror" ? "wang_source_switch_mirror" : ""}" title="切换本地 Supabase 与 Pixiv 实时镜像数据源">
            <span class="wang_mirror_dot"></span>
            <span id="wang_source_switch_text">${wang_get_source_mode() === "mirror" ? "镜像源: Pixiv 实时" : "数据源: 本地画廊"}</span>
          </button>
          <a href="./creators.html" class="wang_premium_link">免费升级 pixiv Premium</a>
          <a href="./submit.html" class="wang_post_pill_btn">
            <span>投稿</span>
            ${wang_icon_svg("wang_chevron_down")}
          </a>
          <a href="./profile.html" class="wang_icon_btn_clean" title="消息与收藏">${wang_icon_svg("wang_mail")}</a>
          <a href="./ranking.html" class="wang_icon_btn_clean" title="今日榜单动态">${wang_icon_svg("wang_bell")}</a>
          ${wang_user_html}
          <a href="./admin_login.html" class="wang_icon_btn_clean" title="管理后台与站内服务">${wang_icon_svg("wang_apps")}</a>
        </div>
      </header>
    `;
  }

  const wang_footer_el = document.getElementById("wang_footer_mount");
  if (wang_footer_el) {
    wang_footer_el.innerHTML = `
      <footer class="wang_footer">
        <div class="wang_footer_inner">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <img src="./images/wang_pixiv_logo.svg" alt="pixiv" width="64" height="26">
              <span style="font-size:13px;color:var(--wang-text-sub);">王鹏宇插画灵感创作社区 · 高级网页设计 I 期末大作业</span>
            </div>
            <span style="font-size:12px;color:var(--wang-text-muted);">学号：24001010218 | 大连东软信息学院 · 原生 HTML/CSS/JS + Supabase</span>
          </div>
          <div class="wang_footer_links">
            <a href="./index.html">首页</a>
            <a href="./discover.html">插画广场</a>
            <a href="./ai_search.html">AI 灵感搜图</a>
            <a href="./ranking.html">排行榜</a>
            <a href="./mirror.html">Pixiv 镜像源</a>
            <a href="./search.html">标签搜索</a>
            <a href="./creators.html">推荐画师</a>
            <a href="./submit.html">投稿作品</a>
            <a href="./profile.html">个人中心</a>
            <a href="./login.html">登录</a>
            <a href="./register.html">注册</a>
            <a href="./admin_login.html">管理员登录</a>
            <a href="./admin.html">后台管理系统</a>
          </div>
        </div>
      </footer>
      <button type="button" class="wang_back_top wang_trans_btn" id="wang_back_top_btn" title="回到顶部">
        ${wang_icon_svg("wang_arrow_up_big")}
      </button>
    `;
  }

  wang_bind_shell_events();
}

function wang_bind_shell_events() {
  const wang_toggle_btn = document.getElementById("wang_sidebar_toggle_btn");
  const wang_hide_btn = document.getElementById("wang_sidebar_hide_btn");
  const wang_sidebar = document.getElementById("wang_sidebar");
  const wang_main = document.querySelector(".wang_main_wrapper");

  function wang_toggle_sidebar() {
    if (wang_sidebar && wang_main) {
      wang_sidebar.classList.toggle("wang_sidebar_collapsed");
      wang_main.classList.toggle("wang_main_expanded");
    }
  }

  if (wang_toggle_btn) wang_toggle_btn.addEventListener("click", wang_toggle_sidebar);
  if (wang_hide_btn) wang_hide_btn.addEventListener("click", wang_toggle_sidebar);

  /* onscroll 滚动效果：顶部吸顶阴影 + 右下角回到顶部按钮 */
  const wang_topbar = document.getElementById("wang_topbar");
  const wang_back_btn = document.getElementById("wang_back_top_btn");
  window.addEventListener("scroll", () => {
    const wang_y = window.scrollY || document.documentElement.scrollTop;
    if (wang_topbar) {
      wang_topbar.classList.toggle("wang_topbar_scrolled", wang_y > 10);
    }
    if (wang_back_btn) {
      wang_back_btn.classList.toggle("wang_back_top_show", wang_y > 260);
    }
  });

  if (wang_back_btn) {
    wang_back_btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const wang_scope_btn = document.getElementById("wang_search_scope_btn");
  const wang_scope_txt = document.getElementById("wang_search_scope_text");
  if (wang_scope_btn && wang_scope_txt) {
    const wang_scopes = ["插画·漫画", "小说", "用户"];
    let wang_scope_idx = 0;
    wang_scope_btn.addEventListener("click", () => {
      wang_scope_idx = (wang_scope_idx + 1) % wang_scopes.length;
      wang_scope_txt.textContent = wang_scopes[wang_scope_idx];
    });
  }

  const wang_input = document.getElementById("wang_top_search_input");
  const wang_dropdown = document.getElementById("wang_search_dropdown");
  const wang_hist_box = document.getElementById("wang_hist_chips");
  const wang_search_form = document.getElementById("wang_top_search_form");
  const wang_clear_btn = document.getElementById("wang_clear_search_hist_btn");

  function wang_paint_hist() {
    if (!wang_hist_box) return;
    const wang_list = wang_get_search_history();
    if (!wang_list.length) {
      wang_hist_box.innerHTML = `<span style="font-size:12px;color:var(--wang-text-muted);">暂无历史记录</span>`;
    } else {
      wang_hist_box.innerHTML = wang_list
        .map((wang_kw) => `<a class="wang_chip_link" href="./search.html?q=${encodeURIComponent(wang_kw)}">${wang_escape_html(wang_kw)}</a>`)
        .join("");
    }
  }

  if (wang_input && wang_dropdown) {
    wang_input.addEventListener("focus", () => {
      wang_paint_hist();
      wang_dropdown.classList.add("wang_search_dropdown_open");
    });
    document.addEventListener("click", (wang_e) => {
      const wang_wrap = document.getElementById("wang_search_wrap");
      if (wang_wrap && !wang_wrap.contains(wang_e.target)) {
        wang_dropdown.classList.remove("wang_search_dropdown_open");
      }
    });
  }

  if (wang_clear_btn) {
    wang_clear_btn.addEventListener("click", () => {
      localStorage.removeItem("wang_pixiv_search_history");
      wang_paint_hist();
    });
  }

  if (wang_search_form && wang_input) {
    wang_search_form.addEventListener("submit", (wang_e) => {
      wang_e.preventDefault();
      const wang_q = wang_input.value.trim();
      if (wang_q) wang_push_search_history(wang_q);
      if (wang_scope_txt && wang_scope_txt.textContent === "用户") {
        window.location.href = "./creators.html" + (wang_q ? "?q=" + encodeURIComponent(wang_q) : "");
      } else {
        window.location.href = "./search.html" + (wang_q ? "?q=" + encodeURIComponent(wang_q) : "");
      }
    });
  }

  const wang_logout_btn = document.getElementById("wang_logout_btn");
  if (wang_logout_btn) {
    wang_logout_btn.addEventListener("click", async () => {
      await wang_api_logout();
      wang_show_toast("已安全退出登录", "success");
      setTimeout(() => window.location.reload(), 450);
    });
  }

  const wang_src_btn = document.getElementById("wang_source_switch_btn");
  if (wang_src_btn) {
    wang_src_btn.addEventListener("click", () => {
      const wang_next = wang_get_source_mode() === "mirror" ? "local" : "mirror";
      wang_set_source_mode(wang_next);
      wang_show_toast(wang_next === "mirror" ? "已切换至 Pixiv 实时镜像源模式" : "已切换回本地 Supabase 画廊模式", "success");
      setTimeout(() => window.location.reload(), 400);
    });
  }
}

function wang_attach_img_fallback(wang_container) {
  if (!wang_container) return;
  wang_container.querySelectorAll("img[data-wang-mirror-img]").forEach((wang_img) => {
    wang_img.addEventListener("error", async function wang_on_err() {
      const wang_step = Number(wang_img.getAttribute("data-wang-fallback-step") || 0);
      const wang_src = wang_img.getAttribute("data-wang-mirror-img") || wang_img.src;
      if (wang_step === 0) {
        wang_img.setAttribute("data-wang-fallback-step", "1");
        wang_img.src = wang_src.includes("i.pixiv.re") ? wang_src.replace("i.pixiv.re", "i.pixiv.nl") : wang_src.replace("i.pixiv.nl", "i.pixiv.re");
      } else if (wang_step === 1) {
        wang_img.setAttribute("data-wang-fallback-step", "2");
        try {
          const wang_res = await wang_api_mirror_image_b64(wang_src);
          if (wang_res && wang_res.wang_data_url) {
            wang_img.src = wang_res.wang_data_url;
          }
        } catch (wang_e) {
          wang_img.src = "./images/artworks/wang_art_01.jpg";
        }
      } else {
        wang_img.removeEventListener("error", wang_on_err);
      }
    });
  });
}

function wang_render_mirror_card(wang_item, wang_opts = {}) {
  const wang_rank_num = wang_opts.wang_rank || wang_item.wang_rank || 0;
  const wang_rank_cls = wang_rank_num === 1 ? "wang_rank_1" : wang_rank_num === 2 ? "wang_rank_2" : wang_rank_num === 3 ? "wang_rank_3" : "";
  const wang_badge_html = wang_rank_num
    ? `<span class="wang_rank_badge ${wang_rank_cls}">${wang_rank_num}</span>`
    : (Number(wang_item.wang_page_count || 1) > 1
      ? `<span class="wang_card_badge_top">${wang_item.wang_page_count}P</span>`
      : `<span class="wang_card_badge_top" style="background:rgba(0,150,250,0.85);">镜像</span>`);
  const wang_avatar = wang_item.wang_author_avatar || "./images/avatars/wang_avatar_02.jpg";
  const wang_detail_href = `./detail.html?pid=${wang_item.wang_pid}`;

  return `
    <article class="wang_artwork_card wang_anim_enter" data-pid="${wang_item.wang_pid}">
      <div class="wang_artwork_thumb_box">
        <a href="${wang_detail_href}" style="display:block;width:100%;height:100%;">
          <img src="${wang_escape_html(wang_item.wang_thumb_url)}" data-wang-mirror-img="${wang_escape_html(wang_item.wang_thumb_url)}" referrerpolicy="no-referrer" alt="${wang_escape_html(wang_item.wang_title)}" class="wang_trans_img" loading="lazy">
          ${wang_badge_html}
        </a>
        <a href="${wang_detail_href}" class="wang_pixiv_bm_btn" title="查看镜像详情 PID:${wang_item.wang_pid}">
          ${wang_icon_svg("wang_pixiv_heart")}
        </a>
      </div>
      <div class="wang_card_body">
        <a href="${wang_detail_href}" class="wang_card_title" title="${wang_escape_html(wang_item.wang_title)}">${wang_escape_html(wang_item.wang_title)}</a>
        <div class="wang_card_meta_row">
          <span class="wang_author_mini">
            <img src="${wang_escape_html(wang_avatar)}" data-wang-mirror-img="${wang_escape_html(wang_avatar)}" referrerpolicy="no-referrer" alt="画师">
            <span>${wang_escape_html(wang_item.wang_author_name || "Pixiv 画师")}</span>
          </span>
          <div class="wang_card_stats">
            <span>PID ${wang_item.wang_pid}</span>
          </div>
        </div>
      </div>
    </article>
  `;
}

/* ==================== 原版 Pixiv 极简作品卡片渲染 ==================== */

function wang_render_artwork_card(wang_art, wang_opts = {}) {
  const wang_liked = wang_is_liked(wang_art.wang_id);
  const wang_author = wang_art.wang_author || {};
  const wang_rank_num = wang_opts.wang_rank || 0;
  const wang_rank_cls = wang_rank_num === 1 ? "wang_rank_1" : wang_rank_num === 2 ? "wang_rank_2" : wang_rank_num === 3 ? "wang_rank_3" : "";
  const wang_badge_html = wang_rank_num
    ? `<span class="wang_rank_badge ${wang_rank_cls}">${wang_rank_num}</span>`
    : (wang_art.wang_category && wang_art.wang_category !== "插画"
      ? `<span class="wang_card_badge_top">${wang_escape_html(wang_art.wang_category)}</span>`
      : "");

  return `
    <article class="wang_artwork_card wang_anim_enter" data-art-id="${wang_art.wang_id}">
      <div class="wang_artwork_thumb_box">
        <a href="./detail.html?id=${wang_art.wang_id}" style="display:block;width:100%;height:100%;">
          <img src="${wang_escape_html(wang_art.wang_thumb_url || wang_art.wang_image_url)}" alt="${wang_escape_html(wang_art.wang_title)}" class="wang_trans_img" loading="lazy">
          ${wang_badge_html}
        </a>
        <button type="button" class="wang_pixiv_bm_btn ${wang_liked ? "wang_pixiv_bm_active" : ""}" data-wang-like-btn="${wang_art.wang_id}" title="点赞 / 收藏">
          ${wang_icon_svg("wang_pixiv_heart")}
        </button>
      </div>
      <div class="wang_card_body">
        <a href="./detail.html?id=${wang_art.wang_id}" class="wang_card_title" title="${wang_escape_html(wang_art.wang_title)}">${wang_escape_html(wang_art.wang_title)}</a>
        <div class="wang_card_meta_row">
          <a href="./creators.html?uid=${wang_author.wang_id || wang_art.wang_user_id}" class="wang_author_mini">
            <img src="${wang_escape_html(wang_author.wang_avatar || "./images/avatars/wang_avatar_02.jpg")}" alt="画师">
            <span>${wang_escape_html(wang_author.wang_nickname || "未知画师")}</span>
          </a>
          <div class="wang_card_stats">
            <span><i class="wang_iconfont wang_icon_heart" style="color:var(--wang-pink);"></i> <b data-wang-like-count="${wang_art.wang_id}">${wang_format_num(wang_art.wang_likes)}</b></span>
          </div>
        </div>
      </div>
    </article>
  `;
}

function wang_bind_card_actions(wang_container) {
  if (!wang_container) return;
  wang_container.querySelectorAll("[data-wang-like-btn]").forEach((wang_btn) => {
    wang_btn.addEventListener("click", async (wang_e) => {
      wang_e.preventDefault();
      wang_e.stopPropagation();
      const wang_id = Number(wang_btn.getAttribute("data-wang-like-btn"));
      const wang_was_liked = wang_is_liked(wang_id);
      const wang_delta = wang_was_liked ? -1 : 1;
      try {
        const wang_res = await wang_api_toggle_like(wang_id, wang_delta);
        wang_save_liked_state(wang_id, !wang_was_liked);
        wang_btn.classList.toggle("wang_pixiv_bm_active", !wang_was_liked);
        wang_btn.classList.add("wang_anim_heart_active");
        setTimeout(() => wang_btn.classList.remove("wang_anim_heart_active"), 450);
        const wang_cnt_el = wang_container.querySelector(`[data-wang-like-count="${wang_id}"]`);
        if (wang_cnt_el && wang_res) {
          wang_cnt_el.textContent = wang_format_num(wang_res.wang_likes);
        }
        wang_show_toast(!wang_was_liked ? "已喜欢该作品！" : "已取消喜欢", "success");
      } catch (wang_err) {
        wang_show_toast("操作失败：" + wang_err.message, "error");
      }
    });
  });
}

function wang_render_pagination(wang_container_id, wang_page, wang_page_size, wang_total, wang_on_page) {
  const wang_el = document.getElementById(wang_container_id);
  if (!wang_el) return;
  const wang_total_pages = Math.max(1, Math.ceil(wang_total / wang_page_size));
  if (wang_total_pages <= 1) {
    wang_el.innerHTML = "";
    return;
  }
  let wang_html = `<button type="button" class="wang_page_btn" ${wang_page <= 1 ? "disabled" : ""} data-wang-pg="${wang_page - 1}">上一页</button>`;
  for (let wang_p = 1; wang_p <= wang_total_pages; wang_p++) {
    wang_html += `<button type="button" class="wang_page_btn ${wang_p === wang_page ? "wang_page_btn_active" : ""}" data-wang-pg="${wang_p}">${wang_p}</button>`;
  }
  wang_html += `<button type="button" class="wang_page_btn" ${wang_page >= wang_total_pages ? "disabled" : ""} data-wang-pg="${wang_page + 1}">下一页</button>`;
  wang_el.innerHTML = wang_html;
  wang_el.querySelectorAll("[data-wang-pg]").forEach((wang_btn) => {
    wang_btn.addEventListener("click", () => {
      const wang_next = Number(wang_btn.getAttribute("data-wang-pg"));
      if (wang_next >= 1 && wang_next <= wang_total_pages) {
        wang_on_page(wang_next);
      }
    });
  });
}

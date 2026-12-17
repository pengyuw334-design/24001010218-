/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-12-03 | 大模型：Gemini 4 Hydrogen */

const wang_supabase_url = "https://njgxinovhpylmbzfdgtd.supabase.co";
const wang_supabase_key = "sb_publishable_MeWxdVoWLfnz70YQMZHgmQ_QD5BizNq";
const wang_supabase_anon_jwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qZ3hpbm92aHB5bG1iemZkZ3RkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MDczNjEsImV4cCI6MjExMDk4MzM2MX0.SBdRsvnzfhQ3qQyo2nkOJzrfvUrAWFjmoAYsFydK8As";

function wang_get_source_mode() {
  const wang_saved = localStorage.getItem("wang_pixiv_source_mode");
  return wang_saved === "local" ? "local" : "mirror";
}

function wang_set_source_mode(wang_mode) {
  localStorage.setItem("wang_pixiv_source_mode", wang_mode === "mirror" ? "mirror" : "local");
}

function wang_get_mirror_host() {
  const wang_h = localStorage.getItem("wang_pixiv_mirror_host");
  return wang_h === "i.pixiv.nl" ? "i.pixiv.nl" : "i.pixiv.re";
}

function wang_set_mirror_host(wang_host) {
  localStorage.setItem("wang_pixiv_mirror_host", wang_host === "i.pixiv.nl" ? "i.pixiv.nl" : "i.pixiv.re");
}

function wang_get_token() {
  return localStorage.getItem("wang_pixiv_token") || "";
}

function wang_normalize_asset_url(wang_url, wang_fallback = "") {
  const wang_raw = String(wang_url || "").trim();
  if (!wang_raw) return wang_fallback;
  const wang_match = wang_raw.match(/^((?:\.?\/)?images\/(artworks|avatars|banners)\/wang_(art|avatar|banner)_)(\d+)\.(png|jpg|jpeg|webp)$/i);
  if (wang_match) {
    const wang_prefix = wang_match[1].startsWith("./") ? wang_match[1] : ("./" + wang_match[1].replace(/^\//, ""));
    const wang_kind = wang_match[2].toLowerCase();
    const wang_max = wang_kind === "banners" ? 4 : 20;
    let wang_num = parseInt(wang_match[4], 10);
    if (!Number.isFinite(wang_num) || wang_num < 1) wang_num = 1;
    if (wang_num > wang_max) wang_num = ((wang_num - 1) % wang_max) + 1;
    return `${wang_prefix}${String(wang_num).padStart(2, "0")}.jpg`;
  }
  return wang_raw;
}

function wang_set_auth(wang_token, wang_user) {
  if (wang_token) {
    localStorage.setItem("wang_pixiv_token", wang_token);
  }
  if (wang_user) {
    const wang_safe_user = Object.assign({}, wang_user, {
      wang_avatar: wang_normalize_asset_url(wang_user.wang_avatar, "./images/avatars/wang_avatar_01.jpg")
    });
    localStorage.setItem("wang_pixiv_user", JSON.stringify(wang_safe_user));
  }
}

function wang_clear_auth() {
  localStorage.removeItem("wang_pixiv_token");
  localStorage.removeItem("wang_pixiv_user");
}

function wang_get_cached_user() {
  try {
    const wang_raw = localStorage.getItem("wang_pixiv_user");
    if (!wang_raw) return null;
    const wang_parsed = JSON.parse(wang_raw);
    if (wang_parsed && typeof wang_parsed === "object") {
      const wang_norm = wang_normalize_asset_url(wang_parsed.wang_avatar, "./images/avatars/wang_avatar_01.jpg");
      if (wang_norm !== wang_parsed.wang_avatar) {
        wang_parsed.wang_avatar = wang_norm;
        localStorage.setItem("wang_pixiv_user", JSON.stringify(wang_parsed));
      }
    }
    return wang_parsed;
  } catch (wang_err) {
    console.error("[wang_supabase] 解析本地用户缓存失败:", wang_err);
    return null;
  }
}

function wang_get_client() {
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    const wang_err = new Error("本地 Supabase SDK 未加载");
    console.error("[wang_supabase] SDK 错误:", wang_err);
    throw wang_err;
  }
  const wang_token = wang_get_token();
  const wang_headers = wang_token ? { "x-wang-token": wang_token } : {};
  return window.supabase.createClient(wang_supabase_url, wang_supabase_key, {
    global: { headers: wang_headers }
  });
}

function wang_log_res(wang_label, wang_res) {
  if (wang_res.error) {
    console.error("[wang_supabase] 接口报错 [" + wang_label + "]:", wang_res.error);
    throw new Error(wang_res.error.message || "请求失败");
  }
  console.log("[wang_supabase] 接口返回 [" + wang_label + "]:", wang_res.data);
  return wang_res.data;
}

/* ==================== 公开数据读取接口 ==================== */

async function wang_api_fetch_artworks(wang_opts = {}) {
  const wang_sb = wang_get_client();
  let wang_query = wang_sb
    .from("wang_pixiv_artworks")
    .select("*, wang_author:wang_pixiv_users!wang_user_id(wang_id, wang_username, wang_nickname, wang_avatar, wang_is_verified)", { count: "exact" })
    .eq("wang_status", "published");

  if (wang_opts.wang_category && wang_opts.wang_category !== "全部") {
    wang_query = wang_query.eq("wang_category", wang_opts.wang_category);
  }
  if (wang_opts.wang_style && wang_opts.wang_style !== "全部") {
    wang_query = wang_query.eq("wang_style", wang_opts.wang_style);
  }
  if (wang_opts.wang_orientation && wang_opts.wang_orientation !== "全部") {
    wang_query = wang_query.eq("wang_orientation", wang_opts.wang_orientation);
  }
  if (wang_opts.wang_user_id) {
    wang_query = wang_query.eq("wang_user_id", Number(wang_opts.wang_user_id));
  }
  if (wang_opts.wang_featured) {
    wang_query = wang_query.eq("wang_is_featured", true);
  }
  if (wang_opts.wang_tag) {
    wang_query = wang_query.contains("wang_tags", [wang_opts.wang_tag]);
  }
  if (wang_opts.wang_keyword) {
    const wang_kw = wang_opts.wang_keyword.trim();
    wang_query = wang_query.or(`wang_title.ilike.%${wang_kw}%,wang_description.ilike.%${wang_kw}%,wang_style.ilike.%${wang_kw}%`);
  }

  const wang_sort = wang_opts.wang_sort || "likes";
  if (wang_sort === "newest") {
    wang_query = wang_query.order("wang_created_at", { ascending: false });
  } else if (wang_sort === "views") {
    wang_query = wang_query.order("wang_views", { ascending: false });
  } else if (wang_sort === "bookmarks") {
    wang_query = wang_query.order("wang_bookmarks", { ascending: false });
  } else {
    wang_query = wang_query.order("wang_likes", { ascending: false });
  }

  if (wang_opts.wang_limit) {
    const wang_page = Number(wang_opts.wang_page || 1);
    const wang_from = (wang_page - 1) * wang_opts.wang_limit;
    const wang_to = wang_from + wang_opts.wang_limit - 1;
    wang_query = wang_query.range(wang_from, wang_to);
  }

  const wang_res = await wang_query;
  const wang_data = wang_log_res("fetch_artworks", wang_res);
  return { wang_items: wang_data || [], wang_total: wang_res.count || 0 };
}

async function wang_api_fetch_artwork_detail(wang_id) {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb
    .from("wang_pixiv_artworks")
    .select("*, wang_author:wang_pixiv_users!wang_user_id(*)")
    .eq("wang_id", Number(wang_id))
    .single();
  return wang_log_res("fetch_artwork_detail", wang_res);
}

async function wang_api_fetch_tags() {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb
    .from("wang_pixiv_tags")
    .select("*")
    .order("wang_heat_score", { ascending: false });
  return wang_log_res("fetch_tags", wang_res);
}

async function wang_api_fetch_creators() {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb
    .from("wang_pixiv_users")
    .select("*")
    .eq("wang_status", "active")
    .order("wang_followers_count", { ascending: false });
  return wang_log_res("fetch_creators", wang_res);
}

async function wang_api_fetch_comments(wang_artwork_id) {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb
    .from("wang_pixiv_comments")
    .select("*, wang_author:wang_pixiv_users!wang_user_id(wang_id, wang_username, wang_nickname, wang_avatar)")
    .eq("wang_artwork_id", Number(wang_artwork_id))
    .eq("wang_status", "visible")
    .order("wang_created_at", { ascending: false });
  return wang_log_res("fetch_comments", wang_res);
}

async function wang_api_fetch_user_collections(wang_user_id) {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb
    .from("wang_pixiv_collections")
    .select("*, wang_artwork:wang_pixiv_artworks!wang_artwork_id(*, wang_author:wang_pixiv_users!wang_user_id(wang_id, wang_nickname, wang_avatar))")
    .eq("wang_user_id", Number(wang_user_id))
    .order("wang_created_at", { ascending: false });
  return wang_log_res("fetch_user_collections", wang_res);
}

async function wang_api_fetch_user_follows(wang_follower_id) {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb
    .from("wang_pixiv_follows")
    .select("*, wang_following:wang_pixiv_users!wang_following_id(*)")
    .eq("wang_follower_id", Number(wang_follower_id))
    .order("wang_created_at", { ascending: false });
  return wang_log_res("fetch_user_follows", wang_res);
}

/* ==================== 互动与创作 RPC 接口 ==================== */

async function wang_api_increment_view(wang_artwork_id) {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb.rpc("wang_rpc_increment_view", {
    p_artwork_id: Number(wang_artwork_id)
  });
  return wang_log_res("increment_view", wang_res);
}

async function wang_api_toggle_like(wang_artwork_id, wang_delta = 1) {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb.rpc("wang_rpc_toggle_like", {
    p_artwork_id: Number(wang_artwork_id),
    p_delta: wang_delta
  });
  return wang_log_res("toggle_like", wang_res);
}

async function wang_api_toggle_bookmark(wang_artwork_id, wang_folder_name = "默认收藏夹", wang_note = "") {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb.rpc("wang_rpc_toggle_bookmark", {
    p_artwork_id: Number(wang_artwork_id),
    p_folder_name: wang_folder_name,
    p_note: wang_note,
    p_token: wang_get_token() || null
  });
  return wang_log_res("toggle_bookmark", wang_res);
}

async function wang_api_toggle_follow(wang_following_id, wang_group_label = "特别关注") {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb.rpc("wang_rpc_toggle_follow", {
    p_following_id: Number(wang_following_id),
    p_group_label: wang_group_label,
    p_token: wang_get_token() || null
  });
  return wang_log_res("toggle_follow", wang_res);
}

async function wang_api_add_comment(wang_artwork_id, wang_content) {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb.rpc("wang_rpc_add_comment", {
    p_artwork_id: Number(wang_artwork_id),
    p_content: wang_content,
    p_token: wang_get_token() || null
  });
  return wang_log_res("add_comment", wang_res);
}

async function wang_api_submit_artwork(wang_payload) {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb.rpc("wang_rpc_submit_artwork", {
    p_title: wang_payload.wang_title,
    p_description: wang_payload.wang_description,
    p_category: wang_payload.wang_category,
    p_style: wang_payload.wang_style,
    p_tags: wang_payload.wang_tags,
    p_image_url: wang_payload.wang_image_url,
    p_width: wang_payload.wang_width || 1280,
    p_height: wang_payload.wang_height || 960,
    p_orientation: wang_payload.wang_orientation || "landscape",
    p_tools: wang_payload.wang_tools || "Clip Studio Paint EX",
    p_token: wang_get_token() || null
  });
  return wang_log_res("submit_artwork", wang_res);
}

/* ==================== 认证与个人设置 RPC ==================== */

async function wang_api_login(wang_account, wang_password) {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb.rpc("wang_rpc_login", {
    p_account: wang_account,
    p_password: wang_password
  });
  const wang_data = wang_log_res("login", wang_res);
  wang_set_auth(wang_data.wang_token, wang_data.wang_user);
  return wang_data;
}

async function wang_api_register(wang_payload) {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb.rpc("wang_rpc_register", {
    p_username: wang_payload.wang_username,
    p_nickname: wang_payload.wang_nickname,
    p_email: wang_payload.wang_email,
    p_password: wang_payload.wang_password,
    p_role: wang_payload.wang_role || "creator",
    p_invite_code: wang_payload.wang_invite_code || ""
  });
  const wang_data = wang_log_res("register", wang_res);
  wang_set_auth(wang_data.wang_token, wang_data.wang_user);
  return wang_data;
}

async function wang_api_logout() {
  try {
    const wang_sb = wang_get_client();
    const wang_res = await wang_sb.rpc("wang_rpc_logout", {
      p_token: wang_get_token() || null
    });
    wang_log_res("logout", wang_res);
  } catch (wang_err) {
    console.error("[wang_supabase] 退出登录接口异常:", wang_err);
  } finally {
    wang_clear_auth();
  }
}

async function wang_api_me() {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb.rpc("wang_rpc_me", {
    p_token: wang_get_token() || null
  });
  const wang_data = wang_log_res("me", wang_res);
  if (wang_data && wang_data.wang_user) {
    localStorage.setItem("wang_pixiv_user", JSON.stringify(wang_data.wang_user));
  }
  return wang_data.wang_user;
}

async function wang_api_update_profile(wang_payload) {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb.rpc("wang_rpc_update_profile", {
    p_nickname: wang_payload.wang_nickname,
    p_bio: wang_payload.wang_bio,
    p_location: wang_payload.wang_location,
    p_avatar: wang_payload.wang_avatar,
    p_token: wang_get_token() || null
  });
  const wang_data = wang_log_res("update_profile", wang_res);
  if (wang_data && wang_data.wang_user) {
    localStorage.setItem("wang_pixiv_user", JSON.stringify(wang_data.wang_user));
  }
  return wang_data.wang_user;
}

/* ==================== 后台管理受保护接口 ==================== */

async function wang_api_admin_dashboard() {
  const wang_sb = wang_get_client();
  const wang_res = await wang_sb.rpc("wang_rpc_admin_dashboard", {
    p_token: wang_get_token() || null
  });
  return wang_log_res("admin_dashboard", wang_res);
}

async function wang_api_admin_list(wang_entity, wang_params = {}) {
  const wang_sb = wang_get_client();
  const wang_tok = wang_get_token() || null;
  let wang_res;
  if (wang_entity === "artworks") {
    wang_res = await wang_sb.rpc("wang_rpc_admin_list_artworks", {
      p_search: wang_params.wang_search || "",
      p_category: wang_params.wang_filter || "",
      p_status: wang_params.wang_status || "",
      p_page: wang_params.wang_page || 1,
      p_page_size: wang_params.wang_page_size || 8,
      p_token: wang_tok
    });
  } else if (wang_entity === "users") {
    wang_res = await wang_sb.rpc("wang_rpc_admin_list_users", {
      p_search: wang_params.wang_search || "",
      p_role: wang_params.wang_filter || "",
      p_page: wang_params.wang_page || 1,
      p_page_size: wang_params.wang_page_size || 8,
      p_token: wang_tok
    });
  } else if (wang_entity === "comments") {
    wang_res = await wang_sb.rpc("wang_rpc_admin_list_comments", {
      p_search: wang_params.wang_search || "",
      p_status: wang_params.wang_filter || "",
      p_page: wang_params.wang_page || 1,
      p_page_size: wang_params.wang_page_size || 8,
      p_token: wang_tok
    });
  } else if (wang_entity === "tags") {
    wang_res = await wang_sb.rpc("wang_rpc_admin_list_tags", {
      p_search: wang_params.wang_search || "",
      p_category: wang_params.wang_filter || "",
      p_page: wang_params.wang_page || 1,
      p_page_size: wang_params.wang_page_size || 8,
      p_token: wang_tok
    });
  }
  return wang_log_res("admin_list_" + wang_entity, wang_res);
}

async function wang_api_admin_save(wang_entity, wang_payload) {
  const wang_sb = wang_get_client();
  const wang_tok = wang_get_token() || null;
  let wang_res;
  if (wang_entity === "artworks") {
    wang_res = await wang_sb.rpc("wang_rpc_admin_save_artwork", {
      p_id: wang_payload.wang_id || 0,
      p_user_id: Number(wang_payload.wang_user_id || 2),
      p_title: wang_payload.wang_title,
      p_description: wang_payload.wang_description,
      p_category: wang_payload.wang_category,
      p_style: wang_payload.wang_style,
      p_tags: wang_payload.wang_tags,
      p_image_url: wang_payload.wang_image_url,
      p_tools: wang_payload.wang_tools,
      p_status: wang_payload.wang_status,
      p_is_featured: Boolean(wang_payload.wang_is_featured),
      p_token: wang_tok
    });
  } else if (wang_entity === "users") {
    wang_res = await wang_sb.rpc("wang_rpc_admin_save_user", {
      p_id: wang_payload.wang_id || 0,
      p_username: wang_payload.wang_username,
      p_nickname: wang_payload.wang_nickname,
      p_email: wang_payload.wang_email,
      p_role: wang_payload.wang_role,
      p_bio: wang_payload.wang_bio,
      p_location: wang_payload.wang_location,
      p_avatar: wang_payload.wang_avatar,
      p_status: wang_payload.wang_status,
      p_is_verified: Boolean(wang_payload.wang_is_verified),
      p_password: wang_payload.wang_password || "",
      p_token: wang_tok
    });
  } else if (wang_entity === "comments") {
    wang_res = await wang_sb.rpc("wang_rpc_admin_save_comment", {
      p_id: wang_payload.wang_id || 0,
      p_artwork_id: Number(wang_payload.wang_artwork_id || 1),
      p_user_id: Number(wang_payload.wang_user_id || 1),
      p_content: wang_payload.wang_content,
      p_status: wang_payload.wang_status,
      p_token: wang_tok
    });
  } else if (wang_entity === "tags") {
    wang_res = await wang_sb.rpc("wang_rpc_admin_save_tag", {
      p_id: wang_payload.wang_id || 0,
      p_name: wang_payload.wang_name,
      p_jp_alias: wang_payload.wang_jp_alias,
      p_category: wang_payload.wang_category,
      p_description: wang_payload.wang_description,
      p_color: wang_payload.wang_color,
      p_cover_url: wang_payload.wang_cover_url,
      p_is_trending: Boolean(wang_payload.wang_is_trending),
      p_token: wang_tok
    });
  }
  return wang_log_res("admin_save_" + wang_entity, wang_res);
}

async function wang_api_admin_delete(wang_entity, wang_id) {
  const wang_sb = wang_get_client();
  const wang_tok = wang_get_token() || null;
  const wang_rpc_map = {
    artworks: "wang_rpc_admin_delete_artwork",
    users: "wang_rpc_admin_delete_user",
    comments: "wang_rpc_admin_delete_comment",
    tags: "wang_rpc_admin_delete_tag"
  };
  const wang_res = await wang_sb.rpc(wang_rpc_map[wang_entity], {
    p_id: Number(wang_id),
    p_token: wang_tok
  });
  return wang_log_res("admin_delete_" + wang_entity, wang_res);
}


/* ==================== Pixiv 实时镜像源接口 (Supabase Edge + i.pixiv.re) ==================== */

async function wang_api_mirror_call(wang_payload) {
  const wang_fn_url = `${wang_supabase_url}/functions/v1/wang-pixiv-mirror`;
  const wang_body = {
    ...wang_payload,
    mirror: wang_payload.mirror || wang_get_mirror_host()
  };
  const wang_cacheable = wang_body.action !== "image_b64";
  const wang_cache_key = wang_cacheable ? ("wang_mcache_" + JSON.stringify(wang_body)) : "";
  if (wang_cacheable) {
    try {
      const wang_hit = sessionStorage.getItem(wang_cache_key);
      if (wang_hit) {
        const wang_parsed = JSON.parse(wang_hit);
        if (Date.now() - wang_parsed.ts < 120000) {
          console.log("[wang_supabase] 镜像缓存命中 [" + wang_body.action + "]:", wang_parsed.data);
          return wang_parsed.data;
        }
      }
    } catch (_) {}
  }
  try {
    const wang_resp = await fetch(wang_fn_url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${wang_supabase_anon_jwt}`,
        "apikey": wang_supabase_anon_jwt
      },
      body: JSON.stringify(wang_body)
    });
    const wang_data = await wang_resp.json();
    if (!wang_resp.ok || !wang_data.wang_ok) {
      const wang_err_msg = wang_data.wang_error || wang_data.message || `HTTP ${wang_resp.status}`;
      console.error("[wang_supabase] 镜像源接口错误 [" + wang_body.action + "]:", wang_err_msg, wang_data);
      throw new Error(wang_err_msg);
    }
    console.log("[wang_supabase] 镜像源接口返回 [" + wang_body.action + "]:", wang_data);
    if (wang_cacheable) {
      try {
        sessionStorage.setItem(wang_cache_key, JSON.stringify({ ts: Date.now(), data: wang_data }));
      } catch (_) {}
    }
    return wang_data;
  } catch (wang_err) {
    console.error("[wang_supabase] 镜像源请求异常:", wang_err);
    throw wang_err;
  }
}

async function wang_api_mirror_ranking(wang_mode = "daily", wang_page = 1) {
  return await wang_api_mirror_call({ action: "ranking", mode: wang_mode, page: wang_page });
}

async function wang_api_mirror_search(wang_q = "原创", wang_page = 1) {
  return await wang_api_mirror_call({ action: "search", q: wang_q, page: wang_page });
}

async function wang_api_mirror_illust(wang_pid) {
  return await wang_api_mirror_call({ action: "illust", id: Number(wang_pid) });
}

async function wang_api_mirror_user(wang_uid) {
  return await wang_api_mirror_call({ action: "user", uid: Number(wang_uid) });
}

async function wang_api_mirror_image_b64(wang_url) {
  return await wang_api_mirror_call({ action: "image_b64", url: wang_url });
}

/* ==================== DeepSeek LLM 智能 AI 搜图接口 ==================== */

async function wang_api_ai_search(wang_payload = {}) {
  const wang_fn_url = `${wang_supabase_url}/functions/v1/wang-ai-search`;
  const wang_query = String(wang_payload.query || "").trim();
  const wang_vis = wang_payload.visual_features || null;
  const wang_custom_key = String(wang_payload.custom_key || "").trim();
  const wang_cache_key = !wang_custom_key
    ? ("wang_aiche_" + JSON.stringify({ q: wang_query, v: wang_vis }))
    : "";

  if (wang_cache_key) {
    try {
      const wang_hit = sessionStorage.getItem(wang_cache_key);
      if (wang_hit) {
        const wang_parsed = JSON.parse(wang_hit);
        if (Date.now() - wang_parsed.ts < 180000) {
          console.log("[wang_supabase] AI 搜图缓存命中:", wang_parsed.data);
          return wang_parsed.data;
        }
      }
    } catch (_) {}
  }

  const wang_req_opts = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${wang_supabase_anon_jwt}`,
      "apikey": wang_supabase_anon_jwt
    },
    body: JSON.stringify({
      query: wang_query,
      visual_features: wang_vis,
      custom_key: wang_custom_key
    })
  };

  try {
    let wang_resp;
    try {
      wang_resp = await fetch(wang_fn_url, wang_req_opts);
    } catch (wang_net_err) {
      wang_resp = await fetch(wang_fn_url, wang_req_opts);
    }
    const wang_data = await wang_resp.json();
    if (!wang_resp.ok || !wang_data.wang_ok) {
      const wang_msg = wang_data.wang_error || wang_data.message || `HTTP ${wang_resp.status}`;
      console.error("[wang_supabase] AI 搜图接口错误:", wang_msg, wang_data);
      throw new Error(wang_msg);
    }
    console.log("[wang_supabase] DeepSeek AI 搜图返回:", wang_data);
    if (wang_cache_key) {
      try {
        sessionStorage.setItem(wang_cache_key, JSON.stringify({ ts: Date.now(), data: wang_data }));
      } catch (_) {}
    }
    return wang_data;
  } catch (wang_err) {
    console.error("[wang_supabase] AI 搜图请求异常:", wang_err);
    throw wang_err;
  }
}

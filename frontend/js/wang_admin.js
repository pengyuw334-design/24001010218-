/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-11-30 | 大模型：Gemini 4 Hydrogen */

let wang_admin_panel = "dashboard";
let wang_crud_entity = "artworks";
let wang_crud_page = 1;
let wang_crud_items = [];
let wang_chart_instances = [];

const wang_entity_meta = {
  artworks: {
    wang_title: "作品管理（wang_pixiv_artworks）",
    wang_filters: [["", "全部分类"], ["插画", "插画"], ["漫画", "漫画"], ["动图", "动图"], ["小说封面", "小说封面"], ["概念设定", "概念设定"]],
    wang_cols: ["ID", "封面", "作品标题", "分类 / 风格", "作者", "互动数据", "状态", "操作"]
  },
  users: {
    wang_title: "画师与用户管理（wang_pixiv_users）",
    wang_filters: [["", "全部角色"], ["admin", "管理员"], ["creator", "画师"], ["member", "普通成员"]],
    wang_cols: ["ID", "头像", "用户名 / 昵称", "邮箱", "角色", "粉丝 / 作品", "状态", "操作"]
  },
  comments: {
    wang_title: "作品评论管理（wang_pixiv_comments）",
    wang_filters: [["", "全部状态"], ["visible", "正常显示"], ["hidden", "已隐藏"]],
    wang_cols: ["ID", "所属作品", "评论用户", "评论内容", "时间", "状态", "操作"]
  },
  tags: {
    wang_title: "热门标签管理（wang_pixiv_tags）",
    wang_filters: [["", "全部类别"], ["题材", "题材"], ["画风", "画风"], ["场景", "场景"], ["同人", "同人"]],
    wang_cols: ["ID", "色标", "标签名 / 日文别名", "类别", "作品数 / 热度", "热门精选", "操作"]
  }
};

function wang_show_guard(wang_msg) {
  document.getElementById("wang_admin_workspace").style.display = "none";
  const wang_guard = document.getElementById("wang_admin_guard");
  wang_guard.style.display = "flex";
  if (wang_msg) {
    document.getElementById("wang_guard_reason").textContent = wang_msg;
  }
}

async function wang_load_dashboard() {
  try {
    const wang_data = await wang_api_admin_dashboard();
    document.getElementById("wang_admin_guard").style.display = "none";
    document.getElementById("wang_admin_workspace").style.display = "flex";

    const wang_user = wang_get_cached_user();
    if (wang_user) {
      document.getElementById("wang_admin_who").textContent = `当前管理员：${wang_user.wang_nickname}`;
    }

    const wang_t = wang_data.wang_totals || {};
    document.getElementById("wang_kpi_grid").innerHTML = `
      <div class="wang_kpi_card">
        <div style="font-size:12px;color:var(--wang-text-muted);font-weight:700;">入库插画作品总数</div>
        <div class="wang_kpi_value">${wang_t.artworks || 0}</div>
        <div style="font-size:12px;color:var(--wang-primary);">全站总浏览 ${wang_format_num(wang_t.total_views)}</div>
      </div>
      <div class="wang_kpi_card">
        <div style="font-size:12px;color:var(--wang-text-muted);font-weight:700;">注册画师与用户</div>
        <div class="wang_kpi_value">${wang_t.users || 0}</div>
        <div style="font-size:12px;color:var(--wang-green);">累计收藏记录 ${wang_t.collections || 0} 条</div>
      </div>
      <div class="wang_kpi_card">
        <div style="font-size:12px;color:var(--wang-text-muted);font-weight:700;">社区总点赞数</div>
        <div class="wang_kpi_value">${wang_format_num(wang_t.total_likes)}</div>
        <div style="font-size:12px;color:var(--wang-pink);">活跃评论 ${wang_t.comments || 0} 条</div>
      </div>
      <div class="wang_kpi_card">
        <div style="font-size:12px;color:var(--wang-text-muted);font-weight:700;">热门专题标签</div>
        <div class="wang_kpi_value">${wang_t.tags || 0}</div>
        <div style="font-size:12px;color:var(--wang-gold);">RLS + Token 已开启鉴权</div>
      </div>
    `;

    wang_render_charts(wang_data);
  } catch (wang_err) {
    console.error("[wang_admin] 未授权拦截生效:", wang_err);
    wang_show_guard("服务端拒绝访问：" + wang_err.message);
  }
}

function wang_render_charts(wang_data) {
  if (!window.echarts) return;
  wang_chart_instances.forEach((wang_c) => wang_c.dispose());
  wang_chart_instances = [];

  const wang_c1 = window.echarts.init(document.getElementById("wang_chart_categories"));
  wang_c1.setOption({
    tooltip: { trigger: "item" },
    legend: { bottom: 0 },
    color: ["#0096fa", "#ff4b7d", "#9b5de5", "#f59e0b", "#10b981"],
    series: [{
      name: "作品数量",
      type: "pie",
      radius: ["45%", "72%"],
      data: wang_data.wang_categories || []
    }]
  });

  const wang_tags = wang_data.wang_top_tags || [];
  const wang_c2 = window.echarts.init(document.getElementById("wang_chart_tags"));
  wang_c2.setOption({
    tooltip: { trigger: "axis" },
    grid: { left: 50, right: 20, top: 20, bottom: 35 },
    xAxis: { type: "category", data: wang_tags.map((wang_x) => wang_x.name), axisLabel: { interval: 0, rotate: 20 } },
    yAxis: { type: "value" },
    series: [{
      name: "标签热度",
      type: "bar",
      barWidth: 26,
      itemStyle: { color: "#0096fa", borderRadius: [6, 6, 0, 0] },
      data: wang_tags.map((wang_x) => wang_x.score)
    }]
  });

  const wang_arts = wang_data.wang_top_artworks || [];
  const wang_c3 = window.echarts.init(document.getElementById("wang_chart_artworks"));
  wang_c3.setOption({
    tooltip: { trigger: "axis" },
    legend: { data: ["浏览量", "点赞数"] },
    grid: { left: 60, right: 60, top: 38, bottom: 35 },
    xAxis: { type: "category", data: wang_arts.map((wang_a) => (wang_a.wang_title || "").slice(0, 8)) },
    yAxis: [
      { type: "value", name: "浏览量" },
      { type: "value", name: "点赞数" }
    ],
    series: [
      { name: "浏览量", type: "bar", barWidth: 28, itemStyle: { color: "#38bdf8", borderRadius: [6, 6, 0, 0] }, data: wang_arts.map((wang_a) => wang_a.wang_views) },
      { name: "点赞数", type: "line", yAxisIndex: 1, smooth: true, itemStyle: { color: "#ff4b7d" }, data: wang_arts.map((wang_a) => wang_a.wang_likes) }
    ]
  });

  wang_chart_instances.push(wang_c1, wang_c2, wang_c3);
}

async function wang_load_crud_table() {
  const wang_meta = wang_entity_meta[wang_crud_entity];
  document.getElementById("wang_crud_title").textContent = wang_meta.wang_title;
  document.getElementById("wang_crud_thead").innerHTML = `<tr>${wang_meta.wang_cols.map((wang_c) => `<th>${wang_c}</th>`).join("")}</tr>`;

  const wang_search = document.getElementById("wang_crud_search").value.trim();
  const wang_filter = document.getElementById("wang_crud_filter").value;

  try {
    const wang_res = await wang_api_admin_list(wang_crud_entity, {
      wang_search,
      wang_filter,
      wang_page: wang_crud_page,
      wang_page_size: 7
    });
    wang_crud_items = wang_res.items || [];
    document.getElementById("wang_crud_total_badge").textContent = `共 ${wang_res.total || 0} 条记录`;
    wang_paint_crud_rows();
    wang_render_pagination("wang_crud_pagination", wang_crud_page, 7, wang_res.total || 0, (wang_next) => {
      wang_crud_page = wang_next;
      wang_load_crud_table();
    });
  } catch (wang_err) {
    wang_show_toast(wang_err.message, "error");
    if (String(wang_err.message).includes("UNAUTHORIZED")) {
      wang_show_guard(wang_err.message);
    }
  }
}

function wang_paint_crud_rows() {
  const wang_tbody = document.getElementById("wang_crud_tbody");
  if (!wang_crud_items.length) {
    wang_tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:30px;color:var(--wang-text-muted);">暂无匹配数据</td></tr>`;
    return;
  }

  wang_tbody.innerHTML = wang_crud_items.map((wang_row) => {
    let wang_cells = "";
    if (wang_crud_entity === "artworks") {
      wang_cells = `
        <td>#${wang_row.wang_id}</td>
        <td><img src="${wang_escape_html(wang_row.wang_thumb_url)}" style="width:52px;height:40px;object-fit:cover;border-radius:6px;"></td>
        <td><strong>${wang_escape_html(wang_row.wang_title)}</strong></td>
        <td>${wang_escape_html(wang_row.wang_category)} · ${wang_escape_html(wang_row.wang_style)}</td>
        <td>${wang_escape_html(wang_row.wang_author_nickname || "-")}</td>
        <td>赞 ${wang_row.wang_likes} / 藏 ${wang_row.wang_bookmarks}</td>
        <td><span class="wang_status_badge ${wang_row.wang_status !== "published" ? "wang_status_warn" : ""}">${wang_escape_html(wang_row.wang_status)}</span></td>
      `;
    } else if (wang_crud_entity === "users") {
      wang_cells = `
        <td>#${wang_row.wang_id}</td>
        <td><img src="${wang_escape_html(wang_row.wang_avatar)}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;"></td>
        <td><strong>${wang_escape_html(wang_row.wang_nickname)}</strong><div style="font-size:11px;color:var(--wang-text-muted);">@${wang_escape_html(wang_row.wang_username)}</div></td>
        <td>${wang_escape_html(wang_row.wang_email)}</td>
        <td><span class="wang_role_badge ${wang_row.wang_role === "admin" ? "wang_role_badge_admin" : ""}">${wang_escape_html(wang_row.wang_role)}</span></td>
        <td>粉 ${wang_row.wang_followers_count} / 作 ${wang_row.wang_works_count || 0}</td>
        <td><span class="wang_status_badge ${wang_row.wang_status !== "active" ? "wang_status_danger" : ""}">${wang_escape_html(wang_row.wang_status)}</span></td>
      `;
    } else if (wang_crud_entity === "comments") {
      wang_cells = `
        <td>#${wang_row.wang_id}</td>
        <td>${wang_escape_html(wang_row.wang_artwork_title || ("作品#" + wang_row.wang_artwork_id))}</td>
        <td>${wang_escape_html(wang_row.wang_author_nickname || "-")}</td>
        <td style="max-width:280px;">${wang_escape_html(wang_row.wang_content)}</td>
        <td>${wang_format_date(wang_row.wang_created_at)}</td>
        <td><span class="wang_status_badge ${wang_row.wang_status !== "visible" ? "wang_status_warn" : ""}">${wang_escape_html(wang_row.wang_status)}</span></td>
      `;
    } else if (wang_crud_entity === "tags") {
      wang_cells = `
        <td>#${wang_row.wang_id}</td>
        <td><span style="display:inline-block;width:24px;height:24px;border-radius:6px;background:${wang_escape_html(wang_row.wang_color)};"></span></td>
        <td><strong>#${wang_escape_html(wang_row.wang_name)}</strong><div style="font-size:11px;color:var(--wang-text-muted);">${wang_escape_html(wang_row.wang_jp_alias)}</div></td>
        <td>${wang_escape_html(wang_row.wang_category)}</td>
        <td>作品 ${wang_row.wang_work_count} / 热度 ${wang_row.wang_heat_score}</td>
        <td><span class="wang_status_badge ${!wang_row.wang_is_trending ? "wang_status_warn" : ""}">${wang_row.wang_is_trending ? "精选推荐" : "普通"}</span></td>
      `;
    }

    return `<tr>${wang_cells}
      <td>
        <div style="display:flex;gap:6px;">
          <button type="button" class="wang_btn wang_btn_ghost wang_btn_sm" data-wang-act="detail" data-wang-id="${wang_row.wang_id}">详情</button>
          <button type="button" class="wang_btn wang_btn_outline wang_btn_sm" data-wang-act="edit" data-wang-id="${wang_row.wang_id}">编辑</button>
          <button type="button" class="wang_btn wang_btn_danger wang_btn_sm" data-wang-act="delete" data-wang-id="${wang_row.wang_id}">删除</button>
        </div>
      </td>
    </tr>`;
  }).join("");

  wang_tbody.querySelectorAll("[data-wang-act]").forEach((wang_btn) => {
    wang_btn.addEventListener("click", async () => {
      const wang_act = wang_btn.getAttribute("data-wang-act");
      const wang_id = Number(wang_btn.getAttribute("data-wang-id"));
      const wang_row = wang_crud_items.find((wang_x) => Number(wang_x.wang_id) === wang_id);
      if (wang_act === "detail") wang_open_detail_modal(wang_row);
      else if (wang_act === "edit") wang_open_form_modal(wang_row);
      else if (wang_act === "delete") {
        if (!confirm(`确认删除 #${wang_id} 这条记录吗？`)) return;
        try {
          await wang_api_admin_delete(wang_crud_entity, wang_id);
          wang_show_toast("删除成功", "success");
          wang_load_crud_table();
        } catch (wang_err) {
          wang_show_toast("删除失败：" + wang_err.message, "error");
        }
      }
    });
  });
}

function wang_open_detail_modal(wang_row) {
  const wang_modal = document.getElementById("wang_crud_modal");
  document.getElementById("wang_modal_title").textContent = `记录详情 (#${wang_row.wang_id})`;
  document.getElementById("wang_modal_body").innerHTML = `
    <pre style="background:#0f172a;color:#e2e8f0;padding:16px;border-radius:12px;overflow:auto;font-size:12px;max-height:420px;">${wang_escape_html(JSON.stringify(wang_row, null, 2))}</pre>
  `;
  wang_modal.classList.add("wang_modal_open");
}

function wang_open_form_modal(wang_row = null) {
  const wang_is_edit = Boolean(wang_row);
  const wang_modal = document.getElementById("wang_crud_modal");
  document.getElementById("wang_modal_title").textContent = wang_is_edit ? `编辑记录 #${wang_row.wang_id}` : "新增记录";
  const wang_body = document.getElementById("wang_modal_body");

  if (wang_crud_entity === "artworks") {
    wang_body.innerHTML = `
      <form id="wang_modal_form">
        <div class="wang_form_group"><label class="wang_form_label">作品标题</label>
          <input id="wang_f_title" class="wang_form_control" value="${wang_escape_html(wang_row ? wang_row.wang_title : "")}" required></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="wang_form_group"><label class="wang_form_label">分类</label>
            <select id="wang_f_cat" class="wang_form_control">
              ${["插画", "漫画", "动图", "小说封面", "概念设定"].map((wang_c) => `<option ${wang_row && wang_row.wang_category === wang_c ? "selected" : ""}>${wang_c}</option>`).join("")}
            </select></div>
          <div class="wang_form_group"><label class="wang_form_label">风格</label>
            <input id="wang_f_style" class="wang_form_control" value="${wang_escape_html(wang_row ? wang_row.wang_style : "日系厚涂")}"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="wang_form_group"><label class="wang_form_label">状态</label>
            <select id="wang_f_status" class="wang_form_control">
              ${["published", "pending", "hidden"].map((wang_s) => `<option ${wang_row && wang_row.wang_status === wang_s ? "selected" : ""}>${wang_s}</option>`).join("")}
            </select></div>
          <div class="wang_form_group"><label class="wang_form_label">作者ID</label>
            <input type="number" id="wang_f_uid" class="wang_form_control" value="${wang_row ? wang_row.wang_user_id : 2}"></div>
        </div>
        <div class="wang_form_group"><label class="wang_form_label">本地图片路径</label>
          <input id="wang_f_img" class="wang_form_control" value="${wang_escape_html(wang_row ? wang_row.wang_image_url : "./images/artworks/wang_art_01.jpg")}"></div>
        <div class="wang_form_group"><label class="wang_form_label">标签（逗号分隔）</label>
          <input id="wang_f_tags" class="wang_form_control" value="${wang_escape_html(wang_row && wang_row.wang_tags ? wang_row.wang_tags.join(",") : "原创,风景")}"></div>
        <div class="wang_form_group"><label class="wang_form_label">作品描述</label>
          <textarea id="wang_f_desc" class="wang_form_control" rows="3">${wang_escape_html(wang_row ? wang_row.wang_description : "")}</textarea></div>
        <button type="submit" class="wang_btn wang_btn_primary" style="width:100%;">保存提交</button>
      </form>
    `;
    document.getElementById("wang_modal_form").addEventListener("submit", async (wang_e) => {
      wang_e.preventDefault();
      try {
        await wang_api_admin_save("artworks", {
          wang_id: wang_row ? wang_row.wang_id : 0,
          wang_user_id: document.getElementById("wang_f_uid").value,
          wang_title: document.getElementById("wang_f_title").value,
          wang_category: document.getElementById("wang_f_cat").value,
          wang_style: document.getElementById("wang_f_style").value,
          wang_status: document.getElementById("wang_f_status").value,
          wang_image_url: document.getElementById("wang_f_img").value,
          wang_tags: document.getElementById("wang_f_tags").value.split(/[,，]/).map((wang_x) => wang_x.trim()).filter(Boolean),
          wang_description: document.getElementById("wang_f_desc").value,
          wang_tools: "Clip Studio Paint EX",
          wang_is_featured: wang_row ? wang_row.wang_is_featured : false
        });
        wang_modal.classList.remove("wang_modal_open");
        wang_show_toast("保存成功", "success");
        wang_load_crud_table();
      } catch (wang_err) { wang_show_toast(wang_err.message, "error"); }
    });
  } else if (wang_crud_entity === "users") {
    wang_body.innerHTML = `
      <form id="wang_modal_form">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="wang_form_group"><label class="wang_form_label">用户名</label>
            <input id="wang_f_uname" class="wang_form_control" value="${wang_escape_html(wang_row ? wang_row.wang_username : "")}" ${wang_is_edit ? "readonly" : "required"}></div>
          <div class="wang_form_group"><label class="wang_form_label">昵称</label>
            <input id="wang_f_unick" class="wang_form_control" value="${wang_escape_html(wang_row ? wang_row.wang_nickname : "")}" required></div>
        </div>
        <div class="wang_form_group"><label class="wang_form_label">邮箱</label>
          <input id="wang_f_uemail" class="wang_form_control" value="${wang_escape_html(wang_row ? wang_row.wang_email : "")}" required></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="wang_form_group"><label class="wang_form_label">角色</label>
            <select id="wang_f_urole" class="wang_form_control">
              ${["creator", "member", "admin"].map((wang_r) => `<option ${wang_row && wang_row.wang_role === wang_r ? "selected" : ""}>${wang_r}</option>`).join("")}
            </select></div>
          <div class="wang_form_group"><label class="wang_form_label">状态</label>
            <select id="wang_f_ustatus" class="wang_form_control">
              ${["active", "muted", "banned"].map((wang_s) => `<option ${wang_row && wang_row.wang_status === wang_s ? "selected" : ""}>${wang_s}</option>`).join("")}
            </select></div>
        </div>
        <div class="wang_form_group"><label class="wang_form_label">重置/初始密码（留空则不修改）</label>
          <input type="password" id="wang_f_upwd" class="wang_form_control" placeholder="${wang_is_edit ? "留空保持原密码" : "默认 Wang123456!"}"></div>
        <div class="wang_form_group"><label class="wang_form_label">个人简介</label>
          <textarea id="wang_f_ubio" class="wang_form_control" rows="2">${wang_escape_html(wang_row ? wang_row.wang_bio : "")}</textarea></div>
        <button type="submit" class="wang_btn wang_btn_primary" style="width:100%;">保存用户</button>
      </form>
    `;
    document.getElementById("wang_modal_form").addEventListener("submit", async (wang_e) => {
      wang_e.preventDefault();
      try {
        await wang_api_admin_save("users", {
          wang_id: wang_row ? wang_row.wang_id : 0,
          wang_username: document.getElementById("wang_f_uname").value,
          wang_nickname: document.getElementById("wang_f_unick").value,
          wang_email: document.getElementById("wang_f_uemail").value,
          wang_role: document.getElementById("wang_f_urole").value,
          wang_status: document.getElementById("wang_f_ustatus").value,
          wang_password: document.getElementById("wang_f_upwd").value,
          wang_bio: document.getElementById("wang_f_ubio").value,
          wang_location: wang_row ? wang_row.wang_location : "大连",
          wang_avatar: wang_row ? wang_row.wang_avatar : "./images/avatars/wang_avatar_03.jpg",
          wang_is_verified: wang_row ? wang_row.wang_is_verified : false
        });
        wang_modal.classList.remove("wang_modal_open");
        wang_show_toast("保存用户成功", "success");
        wang_load_crud_table();
      } catch (wang_err) { wang_show_toast(wang_err.message, "error"); }
    });
  } else if (wang_crud_entity === "comments") {
    wang_body.innerHTML = `
      <form id="wang_modal_form">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="wang_form_group"><label class="wang_form_label">作品 ID</label>
            <input type="number" id="wang_f_caid" class="wang_form_control" value="${wang_row ? wang_row.wang_artwork_id : 1}" ${wang_is_edit ? "readonly" : ""}></div>
          <div class="wang_form_group"><label class="wang_form_label">状态</label>
            <select id="wang_f_cstatus" class="wang_form_control">
              ${["visible", "hidden"].map((wang_s) => `<option ${wang_row && wang_row.wang_status === wang_s ? "selected" : ""}>${wang_s}</option>`).join("")}
            </select></div>
        </div>
        <div class="wang_form_group"><label class="wang_form_label">评论内容</label>
          <textarea id="wang_f_ccontent" class="wang_form_control" rows="3" required>${wang_escape_html(wang_row ? wang_row.wang_content : "")}</textarea></div>
        <button type="submit" class="wang_btn wang_btn_primary" style="width:100%;">保存评论</button>
      </form>
    `;
    document.getElementById("wang_modal_form").addEventListener("submit", async (wang_e) => {
      wang_e.preventDefault();
      try {
        await wang_api_admin_save("comments", {
          wang_id: wang_row ? wang_row.wang_id : 0,
          wang_artwork_id: document.getElementById("wang_f_caid").value,
          wang_user_id: wang_row ? wang_row.wang_user_id : 1,
          wang_content: document.getElementById("wang_f_ccontent").value,
          wang_status: document.getElementById("wang_f_cstatus").value
        });
        wang_modal.classList.remove("wang_modal_open");
        wang_show_toast("保存评论成功", "success");
        wang_load_crud_table();
      } catch (wang_err) { wang_show_toast(wang_err.message, "error"); }
    });
  } else if (wang_crud_entity === "tags") {
    wang_body.innerHTML = `
      <form id="wang_modal_form">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="wang_form_group"><label class="wang_form_label">标签名称</label>
            <input id="wang_f_tname" class="wang_form_control" value="${wang_escape_html(wang_row ? wang_row.wang_name : "")}" required></div>
          <div class="wang_form_group"><label class="wang_form_label">日文别名</label>
            <input id="wang_f_tjp" class="wang_form_control" value="${wang_escape_html(wang_row ? wang_row.wang_jp_alias : "")}"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="wang_form_group"><label class="wang_form_label">类别</label>
            <select id="wang_f_tcat" class="wang_form_control">
              ${["题材", "画风", "场景", "同人"].map((wang_c) => `<option ${wang_row && wang_row.wang_category === wang_c ? "selected" : ""}>${wang_c}</option>`).join("")}
            </select></div>
          <div class="wang_form_group"><label class="wang_form_label">徽章颜色</label>
            <input type="color" id="wang_f_tcol" class="wang_form_control" style="height:40px;" value="${wang_escape_html(wang_row ? wang_row.wang_color : "#0096fa")}"></div>
        </div>
        <div class="wang_form_group"><label class="wang_form_label">标签说明</label>
          <textarea id="wang_f_tdesc" class="wang_form_control" rows="2">${wang_escape_html(wang_row ? wang_row.wang_description : "")}</textarea></div>
        <button type="submit" class="wang_btn wang_btn_primary" style="width:100%;">保存标签</button>
      </form>
    `;
    document.getElementById("wang_modal_form").addEventListener("submit", async (wang_e) => {
      wang_e.preventDefault();
      try {
        await wang_api_admin_save("tags", {
          wang_id: wang_row ? wang_row.wang_id : 0,
          wang_name: document.getElementById("wang_f_tname").value,
          wang_jp_alias: document.getElementById("wang_f_tjp").value,
          wang_category: document.getElementById("wang_f_tcat").value,
          wang_color: document.getElementById("wang_f_tcol").value,
          wang_description: document.getElementById("wang_f_tdesc").value,
          wang_cover_url: wang_row ? wang_row.wang_cover_url : "./images/artworks/wang_art_01.jpg",
          wang_is_trending: true
        });
        wang_modal.classList.remove("wang_modal_open");
        wang_show_toast("保存标签成功", "success");
        wang_load_crud_table();
      } catch (wang_err) { wang_show_toast(wang_err.message, "error"); }
    });
  }

  wang_modal.classList.add("wang_modal_open");
}

function wang_switch_admin_panel(wang_panel_key) {
  wang_admin_panel = wang_panel_key;
  document.querySelectorAll("[data-wang-panel]").forEach((wang_b) => {
    wang_b.classList.toggle("wang_admin_nav_active", wang_b.getAttribute("data-wang-panel") === wang_panel_key);
  });

  if (wang_panel_key === "dashboard") {
    document.getElementById("wang_panel_dashboard").style.display = "block";
    document.getElementById("wang_panel_crud").style.display = "none";
    wang_load_dashboard();
  } else {
    wang_crud_entity = wang_panel_key;
    wang_crud_page = 1;
    document.getElementById("wang_panel_dashboard").style.display = "none";
    document.getElementById("wang_panel_crud").style.display = "block";
    const wang_meta = wang_entity_meta[wang_crud_entity];
    document.getElementById("wang_crud_search").value = "";
    document.getElementById("wang_crud_filter").innerHTML = wang_meta.wang_filters
      .map(([wang_val, wang_lbl]) => `<option value="${wang_val}">${wang_lbl}</option>`)
      .join("");
    wang_load_crud_table();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  /* 进入后台即刻向受保护接口请求验证，未登录或非管理员将被服务端与前端双重拦截 */
  wang_load_dashboard();

  document.querySelectorAll("[data-wang-panel]").forEach((wang_btn) => {
    wang_btn.addEventListener("click", () => wang_switch_admin_panel(wang_btn.getAttribute("data-wang-panel")));
  });

  document.getElementById("wang_refresh_dash_btn").addEventListener("click", wang_load_dashboard);
  document.getElementById("wang_crud_search_btn").addEventListener("click", () => { wang_crud_page = 1; wang_load_crud_table(); });
  document.getElementById("wang_crud_filter").addEventListener("change", () => { wang_crud_page = 1; wang_load_crud_table(); });
  document.getElementById("wang_crud_reset_btn").addEventListener("click", () => {
    document.getElementById("wang_crud_search").value = "";
    document.getElementById("wang_crud_filter").value = "";
    wang_crud_page = 1;
    wang_load_crud_table();
  });
  document.getElementById("wang_crud_add_btn").addEventListener("click", () => wang_open_form_modal(null));
  document.getElementById("wang_modal_close_btn").addEventListener("click", () => {
    document.getElementById("wang_crud_modal").classList.remove("wang_modal_open");
  });
  document.getElementById("wang_admin_logout_btn").addEventListener("click", async () => {
    await wang_api_logout();
    window.location.href = "./admin_login.html";
  });
});

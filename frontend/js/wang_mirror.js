/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-12-03 | 大模型：Gemini 4 Hydrogen */

let wang_mirror_mode = "daily";
let wang_mirror_page = 1;
let wang_mirror_query = "オリジナル";

async function wang_load_mirror_feed() {
  const wang_grid = document.getElementById("wang_mirror_grid");
  const wang_badge = document.getElementById("wang_mirror_status_badge");
  const wang_page_num = document.getElementById("wang_mirror_page_num");
  if (!wang_grid) return;

  if (wang_page_num) wang_page_num.textContent = String(wang_mirror_page);
  wang_grid.innerHTML = `<div class="wang_skeleton" style="height:210px;"></div>`.repeat(6);
  if (wang_badge) wang_badge.textContent = "正在通过镜像网关拉取 Pixiv 数据...";

  try {
    let wang_res;
    if (wang_mirror_mode === "search") {
      wang_res = await wang_api_mirror_search(wang_mirror_query, wang_mirror_page);
    } else {
      wang_res = await wang_api_mirror_ranking(wang_mirror_mode, wang_mirror_page);
    }

    const wang_items = wang_res.wang_items || [];
    if (wang_badge) {
      wang_badge.textContent = `节点 ${wang_res.wang_mirror} · 已加载 ${wang_items.length} 件全年龄作品`;
    }
    if (!wang_items.length) {
      wang_grid.innerHTML = `<div style="grid-column:span 6;text-align:center;padding:48px;background:var(--wang-surface2);border-radius:8px;">暂无匹配的镜像作品</div>`;
      return;
    }

    wang_grid.innerHTML = wang_items.slice(0, 30).map((wang_item) => wang_render_mirror_card(wang_item)).join("");
    wang_attach_img_fallback(wang_grid);
  } catch (wang_err) {
    if (wang_badge) wang_badge.textContent = "拉取失败";
    wang_grid.innerHTML = `<div style="grid-column:span 6;padding:30px;background:#fff1f2;color:#be123c;border-radius:10px;">
      镜像访问异常：${wang_escape_html(wang_err.message)}（可切换备用镜像节点或返回本地 Supabase 画廊）
    </div>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  wang_render_shell("mirror");

  const wang_q_param = wang_get_param("q");
  if (wang_q_param) {
    wang_mirror_mode = "search";
    wang_mirror_query = wang_q_param;
    document.getElementById("wang_mirror_kw_input").value = wang_q_param;
  }

  const wang_host_sel = document.getElementById("wang_mirror_host_sel");
  if (wang_host_sel) {
    wang_host_sel.value = wang_get_mirror_host();
    wang_host_sel.addEventListener("change", () => {
      wang_set_mirror_host(wang_host_sel.value);
      wang_show_toast("已切换图片反代节点为 " + wang_host_sel.value, "success");
      wang_load_mirror_feed();
    });
  }

  document.querySelectorAll("#wang_mirror_tabs .wang_tab_btn").forEach((wang_tab) => {
    const wang_m = wang_tab.getAttribute("data-wang-mmode");
    wang_tab.classList.toggle("wang_tab_btn_active", wang_m === wang_mirror_mode);
    wang_tab.addEventListener("click", () => {
      document.querySelectorAll("#wang_mirror_tabs .wang_tab_btn").forEach((wang_b) => wang_b.classList.remove("wang_tab_btn_active"));
      wang_tab.classList.add("wang_tab_btn_active");
      wang_mirror_mode = wang_m;
      wang_mirror_page = 1;
      wang_load_mirror_feed();
    });
  });

  document.getElementById("wang_mirror_search_form").addEventListener("submit", (wang_e) => {
    wang_e.preventDefault();
    const wang_val = document.getElementById("wang_mirror_kw_input").value.trim();
    if (!wang_val) return;
    wang_mirror_query = wang_val;
    wang_mirror_mode = "search";
    wang_mirror_page = 1;
    document.querySelectorAll("#wang_mirror_tabs .wang_tab_btn").forEach((wang_b) => {
      wang_b.classList.toggle("wang_tab_btn_active", wang_b.getAttribute("data-wang-mmode") === "search");
    });
    wang_load_mirror_feed();
  });

  document.getElementById("wang_mirror_pid_form").addEventListener("submit", (wang_e) => {
    wang_e.preventDefault();
    const wang_pid = Number(document.getElementById("wang_mirror_pid_input").value.trim());
    if (!wang_pid) {
      wang_show_toast("请输入有效的 Pixiv 数字作品 ID", "error");
      return;
    }
    window.location.href = `./detail.html?pid=${wang_pid}`;
  });

  document.querySelectorAll("[data-wang-mq]").forEach((wang_btn) => {
    wang_btn.addEventListener("click", () => {
      wang_mirror_query = wang_btn.getAttribute("data-wang-mq");
      document.getElementById("wang_mirror_kw_input").value = wang_mirror_query;
      wang_mirror_mode = "search";
      wang_mirror_page = 1;
      document.querySelectorAll("#wang_mirror_tabs .wang_tab_btn").forEach((wang_b) => {
        wang_b.classList.toggle("wang_tab_btn_active", wang_b.getAttribute("data-wang-mmode") === "search");
      });
      wang_load_mirror_feed();
    });
  });

  document.querySelectorAll("[data-wang-mpid]").forEach((wang_btn) => {
    wang_btn.addEventListener("click", () => {
      window.location.href = `./detail.html?pid=${wang_btn.getAttribute("data-wang-mpid")}`;
    });
  });

  document.getElementById("wang_mirror_prev_btn").addEventListener("click", () => {
    if (wang_mirror_page > 1) {
      wang_mirror_page -= 1;
      wang_load_mirror_feed();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
  document.getElementById("wang_mirror_next_btn").addEventListener("click", () => {
    wang_mirror_page += 1;
    wang_load_mirror_feed();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  wang_load_mirror_feed();
});

/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-11-30 | 大模型：Gemini 4 Hydrogen */

document.addEventListener("DOMContentLoaded", () => {
  wang_init_particle_canvas("wang_admin_auth_canvas", "stars");

  const wang_login_form = document.getElementById("wang_admin_login_form");
  const wang_reg_form = document.getElementById("wang_admin_register_form");

  document.querySelectorAll("#wang_admin_auth_tabs .wang_tab_btn").forEach((wang_tab) => {
    wang_tab.addEventListener("click", () => {
      document.querySelectorAll("#wang_admin_auth_tabs .wang_tab_btn").forEach((wang_b) => wang_b.classList.remove("wang_tab_btn_active"));
      wang_tab.classList.add("wang_tab_btn_active");
      const wang_mode = wang_tab.getAttribute("data-wang-atab");
      wang_login_form.style.display = wang_mode === "login" ? "block" : "none";
      wang_reg_form.style.display = wang_mode === "register" ? "block" : "none";
    });
  });

  document.getElementById("wang_fill_admin_btn").addEventListener("click", () => {
    document.getElementById("wang_adm_account").value = "admin_wang";
    document.getElementById("wang_adm_password").value = "Wang123456!";
  });

  wang_login_form.addEventListener("submit", async (wang_e) => {
    wang_e.preventDefault();
    const wang_acc = document.getElementById("wang_adm_account").value.trim();
    const wang_pwd = document.getElementById("wang_adm_password").value;
    const wang_err_a = document.getElementById("wang_err_adm_account");
    const wang_err_p = document.getElementById("wang_err_adm_password");
    wang_err_a.textContent = "";
    wang_err_p.textContent = "";

    if (!wang_acc) { wang_err_a.textContent = "请输入管理员账号"; return; }
    if (wang_pwd.length < 6) { wang_err_p.textContent = "密码至少 6 位"; return; }

    try {
      const wang_data = await wang_api_login(wang_acc, wang_pwd);
      if (wang_data.wang_user.wang_role !== "admin") {
        wang_clear_auth();
        wang_err_p.textContent = "该账号不是管理员角色，后台访问被拒绝";
        wang_show_toast("非管理员账号禁止进入管理控制台", "error");
        return;
      }
      wang_show_toast("管理员验证通过！正在进入控制台...", "success");
      setTimeout(() => { window.location.href = "./admin.html"; }, 700);
    } catch (wang_err) {
      wang_err_p.textContent = wang_err.message;
      wang_show_toast("登录失败：" + wang_err.message, "error");
    }
  });

  wang_reg_form.addEventListener("submit", async (wang_e) => {
    wang_e.preventDefault();
    const wang_err = document.getElementById("wang_err_adm_reg");
    wang_err.textContent = "";

    const wang_u = document.getElementById("wang_adm_reg_user").value.trim();
    const wang_n = document.getElementById("wang_adm_reg_nick").value.trim();
    const wang_em = document.getElementById("wang_adm_reg_email").value.trim();
    const wang_p = document.getElementById("wang_adm_reg_pwd").value;
    const wang_inv = document.getElementById("wang_adm_reg_invite").value.trim();

    if (wang_u.length < 3 || !wang_n || !wang_em || wang_p.length < 6) {
      wang_err.textContent = "请完整填写用户名（>=3位）、昵称、有效邮箱与密码（>=6位）";
      return;
    }

    try {
      await wang_api_register({
        wang_username: wang_u,
        wang_nickname: wang_n,
        wang_email: wang_em,
        wang_password: wang_p,
        wang_role: "admin",
        wang_invite_code: wang_inv
      });
      wang_show_toast("管理员注册成功！正在跳转...", "success");
      setTimeout(() => { window.location.href = "./admin.html"; }, 750);
    } catch (wang_ex) {
      wang_err.textContent = wang_ex.message;
      wang_show_toast(wang_ex.message, "error");
    }
  });
});

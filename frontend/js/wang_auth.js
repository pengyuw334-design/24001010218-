/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-11-30 | 大模型：Gemini 4 Hydrogen */

document.addEventListener("DOMContentLoaded", () => {
  wang_init_particle_canvas("wang_auth_canvas", "stars");

  /* 登录表单逻辑与校验 */
  const wang_login_form = document.getElementById("wang_login_form");
  if (wang_login_form) {
    document.getElementById("wang_fill_creator_btn").addEventListener("click", () => {
      document.getElementById("wang_login_account").value = "hoshino_eri";
      document.getElementById("wang_login_password").value = "Wang123456!";
    });
    document.getElementById("wang_fill_member_btn").addEventListener("click", () => {
      document.getElementById("wang_login_account").value = "mei_viewer";
      document.getElementById("wang_login_password").value = "Wang123456!";
    });

    wang_login_form.addEventListener("submit", async (wang_e) => {
      wang_e.preventDefault();
      const wang_acc = document.getElementById("wang_login_account").value.trim();
      const wang_pwd = document.getElementById("wang_login_password").value;
      const wang_err_a = document.getElementById("wang_err_login_account");
      const wang_err_p = document.getElementById("wang_err_login_password");
      wang_err_a.textContent = "";
      wang_err_p.textContent = "";

      if (wang_acc.length < 2) {
        wang_err_a.textContent = "请输入有效用户名或邮箱";
        return;
      }
      if (wang_pwd.length < 6) {
        wang_err_p.textContent = "密码长度不能少于 6 位";
        return;
      }

      try {
        await wang_api_login(wang_acc, wang_pwd);
        wang_show_toast("登录成功！欢迎回来", "success");
        setTimeout(() => { window.location.href = "./index.html"; }, 750);
      } catch (wang_err) {
        wang_err_p.textContent = wang_err.message;
        wang_show_toast("登录失败：" + wang_err.message, "error");
      }
    });
  }

  /* 注册表单逻辑与实时密码强度检测 */
  const wang_reg_form = document.getElementById("wang_register_form");
  if (wang_reg_form) {
    const wang_pwd_in = document.getElementById("wang_reg_password");
    const wang_str_el = document.getElementById("wang_pwd_strength");
    wang_pwd_in.addEventListener("input", () => {
      const wang_v = wang_pwd_in.value;
      if (!wang_v) {
        wang_str_el.textContent = "密码强度：待输入";
        wang_str_el.style.color = "var(--wang-text-muted)";
      } else if (wang_v.length < 6) {
        wang_str_el.textContent = "密码强度：弱（至少 6 位）";
        wang_str_el.style.color = "#dc2626";
      } else if (/[A-Z]/.test(wang_v) && /[0-9]/.test(wang_v) && wang_v.length >= 8) {
        wang_str_el.textContent = "密码强度：强（推荐）";
        wang_str_el.style.color = "#16a34a";
      } else {
        wang_str_el.textContent = "密码强度：中（建议混合大小写与数字）";
        wang_str_el.style.color = "#d97706";
      }
    });

    wang_reg_form.addEventListener("submit", async (wang_e) => {
      wang_e.preventDefault();
      const wang_u = document.getElementById("wang_reg_username").value.trim();
      const wang_n = document.getElementById("wang_reg_nickname").value.trim();
      const wang_em = document.getElementById("wang_reg_email").value.trim();
      const wang_role = document.getElementById("wang_reg_role").value;
      const wang_p = document.getElementById("wang_reg_password").value;
      const wang_c = document.getElementById("wang_reg_confirm").value;

      ["wang_err_reg_username", "wang_err_reg_nickname", "wang_err_reg_email", "wang_err_reg_password", "wang_err_reg_confirm"]
        .forEach((wang_id) => { document.getElementById(wang_id).textContent = ""; });

      if (!/^[A-Za-z0-9_]{3,20}$/.test(wang_u)) {
        document.getElementById("wang_err_reg_username").textContent = "用户名需为 3~20 位字母、数字或下划线";
        return;
      }
      if (wang_n.length < 2) {
        document.getElementById("wang_err_reg_nickname").textContent = "昵称至少 2 个字符";
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(wang_em)) {
        document.getElementById("wang_err_reg_email").textContent = "请输入正确的邮箱格式";
        return;
      }
      if (wang_p.length < 6) {
        document.getElementById("wang_err_reg_password").textContent = "密码不能少于 6 位";
        return;
      }
      if (wang_p !== wang_c) {
        document.getElementById("wang_err_reg_confirm").textContent = "两次输入的密码不一致";
        return;
      }

      try {
        await wang_api_register({
          wang_username: wang_u,
          wang_nickname: wang_n,
          wang_email: wang_em,
          wang_password: wang_p,
          wang_role
        });
        wang_show_toast("注册成功！正在进入个人中心...", "success");
        setTimeout(() => { window.location.href = "./profile.html"; }, 800);
      } catch (wang_err) {
        wang_show_toast("注册失败：" + wang_err.message, "error");
      }
    });
  }
});

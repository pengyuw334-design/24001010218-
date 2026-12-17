/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-11-30 | 大模型：Gemini 4 Hydrogen */

/* 1. 粒子樱花 / 星尘 Canvas 动画（用于首页轮播和登录注册背景） */
function wang_init_particle_canvas(wang_canvas_id, wang_mode = "sakura") {
  const wang_canvas = document.getElementById(wang_canvas_id);
  if (!wang_canvas) return;
  const wang_ctx = wang_canvas.getContext("2d");
  const wang_particles = [];
  const wang_count = wang_mode === "stars" ? 55 : 28;

  function wang_resize() {
    const wang_rect = wang_canvas.parentElement ? wang_canvas.parentElement.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    wang_canvas.width = wang_rect.width || window.innerWidth;
    wang_canvas.height = wang_rect.height || 340;
  }

  wang_resize();
  window.addEventListener("resize", wang_resize);

  for (let wang_i = 0; wang_i < wang_count; wang_i++) {
    wang_particles.push({
      wang_x: Math.random() * wang_canvas.width,
      wang_y: Math.random() * wang_canvas.height,
      wang_r: wang_mode === "stars" ? 1.5 + Math.random() * 2.5 : 4 + Math.random() * 6,
      wang_vx: wang_mode === "stars" ? (Math.random() - 0.5) * 0.4 : 0.35 + Math.random() * 0.75,
      wang_vy: wang_mode === "stars" ? -0.25 - Math.random() * 0.45 : 0.45 + Math.random() * 0.85,
      wang_rot: Math.random() * Math.PI * 2,
      wang_vrot: (Math.random() - 0.5) * 0.03,
      wang_alpha: 0.35 + Math.random() * 0.5
    });
  }

  function wang_frame() {
    wang_ctx.clearRect(0, 0, wang_canvas.width, wang_canvas.height);
    for (let wang_i = 0; wang_i < wang_particles.length; wang_i++) {
      const wang_p = wang_particles[wang_i];
      wang_p.wang_x += wang_p.wang_vx;
      wang_p.wang_y += wang_p.wang_vy;
      wang_p.wang_rot += wang_p.wang_vrot;

      if (wang_p.wang_y > wang_canvas.height + 20) {
        wang_p.wang_y = -15;
        wang_p.wang_x = Math.random() * wang_canvas.width;
      }
      if (wang_p.wang_y < -20) {
        wang_p.wang_y = wang_canvas.height + 15;
        wang_p.wang_x = Math.random() * wang_canvas.width;
      }
      if (wang_p.wang_x > wang_canvas.width + 20) wang_p.wang_x = -15;
      if (wang_p.wang_x < -20) wang_p.wang_x = wang_canvas.width + 15;

      wang_ctx.save();
      wang_ctx.translate(wang_p.wang_x, wang_p.wang_y);
      wang_ctx.rotate(wang_p.wang_rot);
      wang_ctx.globalAlpha = wang_p.wang_alpha;

      if (wang_mode === "stars") {
        wang_ctx.fillStyle = wang_i % 3 === 0 ? "#80d8ff" : "#ffffff";
        wang_ctx.beginPath();
        wang_ctx.arc(0, 0, wang_p.wang_r, 0, Math.PI * 2);
        wang_ctx.fill();
      } else {
        wang_ctx.fillStyle = wang_i % 2 === 0 ? "#ffd1e3" : "#aee6ff";
        wang_ctx.beginPath();
        wang_ctx.ellipse(0, 0, wang_p.wang_r, wang_p.wang_r * 0.52, 0, 0, Math.PI * 2);
        wang_ctx.fill();
      }
      wang_ctx.restore();
    }
    requestAnimationFrame(wang_frame);
  }
  requestAnimationFrame(wang_frame);
}

/* 2. 投稿页 Pixiv Sketch 实时涂鸦画板 Canvas */
function wang_init_sketch_pad(wang_canvas_id, wang_color_id, wang_size_id, wang_clear_id, wang_on_change) {
  const wang_canvas = document.getElementById(wang_canvas_id);
  if (!wang_canvas) return;
  const wang_ctx = wang_canvas.getContext("2d");
  const wang_color_el = document.getElementById(wang_color_id);
  const wang_size_el = document.getElementById(wang_size_id);
  const wang_clear_el = document.getElementById(wang_clear_id);
  let wang_drawing = false;

  function wang_fill_base() {
    const wang_grad = wang_ctx.createLinearGradient(0, 0, wang_canvas.width, wang_canvas.height);
    wang_grad.addColorStop(0, "#fdfbfb");
    wang_grad.addColorStop(1, "#ebf4ff");
    wang_ctx.fillStyle = wang_grad;
    wang_ctx.fillRect(0, 0, wang_canvas.width, wang_canvas.height);
  }
  wang_fill_base();

  function wang_get_pos(wang_evt) {
    const wang_rect = wang_canvas.getBoundingClientRect();
    const wang_scale_x = wang_canvas.width / wang_rect.width;
    const wang_scale_y = wang_canvas.height / wang_rect.height;
    return {
      wang_x: (wang_evt.clientX - wang_rect.left) * wang_scale_x,
      wang_y: (wang_evt.clientY - wang_rect.top) * wang_scale_y
    };
  }

  wang_canvas.addEventListener("mousedown", (wang_e) => {
    wang_drawing = true;
    const wang_pos = wang_get_pos(wang_e);
    wang_ctx.beginPath();
    wang_ctx.moveTo(wang_pos.wang_x, wang_pos.wang_y);
  });

  wang_canvas.addEventListener("mousemove", (wang_e) => {
    if (!wang_drawing) return;
    const wang_pos = wang_get_pos(wang_e);
    wang_ctx.strokeStyle = wang_color_el ? wang_color_el.value : "#0096fa";
    wang_ctx.lineWidth = wang_size_el ? Number(wang_size_el.value) : 6;
    wang_ctx.lineCap = "round";
    wang_ctx.lineJoin = "round";
    wang_ctx.lineTo(wang_pos.wang_x, wang_pos.wang_y);
    wang_ctx.stroke();
  });

  window.addEventListener("mouseup", () => {
    if (wang_drawing) {
      wang_drawing = false;
      if (typeof wang_on_change === "function") {
        wang_on_change(wang_canvas.toDataURL("image/png"));
      }
    }
  });

  if (wang_clear_el) {
    wang_clear_el.addEventListener("click", () => {
      wang_fill_base();
      if (typeof wang_on_change === "function") {
        wang_on_change("");
      }
    });
  }
}

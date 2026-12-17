/* 姓名：【王鹏宇】 | 学号：【24001010218】 | 时间：2026-11-30 | 大模型：Gemini 4 Hydrogen */

let wang_selected_image = "./images/artworks/wang_art_01.jpg";
let wang_sketch_data_url = "";

document.addEventListener("DOMContentLoaded", () => {
  const wang_is_sketch = wang_get_param("mode").trim() === "sketch";
  wang_render_shell(wang_is_sketch ? "sketch" : "submit");

  const wang_preview = document.getElementById("wang_sub_preview_img");
  const wang_preset = document.getElementById("wang_sub_preset");
  const wang_canvas_el = document.getElementById("wang_sketch_canvas");
  if (wang_is_sketch && wang_canvas_el && wang_canvas_el.parentElement) {
    wang_canvas_el.parentElement.style.borderColor = "var(--wang-primary)";
    wang_canvas_el.parentElement.style.boxShadow = "0 0 0 3px rgba(0, 150, 250, 0.14)";
  }

  wang_init_sketch_pad("wang_sketch_canvas", "wang_sketch_color", "wang_sketch_size", "wang_sketch_clear", (wang_url) => {
    wang_sketch_data_url = wang_url;
  });

  if (wang_preset) {
    wang_preset.addEventListener("change", () => {
      wang_selected_image = wang_preset.value;
      if (wang_preview) wang_preview.src = wang_selected_image;
    });
  }

  const wang_use_sketch = document.getElementById("wang_use_sketch_btn");
  if (wang_use_sketch) {
    wang_use_sketch.addEventListener("click", () => {
      const wang_canvas = document.getElementById("wang_sketch_canvas");
      if (!wang_canvas) return;
      wang_selected_image = wang_canvas.toDataURL("image/png");
      if (wang_preview) wang_preview.src = wang_selected_image;
      wang_show_toast("已将手绘涂鸦设为投稿封面！", "success");
    });
  }

  document.getElementById("wang_submit_form").addEventListener("submit", async (wang_e) => {
    wang_e.preventDefault();
    const wang_err_title = document.getElementById("wang_err_sub_title");
    const wang_err_desc = document.getElementById("wang_err_sub_desc");
    wang_err_title.textContent = "";
    wang_err_desc.textContent = "";

    if (!wang_get_token()) {
      wang_show_toast("请先登录后再投稿发布作品", "error");
      setTimeout(() => { window.location.href = "./login.html"; }, 900);
      return;
    }

    const wang_title = document.getElementById("wang_sub_title").value.trim();
    const wang_desc = document.getElementById("wang_sub_desc").value.trim();
    const wang_cat = document.getElementById("wang_sub_category").value;
    const wang_style = document.getElementById("wang_sub_style").value;
    const wang_tools = document.getElementById("wang_sub_tools").value.trim();
    const wang_tags_raw = document.getElementById("wang_sub_tags").value;
    const wang_tags = wang_tags_raw.split(/[,，\s]+/).map((wang_t) => wang_t.trim()).filter(Boolean);

    if (wang_title.length < 2) {
      wang_err_title.textContent = "作品标题至少需要 2 个字符";
      return;
    }
    if (wang_desc.length < 5) {
      wang_err_desc.textContent = "创作说明至少需要 5 个字符";
      return;
    }

    try {
      const wang_res = await wang_api_submit_artwork({
        wang_title,
        wang_description: wang_desc,
        wang_category: wang_cat,
        wang_style,
        wang_tags: wang_tags.length ? wang_tags : ["原创"],
        wang_image_url: wang_selected_image,
        wang_tools
      });
      wang_show_toast("作品发布成功！正在跳转到详情页...", "success");
      setTimeout(() => {
        window.location.href = `./detail.html?id=${wang_res.wang_artwork.wang_id}`;
      }, 900);
    } catch (wang_err) {
      wang_show_toast("投稿失败：" + wang_err.message, "error");
    }
  });
});

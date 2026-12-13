// El Charro Taco Carts
// All the words and products live in index.html and photos.html.
// To change text: open the page in Chrome on your computer and click "Edit text" (see js/editor.js).

const EMAIL = "tacocarts@gmail.com";

function fillCartSelect() {
  const select = document.getElementById("cart-select");
  if (!select) return;
  document.querySelectorAll(".cart h3").forEach((h) => {
    const name = h.textContent.trim();
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    select.append(opt);
  });
}

function wireForm() {
  const form = document.getElementById("quote-form");
  if (!form) return;
  const error = document.getElementById("form-error");
  const thanks = document.getElementById("form-thanks");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const ok = d.name.trim().length > 1 && (d.phone.match(/\d/g) || []).length >= 7 && d.message.trim().length > 2;
    error.hidden = ok;
    if (!ok) return;
    const lines = [`Name: ${d.name}`, `Phone: ${d.phone}`];
    if (d.email) lines.push(`Email: ${d.email}`);
    lines.push(`Cart: ${d.cart || "Not sure / custom"}`, "", d.message);
    const subject = `Quote request - ${d.cart || "Custom cart"} - ${d.name}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    thanks.hidden = false;
  });
}

// Big photo viewer with next/previous
function wireLightbox() {
  const box = document.getElementById("lightbox");
  if (!box) return;
  const img = box.querySelector("img");
  const caption = box.querySelector("p");
  box.insertAdjacentHTML("beforeend",
    '<button type="button" class="lb-btn lb-prev" aria-label="Previous photo">&#8249;</button>' +
    '<button type="button" class="lb-btn lb-next" aria-label="Next photo">&#8250;</button>' +
    '<button type="button" class="lb-btn lb-close" aria-label="Close">&times;</button>');
  let list = [];
  let index = 0;

  function show(i) {
    index = (i + list.length) % list.length;
    const src = list[index];
    img.src = src.src;
    img.alt = src.alt;
    caption.textContent = src.alt ? `${src.alt}  ·  ${index + 1} of ${list.length}` : `${index + 1} of ${list.length}`;
  }

  document.addEventListener("click", (event) => {
    if (document.body.classList.contains("is-editing")) return;
    const zoom = event.target.closest("[data-zoom]");
    if (!zoom) return;
    list = [...document.querySelectorAll("[data-zoom] img")];
    show(list.indexOf(zoom.querySelector("img")));
    box.showModal();
  });
  box.addEventListener("click", (event) => {
    if (event.target.closest(".lb-prev")) return show(index - 1);
    if (event.target.closest(".lb-next")) return show(index + 1);
    box.close();
  });
  document.addEventListener("keydown", (event) => {
    if (!box.open) return;
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });
}

function init() {
  const editing = () => document.body.classList.contains("is-editing");
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
  fillCartSelect();
  wireForm();
  wireLightbox();

  document.addEventListener("click", (event) => {
    if (editing()) return;

    const thumb = event.target.closest(".thumb");
    if (thumb) {
      const cart = thumb.closest(".cart");
      cart.querySelector(".cart-photo img").src = thumb.dataset.src;
      cart.querySelectorAll(".thumb").forEach((t) => t.classList.toggle("active", t === thumb));
      return;
    }

    const ask = event.target.closest("[data-ask]");
    if (ask) {
      const name = ask.closest(".cart").querySelector("h3").textContent.trim();
      const select = document.getElementById("cart-select");
      if (select) select.value = name;
      const msg = document.querySelector('#quote-form [name="message"]');
      if (msg && !msg.value.trim()) msg.value = `Hi, I'm interested in the ${name}. `;
    }
  });

  const burger = document.querySelector(".burger");
  const nav = document.getElementById("nav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }
}


// Low flames centered under the "Welcome" text.
// Off for people whose device asks for reduced motion; paused when scrolled out of view.
function flames(section) {
  if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.className = "flames";
  canvas.setAttribute("aria-hidden", "true");
  section.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const parts = [];
  let bases = [];
  let w = 0, h = 0, dpr = 1, running = false, last = 0, raf = 0, reach = 1;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = section.clientWidth; h = section.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    reach = Math.min(1, Math.max(0.5, w / 1000)); // smaller flames on phones
    // a row of flames centered under the text, tallest in the middle
    const tw = Math.min(w * 0.9, 760);
    const left = (w - tw) / 2;
    const n = w < 600 ? 6 : 11;
    bases = [];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);                                   // 0..1 across the text width
      const x = left + f * tw + (Math.random() - 0.5) * (tw / n) * 0.4;
      const power = (0.55 + 0.45 * Math.sin(Math.PI * f)) * (0.85 + Math.random() * 0.3);
      bases.push({ x, power, ph: Math.random() * 6.28, acc: 0 });
    }
  }

  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((t - (last || t)) / 1000, 0.05); last = t;
    for (const b of bases) {
      // each tongue flickers on its own rhythm
      const flick = 0.75 + 0.18 * Math.sin(t / 230 + b.ph) + 0.1 * Math.sin(t / 97 + b.ph * 2);
      b.acc += dt * 30;
      while (b.acc > 1) {
        b.acc -= 1;
        const x = b.x + gauss() * 20 * reach;
        parts.push({ x, y: h + 4, bx: b.x,
          vy: -(90 + Math.random() * 70) * b.power * flick * reach,
          r: (7 + Math.random() * 7) * reach, life: 0, max: 0.55 + Math.random() * 0.45 });
      }
    }
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";   // overlapping flame gets brighter, like a real core
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      const k = p.life / p.max;
      if (k >= 1) { parts.splice(i, 1); continue; }
      p.y += p.vy * dt;
      p.x += (p.bx - p.x) * 2.2 * dt + Math.sin(t / 120 + p.bx) * 8 * dt;  // pull into a tongue shape
      const r = p.r * (1 - 0.7 * k);
      const hue = 48 - 42 * k;                  // yellow base -> orange -> red tip
      const alpha = 0.22 * (1 - k);
      ctx.fillStyle = `hsla(${hue}, 100%, ${58 - 12 * k}%, ${alpha})`;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 1.7, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function start() { if (!running) { running = true; last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  size();
  window.addEventListener("resize", size);
  new IntersectionObserver((entries) => (entries[0].isIntersecting ? start() : stop())).observe(section);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : null));
}

init();
flames(document.querySelector(".intro"));

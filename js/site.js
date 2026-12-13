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

init();

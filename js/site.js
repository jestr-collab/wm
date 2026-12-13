// El Charro Taco Carts
// All the words and products live in index.html.
// To change text: open index.html in Chrome on your computer and click "Edit text" (see js/editor.js).

const EMAIL = "tacocarts@gmail.com";

function cartNames() {
  return [...document.querySelectorAll(".cart h3")].map((h) => h.textContent.trim());
}

function fillCartSelect() {
  const select = document.getElementById("cart-select");
  cartNames().forEach((name) => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    select.append(opt);
  });
}

function wireForm() {
  const form = document.getElementById("quote-form");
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

function init() {
  const editing = () => document.body.classList.contains("is-editing");
  document.getElementById("year").textContent = String(new Date().getFullYear());
  fillCartSelect();
  wireForm();

  const box = document.getElementById("lightbox");
  const boxImg = box.querySelector("img");
  box.addEventListener("click", () => box.close());

  document.addEventListener("click", (event) => {
    if (editing()) return;

    const thumb = event.target.closest(".thumb");
    if (thumb) {
      const cart = thumb.closest(".cart");
      cart.querySelector(".cart-photo img").src = thumb.dataset.src;
      cart.querySelectorAll(".thumb").forEach((t) => t.classList.toggle("active", t === thumb));
      return;
    }

    const zoom = event.target.closest("[data-zoom]");
    if (zoom) {
      const img = zoom.querySelector("img");
      boxImg.src = img.src;
      boxImg.alt = img.alt;
      box.showModal();
      return;
    }

    const ask = event.target.closest("[data-ask]");
    if (ask) {
      const name = ask.closest(".cart").querySelector("h3").textContent.trim();
      document.getElementById("cart-select").value = name;
      const msg = document.querySelector('#quote-form [name="message"]');
      if (!msg.value.trim()) msg.value = `Hi, I'm interested in the ${name}. `;
    }
  });

  const burger = document.querySelector(".burger");
  const nav = document.getElementById("nav");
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

init();

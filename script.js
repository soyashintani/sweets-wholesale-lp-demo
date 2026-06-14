const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.body.classList.add("js-enabled");

const sections = [...document.querySelectorAll("main section")];
const navLinks = [...document.querySelectorAll(".nav a[href^='#']")];
const revealTargets = [
  ...sections,
  ...document.querySelectorAll(".service-grid article, .product-card, .company-list div"),
];

revealTargets.forEach((target) => target.classList.add("reveal-target"));

if (prefersReducedMotion) {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
  );

  revealTargets.forEach((target) => revealObserver.observe(target));
}

const sectionObserver = new IntersectionObserver(
  (entries) => {
    const active = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!active?.target.id) return;

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${active.target.id}`);
    });
  },
  { rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] },
);

sections.filter((section) => section.id).forEach((section) => sectionObserver.observe(section));

document.querySelectorAll(".product-card").forEach((card) => {
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `${card.querySelector("h3")?.textContent ?? "商品"}について問い合わせる`);

  const selectProduct = () => {
    const productName = card.querySelector("h3")?.textContent?.trim();
    const message = document.querySelector("textarea[name='message']");
    if (productName && message) {
      message.value = `${productName}の卸取引について相談したいです。`;
    }
    document.querySelector("#contact")?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  card.addEventListener("click", selectProduct);
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectProduct();
    }
  });
});

const form = document.querySelector(".contact-form");

if (form) {
  const status = document.createElement("p");
  status.className = "form-status";
  status.setAttribute("role", "status");
  status.hidden = true;
  form.append(status);

  form.querySelector("button")?.addEventListener("click", () => {
    const company = form.elements.company.value.trim();
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();

    const missing = [
      [company, "会社名"],
      [name, "お名前"],
      [email, "メールアドレス"],
      [message, "ご相談内容"],
    ]
      .filter(([value]) => !value)
      .map(([, label]) => label);

    status.hidden = false;

    if (missing.length) {
      status.className = "form-status is-error";
      status.textContent = `${missing.join("、")}を入力してください。`;
      return;
    }

    status.className = "form-status is-success";
    status.textContent =
      "送信デモです。実装時はこの内容をメール通知・管理画面保存・自動返信に接続できます。";
  });
}

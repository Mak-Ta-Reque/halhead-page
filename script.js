// Reading progress bar
window.addEventListener("scroll", () => {
  const doc = document.documentElement;
  const scrollTop = doc.scrollTop || document.body.scrollTop;
  const height = doc.scrollHeight - doc.clientHeight;
  const pct = height > 0 ? (scrollTop / height) * 100 : 0;
  const bar = document.getElementById("progress-bar");
  if (bar) bar.style.width = `${pct}%`;
});

// Active TOC link scroll-spy
const sections = document.querySelectorAll(".article section[id]");
const tocLinks = document.querySelectorAll(".toc a");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        tocLinks.forEach((a) => {
          a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
        });
      }
    });
  },
  { rootMargin: "-18% 0px -70% 0px", threshold: 0 }
);
sections.forEach((sec) => observer.observe(sec));

// Interactive Tabs (supports multiple independent tab groups)
document.querySelectorAll(".tabs-wrapper").forEach((wrapper) => {
  const buttons = wrapper.querySelectorAll(".tab-btn");
  const panels = wrapper.querySelectorAll(".tab-panel");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");
      buttons.forEach((b) => b.classList.toggle("active", b === btn));
      panels.forEach((p) => p.classList.toggle("active", p.id === target));
    });
  });
});

// Click-to-zoom Lightbox on every figure image
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lightbox-img");
const lbCap = document.getElementById("lightbox-cap");

document.querySelectorAll(".figure-card img, .example-card img").forEach((img) => {
  img.addEventListener("click", () => {
    lbImg.src = img.src;
    const cap = img.closest(".figure-card")?.querySelector(".figure-caption");
    lbCap.textContent = cap ? cap.textContent.replace("Click to zoom", "").trim() : img.alt;
    lightbox.classList.add("open");
  });
});

lightbox?.addEventListener("click", () => lightbox.classList.remove("open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") lightbox?.classList.remove("open");
});

// Copy-to-clipboard for code and BibTeX blocks
document.querySelectorAll(".copy-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const pre = btn.closest(".code-block")?.querySelector("pre");
    if (!pre) return;
    try {
      await navigator.clipboard.writeText(pre.textContent.trim());
      const orig = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(() => (btn.textContent = orig), 1600);
    } catch {
      btn.textContent = "Select & Copy";
    }
  });
});

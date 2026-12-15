// Reading progress bar
function updateProgressBar() {
  const doc = document.documentElement;
  const scrollTop = doc.scrollTop || document.body.scrollTop;
  const height = doc.scrollHeight - doc.clientHeight;
  const pct = height > 0 ? (scrollTop / height) * 100 : 0;
  const bar = document.getElementById("progress-bar");
  if (bar) bar.style.width = `${pct}%`;
}
window.addEventListener("scroll", updateProgressBar);

// Multi-Paper Switcher
const paperViews = document.querySelectorAll(".paper-view");
const paperButtons = document.querySelectorAll("[data-paper-target]");
let activeObserver = null;

function setupScrollSpy(activeView) {
  if (activeObserver) activeObserver.disconnect();
  if (!activeView) return;
  const sections = activeView.querySelectorAll(".article section[id]");
  const tocLinks = activeView.querySelectorAll(".toc a");

  activeObserver = new IntersectionObserver(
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
  sections.forEach((sec) => activeObserver.observe(sec));
}

function activatePaper(paperId, options = {}) {
  const { scrollToBanner = false, updateHash = true } = options;
  const targetView = document.getElementById(paperId);
  if (!targetView) return;

  paperViews.forEach((v) => v.classList.toggle("active", v.id === paperId));
  paperButtons.forEach((el) => {
    const isMatch = el.getAttribute("data-paper-target") === paperId;
    el.classList.toggle("active", isMatch);
    if (el.getAttribute("role") === "tab") {
      el.setAttribute("aria-selected", isMatch ? "true" : "false");
    }
  });

  setupScrollSpy(targetView);
  updateProgressBar();

  if (updateHash && window.location.hash !== `#${paperId}`) {
    history.replaceState(null, "", `#${paperId}`);
  }

  if (scrollToBanner) {
    const banner = targetView.querySelector(".paper-banner") || targetView;
    const topOffset = banner.getBoundingClientRect().top + window.scrollY - 66;
    window.scrollTo({ top: Math.max(0, topOffset), behavior: "smooth" });
  }
}

paperButtons.forEach((el) => {
  el.addEventListener("click", (e) => {
    // Allow clicking inner PDF links without hijacking the click
    if (e.target.closest("a.mini-pdf")) return;
    const targetPaper = el.getAttribute("data-paper-target");
    if (targetPaper) {
      activatePaper(targetPaper, { scrollToBanner: true, updateHash: true });
    }
  });
  if (el.classList.contains("paper-selector-card")) {
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const targetPaper = el.getAttribute("data-paper-target");
        if (targetPaper) {
          activatePaper(targetPaper, { scrollToBanner: true, updateHash: true });
        }
      }
    });
  }
});

// Route URL hash on load or hashchange (supports #paper-1/#paper-2/#paper-3 or any section ID)
function routeFromHash(initial = false) {
  const raw = (window.location.hash || "").replace(/^#/, "");
  if (!raw) {
    activatePaper("paper-1", { scrollToBanner: false, updateHash: false });
    return;
  }
  if (document.getElementById(raw)?.classList.contains("paper-view")) {
    activatePaper(raw, { scrollToBanner: !initial, updateHash: false });
    return;
  }
  // Legacy aliases -> Paper 2 (AEG-TwA) and Paper 3 (GazeUnlearn)
  if (raw === "twa") {
    activatePaper("paper-2", { scrollToBanner: true, updateHash: false });
    return;
  }
  if (raw === "unlearn" || raw === "gazeunlearn") {
    activatePaper("paper-3", { scrollToBanner: true, updateHash: false });
    return;
  }
  const el = document.getElementById(raw);
  const owningPaper = el?.closest(".paper-view");
  if (owningPaper) {
    activatePaper(owningPaper.id, { scrollToBanner: false, updateHash: false });
    requestAnimationFrame(() => el.scrollIntoView({ behavior: initial ? "auto" : "smooth" }));
    return;
  }
  activatePaper("paper-1", { scrollToBanner: false, updateHash: false });
}

window.addEventListener("hashchange", () => routeFromHash(false));
routeFromHash(true);

// Interactive Tabs (supports multiple independent tab groups across all papers)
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

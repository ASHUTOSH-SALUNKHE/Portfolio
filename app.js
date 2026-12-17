/* ============================================================================
   Minimalistic Portfolio Interactivity
   Filter tabs · Project detail modal · Theme toggle · Copy email
   ============================================================================ */

(function () {
  const projects = window.PORTFOLIO_PROJECTS || [];
  const featuredGrid = document.getElementById("featured-grid");
  const moreGrid = document.getElementById("more-grid");
  const countAll = document.getElementById("count-all");
  const filterBtns = document.querySelectorAll(".filter-btn");

  const backdrop = document.getElementById("modal-backdrop");
  const modalMeta = document.getElementById("modal-meta");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalMetric = document.getElementById("modal-metric");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalTags = document.getElementById("modal-tags");
  const modalActions = document.getElementById("modal-actions");
  const modalClose = document.getElementById("modal-close");

  let lastFocus = null;

  countAll.textContent = `(${projects.length})`;

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  function cardHtml(p, isFeatured) {
    const shownTags = isFeatured ? p.tags.slice(0, 5) : p.tags.slice(0, 4);
    const liveHtml = p.live
      ? `<a href="${esc(p.live)}" target="_blank" rel="noopener" data-stop>${esc(p.liveLabel || "Live")} ↗</a>`
      : "";
    return `
      <article class="project-card ${isFeatured ? "featured" : ""}" data-id="${esc(p.id)}" tabindex="0" role="button" aria-label="View details for ${esc(p.title)}">
        <div class="card-top">
          <span class="meta-label">${esc(p.categoryLabel)} · ${esc(p.year)}</span>
          ${p.metric ? `<span class="card-metric">${esc(p.metric)}</span>` : ""}
        </div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.summary)}</p>
        <div class="card-tags">${shownTags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        <div class="card-footer">
          <div class="card-links">
            <a href="${esc(p.github)}" target="_blank" rel="noopener" data-stop>GitHub ↗</a>
            ${liveHtml}
          </div>
          <span class="details-hint">Details →</span>
        </div>
      </article>
    `;
  }

  function render(filter) {
    const list = filter === "all" ? projects : projects.filter((p) => p.category === filter);
    const featured = list.filter((p) => p.featured);
    const rest = list.filter((p) => !p.featured);

    if (filter === "all") {
      featuredGrid.hidden = false;
      featuredGrid.innerHTML = featured.map((p) => cardHtml(p, true)).join("");
      moreGrid.innerHTML = rest.map((p) => cardHtml(p, false)).join("");
    } else {
      featuredGrid.hidden = true;
      featuredGrid.innerHTML = "";
      moreGrid.innerHTML = list.map((p) => cardHtml(p, false)).join("");
    }

    document.querySelectorAll(".project-card").forEach((card) => {
      card.addEventListener("click", (ev) => {
        if (ev.target.closest("[data-stop]")) return;
        openModal(card.dataset.id);
      });
      card.addEventListener("keydown", (ev) => {
        if (ev.target.closest("[data-stop]")) return;
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openModal(card.dataset.id);
        }
      });
    });
  }

  function openModal(id) {
    const p = projects.find((item) => item.id === id);
    if (!p) return;
    lastFocus = document.activeElement;
    modalMeta.textContent = `${p.categoryLabel} · ${p.year}`;
    modalTitle.textContent = p.title;
    modalSummary.textContent = p.summary;
    if (p.metric) {
      modalMetric.textContent = p.metric;
      modalMetric.hidden = false;
    } else {
      modalMetric.hidden = true;
    }
    modalHighlights.innerHTML = p.highlights.map((h) => `<li>${esc(h)}</li>`).join("");
    modalTags.innerHTML = p.tags.map((t) => `<span>${esc(t)}</span>`).join("");

    let actions = `<a href="${esc(p.github)}" target="_blank" rel="noopener" class="pill-link primary">View Code on GitHub ↗</a>`;
    if (p.live) {
      actions += `<a href="${esc(p.live)}" target="_blank" rel="noopener" class="pill-link">${esc(p.liveLabel || "Live Demo")} ↗</a>`;
    }
    if (p.secondaryLink) {
      actions += `<a href="${esc(p.secondaryLink)}" target="_blank" rel="noopener" class="pill-link">${esc(p.secondaryLabel || "Related")} ↗</a>`;
    }
    modalActions.innerHTML = actions;

    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }

  function closeModal() {
    backdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  modalClose.addEventListener("click", closeModal);
  backdrop.addEventListener("click", (ev) => {
    if (ev.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !backdrop.hidden) closeModal();
  });

  // Filter buttons
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      render(btn.dataset.filter);
    });
  });

  // Theme toggle (persisted)
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", savedTheme);
  }
  themeBtn.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("portfolio-theme", next);
  });

  // Copy email helper
  const copyBtn = document.getElementById("copy-email");
  copyBtn.addEventListener("click", () => {
    const email = "ashutoshsalunkhe2004@gmail.com";
    if (navigator.clipboard) {
      navigator.clipboard.writeText(email).then(() => {
        copyBtn.textContent = "Copied!";
        setTimeout(() => (copyBtn.textContent = "Copy email"), 1600);
      });
    } else {
      window.prompt("Copy email address:", email);
    }
  });

  render("all");
})();

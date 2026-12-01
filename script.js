document.addEventListener("DOMContentLoaded", () => {
  // 1. Page Curtain Reveal
  const curtain = document.createElement("div");
  curtain.className = "page-curtain";
  document.body.appendChild(curtain);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => curtain.classList.add("is-revealed"));
  });

  document.querySelectorAll("a[href]").forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("http") || link.target === "_blank") return;
    link.addEventListener("click", (e) => {
      e.preventDefault();
      curtain.classList.remove("is-revealed");
      curtain.classList.add("is-covering");
      setTimeout(() => { window.location.href = href; }, 600);
    });
  });

  // 2. Curved 3D Museum Wall Physics
  const container = document.querySelector(".spatial-track-container");
  const cards = document.querySelectorAll(".art-card");

  function updateCurvedWall() {
    if (!container) return;
    const center = window.innerWidth / 2;

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const offset = (cardCenter - center) / center; // -1 (left) to +1 (right)
      const clamped = Math.max(-1.4, Math.min(1.4, offset));

      // Concave curve: outer edges angle inward and scale slightly taller
      const rotateY = clamped * -24;
      const translateZ = Math.abs(clamped) * -55;
      const scaleY = 1 + Math.abs(clamped) * 0.06;

      card.style.transform = `perspective(1100px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scaleY(${scaleY})`;
    });
  }

  if (container) {
    // Center the scroll track on initial load
    container.scrollLeft = (container.scrollWidth - container.clientWidth) / 2;
    updateCurvedWall();

    container.addEventListener("scroll", updateCurvedWall, { passive: true });
    window.addEventListener("resize", updateCurvedWall);

    // Smooth vertical mouse-wheel -> horizontal gallery scroll
    container.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        container.scrollLeft += e.deltaY * 1.1;
      }
    }, { passive: false });

    // Click-and-drag scrolling
    let isDown = false;
    let startX;
    let scrollLeft;
    let moved = false;

    container.addEventListener("mousedown", (e) => {
      isDown = true;
      moved = false;
      container.classList.add("is-dragging");
      startX = e.pageX - container.offsetLeft;
      scrollLeft = container.scrollLeft;
    });

    window.addEventListener("mouseup", () => {
      isDown = false;
      container.classList.remove("is-dragging");
    });

    container.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - container.offsetLeft;
      const walk = (x - startX) * 1.4;
      if (Math.abs(walk) > 6) moved = true;
      container.scrollLeft = scrollLeft - walk;
    });

    // Prevent opening lightbox if user was dragging
    cards.forEach((card) => {
      card.addEventListener("click", (e) => {
        if (moved) {
          e.stopImmediatePropagation();
        }
      }, true);
    });
  }

  // 3. Lightbox Modal
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbTitle = document.getElementById("lbTitle");
  const lbMeta = document.getElementById("lbMeta");
  const lbStatus = document.getElementById("lbStatus");
  const lbInquire = document.getElementById("lbInquire");
  const closeLightbox = document.getElementById("closeLightbox");

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const title = card.getAttribute("data-title");
      const meta = card.getAttribute("data-meta");
      const status = card.getAttribute("data-status");
      const img = card.getAttribute("data-img");

      lbTitle.textContent = title;
      lbMeta.textContent = meta;
      lbStatus.textContent = status;
      lbStatus.className = `badge ${status.toLowerCase()}`;
      lbImg.src = img;

      const phone = "919833806864";
      const text = encodeURIComponent(`Hi, I am interested in "${title}" (${meta}). Is it available?`);
      lbInquire.href = `https://wa.me/${phone}?text=${text}`;

      lightbox.classList.add("active");
    });
  });

  if (closeLightbox) {
    closeLightbox.addEventListener("click", () => lightbox.classList.remove("active"));
  }
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.classList.remove("active");
    });
  }
});
// === Gallery Category Filters ===
document.addEventListener("DOMContentLoaded", () => {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const gridCards = document.querySelectorAll(".gallery-grid .art-card");

  if (!filterBtns.length || !gridCards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.getAttribute("data-filter");

      gridCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        if (filter === "all" || category === filter) {
          card.classList.remove("is-hidden");
        } else {
          card.classList.add("is-hidden");
        }
      });
    });
  });
});
window.addEventListener("pageshow", (event) => {
  // Runs on normal load AND when restored from browser Back button (event.persisted)
  document.body.classList.remove("fade-out", "is-transitioning");
  document.body.style.opacity = "1";

  const overlay = document.querySelector("#preloader, .page-transition, .black-overlay");
  if (overlay) {
    overlay.style.display = "none";
    overlay.classList.remove("active", "visible");
  }
});
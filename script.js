(function () {
  const cfg =
    typeof SITE_CONFIG !== "undefined" ? SITE_CONFIG : {};

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function digitsOnly(str) {
    return String(str || "").replace(/\D/g, "");
  }

  function applyHeroImages() {
    const desktop = cfg.hero?.images?.desktop || "images/hero-desktop.jpg";
    const mobile = cfg.hero?.images?.mobile || "images/hero-mobile.jpg";
    const root = document.documentElement;
    root.style.setProperty(
      "--hero-desktop",
      `url("${encodeURI(desktop)}")`
    );
    root.style.setProperty(
      "--hero-mobile",
      `url("${encodeURI(mobile)}")`
    );
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el && text != null) el.textContent = text;
  }

  function buildServices() {
    const grid = qs("#servicesGrid");
    if (!grid || !Array.isArray(cfg.services)) return;

    grid.innerHTML = "";
    cfg.services.forEach((item, i) => {
      const card = document.createElement("article");
      card.className = "service-card";
      card.setAttribute("data-animate", "");
      card.style.setProperty("--stagger", String(i % 6));

      card.innerHTML = `
        <div class="service-card-index">${String(i + 1).padStart(2, "0")}</div>
        <h3></h3>
        <p></p>
      `;
      card.querySelector("h3").textContent = item.title || "";
      card.querySelector("p").textContent = item.description || "";
      grid.appendChild(card);
    });
  }

  function buildGallery() {
    const grid = qs("#galleryGrid");
    if (!grid || !Array.isArray(cfg.gallery)) return;

    const galleryItems = cfg.gallery.filter(
      (item) => !String(item.src || "").toLowerCase().includes("hero")
    );

    grid.innerHTML = "";
    galleryItems.forEach((item, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-item";
      btn.setAttribute("data-animate", "");
      btn.style.setProperty("--stagger", String(i % 8));
      btn.setAttribute("aria-label", "Open image fullscreen");

      const img = document.createElement("img");
      img.src = item.src || "";
      img.alt = item.alt || "";
      img.loading = "lazy";
      btn.appendChild(img);

      btn.addEventListener("click", () => openLightbox(item.src, item.alt));
      grid.appendChild(btn);
    });
  }

  function buildTestimonials() {
    const wrap = qs("#testimonialsGrid");
    if (!wrap || !Array.isArray(cfg.testimonials)) return;

    wrap.innerHTML = "";
    cfg.testimonials.forEach((t, i) => {
      const card = document.createElement("article");
      card.className = "testimonial-card";
      card.setAttribute("data-animate", "");
      card.style.setProperty("--stagger", String(i % 6));

      const rating = Math.min(5, Math.max(1, Number(t.rating) || 5));
      const stars = "★".repeat(rating);

      card.innerHTML = `
        <div class="testimonial-stars" aria-hidden="true">${stars}</div>
        <p class="testimonial-quote"></p>
        <p class="testimonial-name"></p>
        <p class="testimonial-role"></p>
      `;
      card.querySelector(".testimonial-quote").textContent = `"${t.quote || ""}"`;
      card.querySelector(".testimonial-name").textContent = t.name || "";
      card.querySelector(".testimonial-role").textContent = t.role || "";
      wrap.appendChild(card);
    });
  }

  function setupNavbar() {
    const header = qs("#siteHeader");
    const toggle = qs("#navToggle");
    const nav = qs("#primaryNav");

    function onScroll() {
      if (window.scrollY > 48) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const open = header.classList.toggle("nav-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });

      nav.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          header.classList.remove("nav-open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  function setupScrollAnimations() {
    const els = qsa("[data-animate]");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    els.forEach((el) => io.observe(el));
  }

  const lightbox = qs("#lightbox");
  const lightboxImg = qs("#lightboxImg");
  const lightboxClose = qs("#lightboxClose");

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src || "";
    lightboxImg.alt = alt || "";
    lightbox.hidden = false;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lightboxImg.src = "";
    setTimeout(() => {
      lightbox.hidden = true;
    }, 320);
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox?.classList.contains("is-open"))
      closeLightbox();
  });

  function injectAll() {
    const biz = cfg.businessName || "Your Business";
    const tag = cfg.tagline || "";

    document.title = `${biz} — ${tag}`.slice(0, 120);

    applyHeroImages();

    setText("navLogo", biz);
    setText("footerLogo", biz);
    setText("footerTag", tag);

    setText("heroEyebrow", cfg.hero?.eyebrow ?? tag);
    setText("heroTitle", cfg.hero?.heading || "");
    setText("heroSub", cfg.hero?.subtext || "");

    const primary = qs("#heroPrimary");
    const secondary = qs("#heroSecondary");
    if (primary) primary.textContent = cfg.hero?.primaryCta || "";
    if (secondary) {
      secondary.textContent = cfg.hero?.secondaryCta || "";
      secondary.href = cfg.hero?.secondaryCtaHref || "#gallery";
    }

    const sec = cfg.sections || {};
    setText("servicesEyebrow", sec.services?.eyebrow || "");
    setText("servicesTitle", sec.services?.title || "");

    const about = cfg.about || {};
    setText("aboutEyebrowA", about.sectionA?.eyebrow || "");
    setText("aboutTitleA", about.sectionA?.title || "");
    setText("aboutBodyA", about.sectionA?.body || "");
    setText("aboutEyebrowB", about.sectionB?.eyebrow || "");
    setText("aboutTitleB", about.sectionB?.title || "");
    setText("aboutBodyB", about.sectionB?.body || "");

    const imgA = qs("#aboutImgA");
    const imgB = qs("#aboutImgB");
    if (imgA) {
      imgA.src = about.imageA || "";
      imgA.alt = about.imageAAlt || "";
    }
    if (imgB) {
      imgB.src = about.imageB || "";
      imgB.alt = about.imageBAlt || "";
    }

    setText("galleryEyebrow", sec.gallery?.eyebrow || "");
    setText("galleryTitle", sec.gallery?.title || "");

    setText("testimonialsEyebrow", sec.testimonials?.eyebrow || "");
    setText("testimonialsTitle", sec.testimonials?.title || "");

    setText("ctaTitle", cfg.cta?.headline || "");
    const ctaBtn = qs("#ctaBtn");
    if (ctaBtn) {
      ctaBtn.textContent = cfg.cta?.button || "";
      ctaBtn.href = cfg.cta?.buttonHref || "#contact";
    }

    setText("contactEyebrow", cfg.contact?.eyebrow || "Contact");
    setText("contactHeading", cfg.contact?.heading || "");
    setText("contactSub", cfg.contact?.subtext || "");

    const phone = cfg.phone || "0000000000";
    const tel = qs("#contactPhone");
    if (tel) {
      tel.textContent = phone;
      tel.href = `tel:${digitsOnly(phone)}`;
    }

    setText("contactAddress", cfg.address || "");
    setText("contactHours", cfg.timing || "");

    const year = new Date().getFullYear();
    const footerNote =
      (cfg.footer?.note || "© {year} {business}.")
        .replace("{year}", String(year))
        .replace("{business}", biz);
    setText("footerCopy", footerNote);

    const wa = qs("#whatsappBtn");
    const waNum = digitsOnly(cfg.whatsapp || cfg.phone || "");
    if (wa && waNum) {
      wa.href = `https://wa.me/${waNum}`;
    }

    buildServices();
    buildGallery();
    buildTestimonials();

    setupNavbar();
    setupScrollAnimations();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectAll);
  } else {
    injectAll();
  }
})();

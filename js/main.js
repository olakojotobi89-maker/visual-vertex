/* =========================================================
   Visual Vertex Technology Company — main.js
   Small, purposeful behaviors only:
   - Mobile navigation
   - Sticky header state on scroll
   - Smooth-scroll for on-page anchor links
   - Active navigation link on scroll
   - Animated stat counters
   - Scroll-reveal for cards/sections
   - Back-to-top button
   - Contact form UX (client-side only)
   - Portfolio filters (portfolio.html only)
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  // Remove stale PWA registrations/caches left by an earlier deployment.
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations()
      .then((registrations) => Promise.all(registrations.map((registration) => registration.unregister())))
      .catch(() => {});
  }

  if ("caches" in window) {
    caches.keys()
      .then((names) => Promise.all(names.map((name) => caches.delete(name))))
      .catch(() => {});
  }

  const header = document.getElementById("header");
  const menuBtn = document.querySelector(".menu-btn");
  const navLinks = document.querySelector(".nav-links");
  const body = document.body;

  /* -----------------------------------------------------
     Mobile navigation
  ----------------------------------------------------- */
  let overlay = document.querySelector(".nav-overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.className = "nav-overlay";
    body.appendChild(overlay);
  }

  const closeMenu = (restoreFocus = false) => {
    navLinks?.classList.remove("active", "is-open");
    menuBtn?.classList.remove("active", "is-open");
    menuBtn?.setAttribute("aria-expanded", "false");
    menuBtn?.setAttribute("aria-label", "Open navigation");
    navLinks?.setAttribute("aria-hidden", "true");
    overlay.classList.remove("show", "is-visible");
    body.classList.remove("menu-open");
    if (restoreFocus) menuBtn?.focus();
  };

  const openMenu = () => {
    navLinks?.classList.add("active", "is-open");
    menuBtn?.classList.add("active", "is-open");
    menuBtn?.setAttribute("aria-expanded", "true");
    menuBtn?.setAttribute("aria-label", "Close navigation");
    navLinks?.setAttribute("aria-hidden", "false");
    overlay.classList.add("show", "is-visible");
    body.classList.add("menu-open");
    navLinks?.querySelector("a")?.focus();
  };

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      navLinks.classList.contains("active") ? closeMenu() : openMenu();
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeMenu(false));
    });

    overlay.addEventListener("click", () => closeMenu(true));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinks.classList.contains("active")) closeMenu(true);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 991) closeMenu();
    });

    if (window.innerWidth <= 991) {
      closeMenu(false);
    } else {
      navLinks?.removeAttribute("aria-hidden");
    }
  }

  /* -----------------------------------------------------
     Sticky header
  ----------------------------------------------------- */
  const onScrollHeader = () => {
    if (!header) return;
    if (window.scrollY > 40) {
      header.classList.add("scrolled", "is-scrolled");
    } else {
      header.classList.remove("scrolled", "is-scrolled");
    }
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  /* -----------------------------------------------------
     Smooth scroll for in-page anchors
  ----------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (href.length < 2) return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* -----------------------------------------------------
     Active navigation link on scroll
  ----------------------------------------------------- */
  const sections = document.querySelectorAll("main section[id], #hero[id]");
  // Only same-page fragment links (e.g. "#about") participate in scroll
  // highlighting — cross-page links (e.g. "portfolio.html") are left as-is.
  const navAnchors = Array.from(document.querySelectorAll(".nav-links a")).filter((link) =>
    link.getAttribute("href").startsWith("#")
  );

  if (sections.length && navAnchors.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navAnchors.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  /* -----------------------------------------------------
     Animated stat counters
  ----------------------------------------------------- */
  const counters = document.querySelectorAll(".stat-card h2[data-target]");

  if (counters.length) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finishCounter = (el) => {
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || "";
      const decimals = el.dataset.target.includes(".") ? 1 : 0;
      el.textContent = target.toFixed(decimals) + suffix;
    };

    if (reduceMotion || !("IntersectionObserver" in window)) {
      counters.forEach(finishCounter);
    } else {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            finishCounter(el);
            const finalText = el.textContent;
            const target = parseFloat(el.dataset.target);
            const suffix = el.dataset.suffix || "";
            const decimals = el.dataset.target.includes(".") ? 1 : 0;
            const duration = 900;
            const start = performance.now();

            el.textContent = suffix ? "0" + suffix : "0";

            const step = (now) => {
              const progress = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              el.textContent = (target * eased).toFixed(decimals) + suffix;
              if (progress < 1) {
                requestAnimationFrame(step);
              } else {
                el.textContent = finalText;
              }
            };

            counterObserver.unobserve(el);
            requestAnimationFrame(step);
          });
        },
        { threshold: 0.35 }
      );

      counters.forEach((counter) => counterObserver.observe(counter));
    }
  }

  /* -----------------------------------------------------
     Scroll reveal
  ----------------------------------------------------- */
  const revealTargets = document.querySelectorAll(
    ".about-card, .service-card, .portfolio-card, .mission-card, .contact-item, .why-item, .stat-card, .fact"
  );

  if (revealTargets.length) {
    revealTargets.forEach((el) => el.classList.add("reveal"));

    if (!("IntersectionObserver" in window)) {
      revealTargets.forEach((el) => el.classList.add("is-in"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );

      revealTargets.forEach((el) => revealObserver.observe(el));
    }
  }

  /* -----------------------------------------------------
     Back to top
  ----------------------------------------------------- */
  const backToTop = document.getElementById("backToTop");

  if (backToTop) {
    window.addEventListener(
      "scroll",
      () => {
        backToTop.classList.toggle("show", window.scrollY > 480);
      },
      { passive: true }
    );

    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* -----------------------------------------------------
     Contact form
     Delivers to visualvertextechnologycompany@gmail.com via
     FormSubmit (https://formsubmit.co) — a free form-to-email
     relay that needs no account or API key. The form's `action`
     attribute in index.html already points at it; this handler
     just submits it with fetch so the page doesn't reload and
     the visitor gets an inline success/error message instead.

     IMPORTANT ONE-TIME STEP: the very first message sent from
     this form makes FormSubmit email a confirmation link to
     visualvertextechnologycompany@gmail.com. Someone has to open
     that email and click "Activate Form" once — until then,
     FormSubmit holds the message instead of delivering it. Every
     submission after that activation is delivered automatically.
  ----------------------------------------------------- */
  const contactForm = document.querySelector(".contact-form");

  if (contactForm) {
    const note = document.createElement("p");
    note.className = "form-note";
    contactForm.appendChild(note);

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const submitLabel = submitBtn?.querySelector(".btn-label");
    const defaultLabel = submitLabel ? submitLabel.textContent : "";

    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!contactForm.checkValidity()) {
        note.textContent = "Please fill in your name, email, and message.";
        note.className = "form-note error";
        contactForm.reportValidity();
        return;
      }

      // Honeypot: if this hidden field got filled in, silently drop it.
      const honey = contactForm.querySelector('input[name="_honey"]');
      if (honey && honey.value) {
        note.textContent = "Submission not accepted. Please complete the form normally.";
        note.className = "form-note error";
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        if (submitLabel) submitLabel.textContent = "Sending...";
      }
      note.textContent = "";
      note.className = "form-note";

      try {
        const response = await fetch(contactForm.action, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(contactForm),
        });

        if (response.ok) {
          note.textContent = "Thanks — your message has been sent. We'll get back to you shortly.";
          note.className = "form-note success";
          contactForm.reset();
        } else {
          throw new Error("Request failed");
        }
      } catch (err) {
        note.textContent =
          "Sorry, something went wrong sending your message. Please try again, or email us directly at visualvertextechnologycompany@gmail.com.";
        note.className = "form-note error";
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          if (submitLabel) submitLabel.textContent = defaultLabel;
        }
      }
    });
  }

  /* -----------------------------------------------------
     Portfolio filters (portfolio.html)
  ----------------------------------------------------- */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const portfolioCards = document.querySelectorAll(".portfolio-card[data-category]");

  if (filterButtons.length && portfolioCards.length) {
    filterButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.classList.contains("active") ? "true" : "false");
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");

        const filter = btn.dataset.filter;
        let visibleCount = 0;
        portfolioCards.forEach((card) => {
          const match = filter === "all" || card.dataset.category === filter;
          card.hidden = !match;
          if (match) visibleCount += 1;
        });

        const status = document.querySelector(".portfolio-filter-status") || document.createElement("p");
        status.className = "portfolio-filter-status visually-hidden";
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        status.textContent = `${visibleCount} projects shown`;
        if (!status.isConnected) btn.closest(".portfolio-filter-bar")?.appendChild(status);
      });
    });
  }
});

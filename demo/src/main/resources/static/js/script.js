/* ==========================================================================
   Personal Developer Portfolio — Interactive Behavior & Form Validation
   Served via Spring Boot from src/main/resources/static/js/script.js
   ========================================================================== */

(() => {
  "use strict";

  const header = document.getElementById("siteHeader");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = Array.from(document.querySelectorAll(".nav__link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const scrollProgress = document.getElementById("scrollProgress");
  const backToTopBtn = document.getElementById("backToTop");
  const currentYearEl = document.getElementById("currentYear");

  // ---------- Dynamic Footer Year ----------
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  // ---------- Mobile Navigation Toggle ----------
  const closeMenu = () => {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isExpanded));
      navMenu.classList.toggle("is-open", !isExpanded);
      document.body.classList.toggle("menu-open", !isExpanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        closeMenu();
      });
    });

    document.addEventListener("click", (event) => {
      if (!navMenu.classList.contains("is-open")) return;
      if (
        !navMenu.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) {
        closeMenu();
      }
    });
  }

  // ---------- Scroll Effects: Header, Progress Bar, Active Nav, Back-to-Top ----------
  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress}%`;
    }

    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 24);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollTop > 420);
    }

    // Active navigation link highlighting
    const marker = scrollTop + 150;
    let activeId = sections[0] ? sections[0].id : "";

    for (const section of sections) {
      if (section.offsetTop <= marker) {
        activeId = section.id;
      }
    }

    navLinks.forEach((link) => {
      const targetId = link.getAttribute("href")?.replace("#", "") ?? "";
      link.classList.toggle("is-active", targetId === activeId);
    });
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ---------- Scroll Reveal Animations ----------
  const revealElements = Array.from(document.querySelectorAll(".reveal"));
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  // ---------- Skills Category Filter ----------
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const skillCards = Array.from(document.querySelectorAll(".skill-card"));

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((item) => item.classList.remove("is-active"));
      btn.classList.add("is-active");

      skillCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const shouldShow = selected === "all" || category === selected;
        card.classList.toggle("is-hidden", !shouldShow);
        if (shouldShow) {
          card.classList.add("is-visible");
        }
      });
    });
  });

  // ---------- Project Screenshot Carousels ----------
  const carousels = Array.from(document.querySelectorAll("[data-carousel]"));

  carousels.forEach((carousel) => {
    const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
    const tabs = Array.from(carousel.querySelectorAll("[data-carousel-dot]"));
    const prevBtn = carousel.querySelector("[data-carousel-prev]");
    const nextBtn = carousel.querySelector("[data-carousel-next]");
    if (slides.length <= 1) return;

    let currentIndex = slides.findIndex((slide) =>
      slide.classList.contains("is-active")
    );
    if (currentIndex < 0) currentIndex = 0;

    const showSlide = (nextIndex) => {
      currentIndex = (nextIndex + slides.length) % slides.length;
      slides.forEach((slide, idx) => {
        slide.classList.toggle("is-active", idx === currentIndex);
      });
      tabs.forEach((tab, idx) => {
        const isActive = idx === currentIndex;
        tab.classList.toggle("is-active", isActive);
        tab.setAttribute("aria-selected", String(isActive));
      });
    };

    prevBtn?.addEventListener("click", () => showSlide(currentIndex - 1));
    nextBtn?.addEventListener("click", () => showSlide(currentIndex + 1));

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = Number(tab.getAttribute("data-carousel-dot"));
        if (!Number.isNaN(target)) {
          showSlide(target);
        }
      });
    });

    carousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        showSlide(currentIndex - 1);
      } else if (event.key === "ArrowRight") {
        showSlide(currentIndex + 1);
      }
    });
  });

  // ---------- Contact Form Validation & Default Email App (mailto:) ----------
  const CONTACT_RECIPIENT = "jawaharj292@gmail.com";
  const contactForm = document.getElementById("contactForm");
  if (!contactForm) return;

  const fields = {
    name: {
      input: document.getElementById("contactName"),
      error: document.getElementById("nameError"),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) return "Please enter your name.";
        if (trimmed.length < 2) return "Name must be at least 2 characters.";
        if (trimmed.length > 100) return "Name must be 100 characters or fewer.";
        return "";
      },
    },
    email: {
      input: document.getElementById("contactEmail"),
      error: document.getElementById("emailError"),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) return "Please enter your email address.";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(trimmed)) return "Please enter a valid email address.";
        if (trimmed.length > 150) return "Email must be 150 characters or fewer.";
        return "";
      },
    },
    subject: {
      input: document.getElementById("contactSubject"),
      error: document.getElementById("subjectError"),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) return "Please enter a subject.";
        if (trimmed.length < 3) return "Subject must be at least 3 characters.";
        if (trimmed.length > 150) return "Subject must be 150 characters or fewer.";
        return "";
      },
    },
    message: {
      input: document.getElementById("contactMessage"),
      error: document.getElementById("messageError"),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) return "Please write a short message.";
        if (trimmed.length < 10) return "Message must be at least 10 characters.";
        if (trimmed.length > 2000) return "Message must be 2000 characters or fewer.";
        return "";
      },
    },
  };

  const messageCount = document.getElementById("messageCount");
  const formStatus = document.getElementById("formStatus");

  const setFieldError = (fieldKey, message) => {
    const field = fields[fieldKey];
    if (!field || !field.input || !field.error) return;
    field.error.textContent = message;
    field.input.classList.toggle("is-invalid", Boolean(message));
    field.input.setAttribute("aria-invalid", String(Boolean(message)));
  };

  const setStatus = (type, text) => {
    if (!formStatus) return;
    formStatus.hidden = false;
    formStatus.className = `form-status form-status--${type}`;
    formStatus.textContent = text;
  };

  const clearStatus = () => {
    if (!formStatus) return;
    formStatus.hidden = true;
    formStatus.textContent = "";
    formStatus.className = "form-status";
  };

  const validateField = (fieldKey) => {
    const field = fields[fieldKey];
    if (!field || !field.input) return true;
    const errorMessage = field.validate(field.input.value);
    setFieldError(fieldKey, errorMessage);
    return !errorMessage;
  };

  const updateCharCount = () => {
    if (!fields.message.input || !messageCount) return;
    const len = fields.message.input.value.length;
    messageCount.textContent = `${len} / 2000`;
  };

  Object.keys(fields).forEach((key) => {
    const { input } = fields[key];
    if (!input) return;

    input.addEventListener("blur", () => {
      if (input.value.trim().length > 0) {
        validateField(key);
      }
    });

    input.addEventListener("input", () => {
      if (input.classList.contains("is-invalid")) {
        validateField(key);
      }
      if (key === "message") {
        updateCharCount();
      }
      clearStatus();
    });
  });

  updateCharCount();

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearStatus();

    const fieldKeys = Object.keys(fields);
    let firstInvalidInput = null;
    let isValid = true;

    fieldKeys.forEach((key) => {
      const ok = validateField(key);
      if (!ok) {
        isValid = false;
        if (!firstInvalidInput && fields[key].input) {
          firstInvalidInput = fields[key].input;
        }
      }
    });

    if (!isValid) {
      firstInvalidInput?.focus();
      setStatus("error", "Please fix the highlighted fields before opening your email app.");
      return;
    }

    const name = fields.name.input.value.trim();
    const email = fields.email.input.value.trim();
    const subject = fields.subject.input.value.trim();
    const message = fields.message.input.value.trim();

    const emailBody = [
      `Hello Jawahar,`,
      ``,
      message,
      ``,
      `---`,
      `Sender Name: ${name}`,
      `Sender Email: ${email}`,
    ].join("\r\n");

    const mailtoUrl = `mailto:${CONTACT_RECIPIENT}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(emailBody)}`;

    // Open the visitor's default email client with prefilled fields
    const tempLink = document.createElement("a");
    tempLink.href = mailtoUrl;
    tempLink.style.display = "none";
    document.body.appendChild(tempLink);
    tempLink.click();
    document.body.removeChild(tempLink);

    if (formStatus) {
      formStatus.hidden = false;
      formStatus.className = "form-status form-status--success";
      formStatus.replaceChildren();

      const msgPrefix = document.createTextNode(
        `Your default email application should open shortly with a prefilled email to ${CONTACT_RECIPIENT}. No email has been sent automatically — please review and click send in your email app. If it did not open, `
      );
      const fallbackLink = document.createElement("a");
      fallbackLink.href = mailtoUrl;
      fallbackLink.textContent = "click here to launch your email draft";
      const msgSuffix = document.createTextNode(".");

      formStatus.append(msgPrefix, fallbackLink, msgSuffix);
    }
  });
})();

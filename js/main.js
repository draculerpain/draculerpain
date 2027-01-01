(function () {
  "use strict";

  const root = document.documentElement;
  const header = document.getElementById("siteHeader");
  const menuBtn = document.getElementById("menuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  const themeToggle = document.getElementById("themeToggle");
  const toTop = document.getElementById("toTop");
  const form = document.getElementById("joinForm");
  const success = document.getElementById("formSuccess");
  const resetForm = document.getElementById("resetForm");

  const metaTheme = document.querySelector('meta[name="theme-color"]');

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("draculer-theme", theme);
    } catch (error) {
      /* storage may be unavailable */
    }
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "light" ? "#fff7ee" : "#0a0608");
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      setTheme(next);
    });
  }

  function closeMenu() {
    if (!mobileMenu || !menuBtn) return;
    mobileMenu.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Mở menu");
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", function () {
      const isOpen = mobileMenu.hidden;
      mobileMenu.hidden = !isOpen;
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      menuBtn.setAttribute("aria-label", isOpen ? "Đóng menu" : "Mở menu");
    });

    mobileMenu.addEventListener("click", function (event) {
      if (event.target.tagName === "A") closeMenu();
    });

    document.addEventListener("click", function (event) {
      if (mobileMenu.hidden) return;
      if (!header.contains(event.target)) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  let scrolled = false;
  function onScroll() {
    const value = window.scrollY > 20;
    if (value === scrolled) return;
    scrolled = value;
    if (header) header.classList.toggle("scrolled", value);
    if (toTop) toTop.classList.toggle("show", value);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const revealElements = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach(function (el) {
      el.classList.add("in");
    });
  } else {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  const counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  function animateCounter(el) {
    const target = Number(el.dataset.count) || 0;
    const duration = 1400;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(frame);
      else el.textContent = String(target);
    }

    requestAnimationFrame(frame);
  }

  if (counters.length && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (el) {
      counterObserver.observe(el);
    });
  } else {
    counters.forEach(function (el) {
      el.textContent = String(Number(el.dataset.count) || 0);
    });
  }

  const countdownTarget = new Date("2027-02-06T00:00:00+07:00");

  function setCountdown(id, value, size) {
    const el = document.getElementById(id);
    if (el) el.textContent = String(value).padStart(size, "0");
  }

  function updateCountdown() {
    const timer = document.getElementById("countdownTimer");
    const done = document.getElementById("countdownDone");
    const diff = countdownTarget.getTime() - Date.now();

    if (diff <= 0) {
      if (timer) timer.hidden = true;
      if (done) done.hidden = false;
      return;
    }

    const total = Math.floor(diff / 1000);
    setCountdown("countdownDays", Math.floor(total / 86400), 3);
    setCountdown("countdownHours", Math.floor((total % 86400) / 3600), 2);
    setCountdown("countdownMinutes", Math.floor((total % 3600) / 60), 2);
    setCountdown("countdownSeconds", total % 60, 2);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  function setInvalid(field, isInvalid) {
    field.classList.toggle("invalid", isInvalid);
  }

  function validateField(field) {
    const value = field.value.trim();
    let valid = true;

    if (field.name === "name") {
      valid = value.length >= 2;
    } else if (field.name === "contact") {
      const email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      const zalo = value.length >= 6 && /[\d@]/.test(value);
      valid = email || zalo;
    } else if (field.name === "agree") {
      valid = field.checked;
    }

    setInvalid(field, !valid);
    return valid;
  }

  if (form) {
    const inputs = Array.prototype.slice.call(form.querySelectorAll("input, select, textarea"));
    inputs.forEach(function (field) {
      field.addEventListener("input", function () {
        if (field.classList.contains("invalid")) validateField(field);
      });
      field.addEventListener("change", function () {
        if (field.classList.contains("invalid")) validateField(field);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const firstInvalid = inputs.find(function (field) {
        return !validateField(field);
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      }
    });
  }

  if (resetForm && form) {
    resetForm.addEventListener("click", function () {
      form.reset();
      inputsFor(form).forEach(function (field) {
        setInvalid(field, false);
      });
      form.hidden = false;
      if (success) success.hidden = true;
      const nameField = form.querySelector('[name="name"]');
      if (nameField) nameField.focus();
    });
  }

  function inputsFor(formEl) {
    return Array.prototype.slice.call(formEl.querySelectorAll("input, select, textarea"));
  }
})();
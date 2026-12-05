(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll reveal ---------- */

  const revealEls = $$(".reveal");

  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0, rootMargin: "120px 0px 120px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Active sidebar link ---------- */

  const navLinks = $$(".side-link");
  const sections = $$("main section[id]");

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;

          navLinks.forEach((link) => {
            const isActive = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("is-active", isActive);
            if (isActive) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-24% 0px -66% 0px", threshold: 0 }
    );

    sections.forEach((section) => spy.observe(section));
  }

  /* ---------- Mobile navigation ---------- */

  const sidebar = $("#sidebar");
  const scrim = $("#scrim");
  const burger = $("#burger");
  const navClose = $("#navClose");

  const setNav = (open) => {
    if (!sidebar || !scrim || !burger) return;

    sidebar.classList.toggle("is-open", open);
    scrim.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    document.body.classList.toggle("nav-open", open);

    if (open) {
      const firstLink = sidebar.querySelector("a, button");
      if (firstLink) firstLink.focus({ preventScroll: true });
    } else if (sidebar.contains(document.activeElement)) {
      burger.focus({ preventScroll: true });
    }
  };

  if (burger) {
    burger.addEventListener("click", () => {
      setNav(!sidebar.classList.contains("is-open"));
    });
  }

  if (navClose) {
    navClose.addEventListener("click", () => setNav(false));
  }

  if (scrim) {
    scrim.addEventListener("click", () => setNav(false));
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 1120) setNav(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar && sidebar.classList.contains("is-open")) {
      setNav(false);
    }
  });

  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth > 1120 && sidebar && sidebar.classList.contains("is-open")) {
        setNav(false);
      }
    },
    { passive: true }
  );

  /* ---------- Menu filters ---------- */

  const filterButtons = $$("[data-filter]");
  const dishes = $$(".dish");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      dishes.forEach((dish) => {
        const visible = filter === "all" || dish.dataset.category === filter;
        dish.classList.toggle("is-hidden", !visible);
        if (visible) dish.classList.add("is-visible");
      });
    });
  });

  /* ---------- FAQ: only one open ---------- */

  $$(".faq-item").forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      $$(".faq-item").forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Open / closed status (Moscow time) ---------- */

  const updateOpenStatus = () => {
    const now = new Date();
    const moscow = new Date(now.getTime() + (now.getTimezoneOffset() + 180) * 60000);
    const hour = moscow.getHours();
    const isWeekend = moscow.getDay() === 0 || moscow.getDay() === 6;
    const openHour = isWeekend ? 9 : 8;
    const isOpen = hour >= openHour && hour < 22;
    let openAt = openHour;

    if (!isOpen && hour >= 22) {
      const tomorrow = new Date(moscow);
      tomorrow.setDate(moscow.getDate() + 1);
      openAt = tomorrow.getDay() === 0 || tomorrow.getDay() === 6 ? 9 : 8;
    }

    const openAtText = String(openAt).padStart(2, "0");
    const text = isOpen ? "Открыто до 22:00" : `Закрыто · откроемся в ${openAtText}:00`;
    const shortText = isOpen ? "Открыто" : "Закрыто";

    $$("[data-open-status]").forEach((el) => {
      el.textContent = text;
    });

    $$("[data-open-short]").forEach((el) => {
      el.textContent = shortText;
    });

    $$("[data-open-parent]").forEach((el) => {
      el.classList.toggle("is-closed", !isOpen);
    });
  };

  updateOpenStatus();
  window.setInterval(updateOpenStatus, 60000);

  /* ---------- Topbar shadow ---------- */

  const topbar = $(".topbar");

  if (topbar) {
    const onScroll = () => topbar.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Hero pointer glow ---------- */

  const heroMedia = $(".hero__media");

  if (heroMedia && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    heroMedia.addEventListener("pointermove", (event) => {
      const rect = heroMedia.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;

      heroMedia.style.setProperty("--mx", `${x}%`);
      heroMedia.style.setProperty("--my", `${y}%`);
    });
  }

  /* ---------- Booking dialog ---------- */

  const dialog = $("#bookingDialog");
  const form = $("#bookingForm");
  const dateInput = $("#bookingDate");
  let lastTrigger = null;

  const pad = (value) => String(value).padStart(2, "0");
  const toISO = (date) =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

  if (dateInput) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    dateInput.min = toISO(today);
    dateInput.value = toISO(tomorrow);
  }

  const openDialog = (trigger) => {
    if (!dialog) return;

    lastTrigger = trigger || null;
    if (dateInput && !dateInput.value) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      dateInput.value = toISO(tomorrow);
    }

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }

    document.body.classList.add("dialog-open");

    window.setTimeout(() => {
      const firstField = $("#bookingDate");
      if (firstField) firstField.focus({ preventScroll: true });
    }, 60);
  };

  $$("[data-booking]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openDialog(trigger);
    });
  });

  $$("[data-close-booking]").forEach((button) => {
    button.addEventListener("click", () => {
      if (dialog) dialog.close();
    });
  });

  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    });
  }

  /* ---------- Toast ---------- */

  const toast = $("#toast");
  let toastTimer = 0;

  const showToast = (message) => {
    if (!toast) return;

    const text = toast.querySelector("span:last-child");
    if (text && message) text.textContent = message;

    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 4200);
  };

  /* ---------- Booking submit → WhatsApp ---------- */

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const rawDate = String(data.get("date") || "");
      const parts = rawDate.split("-");
      const prettyDate = parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : rawDate;

      const message = [
        "Здравствуйте! Хочу забронировать стол в Finch Хамовники.",
        `Дата: ${prettyDate}`,
        `Время: ${data.get("time")}`,
        `Гостей: ${data.get("guests")}`,
        `Имя: ${data.get("name")}`,
        `Телефон: ${data.get("phone")}`,
      ].join("\n");

      const url = `https://wa.me/79153177374?text=${encodeURIComponent(message)}`;
      const popup = window.open(url, "_blank", "noopener,noreferrer");

      if (!popup) window.location.href = url;

      if (dialog) dialog.close();
      form.reset();

      if (dateInput) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.value = toISO(tomorrow);
      }

      showToast("Открываем WhatsApp с деталями брони…");
    });
  }

  /* ---------- Footer year ---------- */

  const year = $("#year");

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();

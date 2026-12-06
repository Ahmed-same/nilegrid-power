/* NileGrid Power — interactions */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Sticky header ---------- */
  var header = document.querySelector(".header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  var burger = document.querySelector(".burger");
  var nav = document.querySelector(".nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      document.body.classList.toggle("nav-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("is-open");
        document.body.classList.remove("nav-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        document.body.classList.remove("nav-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      revealItems.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- Number counters ---------- */
  var counters = document.querySelectorAll("[data-count]");
  var runCounter = function (el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var duration = 1400;
    var steps = 46;
    var i = 0;
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    el.textContent = (0).toFixed(decimals);
    var timer = setInterval(function () {
      i += 1;
      var p = Math.min(i / steps, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p >= 1) {
        el.textContent = target.toFixed(decimals);
        clearInterval(timer);
      }
    }, duration / steps);
  };
  if (counters.length) {
    if (!("IntersectionObserver" in window)) {
      counters.forEach(runCounter);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            cio.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* ---------- Accordion ---------- */
  document.querySelectorAll(".acc").forEach(function (acc) {
    var btn = acc.querySelector(".acc__btn");
    var panel = acc.querySelector(".acc__panel");
    if (!btn || !panel) return;
    btn.addEventListener("click", function () {
      var isOpen = acc.classList.contains("is-open");
      var group = acc.closest(".accordion");
      if (group && !isOpen) {
        group.querySelectorAll(".acc.is-open").forEach(function (other) {
          other.classList.remove("is-open");
          other.querySelector(".acc__panel").style.height = "0px";
          other.querySelector(".acc__btn").setAttribute("aria-expanded", "false");
        });
      }
      acc.classList.toggle("is-open", !isOpen);
      btn.setAttribute("aria-expanded", isOpen ? "false" : "true");
      panel.style.height = isOpen ? "0px" : panel.firstElementChild.offsetHeight + "px";
    });
  });

  /* ---------- Project filters ---------- */
  var filters = document.querySelectorAll(".filter");
  var projects = document.querySelectorAll(".project[data-category]");
  if (filters.length && projects.length) {
    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filters.forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        var cat = btn.getAttribute("data-filter");
        projects.forEach(function (card) {
          var match = cat === "all" || card.getAttribute("data-category").indexOf(cat) !== -1;
          card.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  /* ---------- Contact form ---------- */
  var form = document.querySelector("#contact-form");
  if (form) {
    var success = document.querySelector(".form-success");
    var validators = {
      name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your full name."; },
      email: function (v) {
        return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) ? "" : "Please enter a valid email address.";
      },
      message: function (v) { return v.trim().length >= 15 ? "" : "Tell us a little more (15 characters or more)."; }
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      Object.keys(validators).forEach(function (name) {
        var input = form.elements[name];
        if (!input) return;
        var field = input.closest(".field");
        var error = field.querySelector(".field__error");
        var msg = validators[name](input.value);
        field.classList.toggle("has-error", !!msg);
        if (error) error.textContent = msg;
        if (msg) ok = false;
      });
      if (!ok) {
        var firstError = form.querySelector(".field.has-error input, .field.has-error textarea");
        if (firstError) firstError.focus();
        return;
      }
      if (success) {
        success.classList.add("is-visible");
        success.setAttribute("role", "status");
      }
      form.reset();
      var submit = form.querySelector("button[type=submit]");
      if (submit) {
        var original = submit.textContent;
        submit.textContent = "Message sent";
        submit.disabled = true;
        setTimeout(function () {
          submit.textContent = original;
          submit.disabled = false;
        }, 4000);
      }
    });
    form.querySelectorAll("input, textarea").forEach(function (input) {
      input.addEventListener("input", function () {
        var field = input.closest(".field");
        if (field && field.classList.contains("has-error")) {
          field.classList.remove("has-error");
        }
      });
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();

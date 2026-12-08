// EDE Pharmaceuticals — header, menu, reveal-on-scroll, pipeline filters, profile tabs, biography panel, contact form
(function () {
  var header = document.querySelector(".header");
  var menuBtn = document.querySelector(".menu-btn");

  if (!header.classList.contains("is-light")) {
    var onScroll = function () { header.classList.toggle("is-solid", window.scrollY > 24); };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = header.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open); document.body.style.overflow = open ? "hidden" : "";
    });
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () { header.classList.remove("is-open"); document.body.style.overflow = ""; });
    });
  }

  // staggered reveal inside groups, then observe everything once
  document.querySelectorAll("[data-stagger]").forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (c, i) {
      c.classList.add("reveal"); c.style.transitionDelay = (i * 0.09) + "s";
      // drop the delay once revealed so hover effects respond immediately
      c.addEventListener("transitionend", function () { if (c.classList.contains("is-in")) c.style.transitionDelay = ""; });
    });
  });
  document.querySelectorAll(".chart .curve").forEach(function (c) { c.style.setProperty("--len", Math.ceil(c.getTotalLength())); });
  var targets = document.querySelectorAll(".reveal, .photo, .table, .pt-wrap, .chart");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    targets.forEach(function (t) { io.observe(t); });
  } else { targets.forEach(function (t) { t.classList.add("is-in"); }); }

  // E D E: letters start assembled as the logo, then fly out to their cards.
  // On phones the mark is hidden and each letter spins into place on its own card.
  var stage = document.querySelector(".ede-stage");
  if (stage && "IntersectionObserver" in window && stage.animate &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var cards = Array.prototype.slice.call(stage.querySelectorAll("article"));
    var slots = stage.querySelectorAll(".ede-slot");
    var mark = stage.querySelector(".ede-mark");
    var wide = function () { return getComputedStyle(mark).display !== "none"; };
    var played = false;

    // hold each letter over its place in the logo until the section is seen
    var assemble = function () {
      cards.forEach(function (card, i) {
        var letter = card.querySelector(".letter");
        letter.style.transform = ""; letter.style.opacity = "";
        if (!wide()) { letter.style.opacity = "0"; return; }
        var from = slots[i].getBoundingClientRect(), to = letter.getBoundingClientRect();
        var dx = from.left + from.width / 2 - (to.left + to.width / 2);
        var dy = from.top + from.height / 2 - (to.top + to.height / 2);
        letter.style.transform = "translate(" + dx + "px, " + dy + "px) scale(" + from.width / to.width + ")";
      });
    };
    var fly = function (card, delay) {
      var letter = card.querySelector(".letter");
      var start = letter.style.transform ? letter.style.transform + " rotate(0deg)" : "scale(.4) rotate(-180deg)";
      var end = letter.style.transform ? "translate(0px, 0px) scale(1) rotate(360deg)" : "scale(1) rotate(0deg)";
      var anim = letter.animate(
        [{ transform: start, opacity: letter.style.opacity || 1 }, { transform: end, opacity: 1 }],
        { duration: wide() ? 1300 : 700, delay: delay, easing: "cubic-bezier(.45, 0, .2, 1)", fill: "both" });
      anim.onfinish = function () {
        letter.style.transform = ""; letter.style.opacity = ""; anim.cancel();
        card.classList.add("is-landed");
      };
    };

    stage.classList.add("is-armed");
    assemble();
    window.addEventListener("resize", function () { if (!played) assemble(); });
    if (document.fonts) document.fonts.ready.then(function () { if (!played) assemble(); });

    var watch = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (wide()) {
          if (e.target !== stage.querySelector(".ede")) return;
          played = true; watch.disconnect(); assemble();
          // a short pause so the assembled logo is read before it comes apart
          setTimeout(function () { stage.classList.add("is-flying"); }, 700);
          cards.forEach(function (card, i) { fly(card, 700 + i * 350); });
        } else if (e.target !== stage.querySelector(".ede")) {
          played = true; watch.unobserve(e.target); fly(e.target, 0);
        }
      });
    }, { threshold: 0.6 });
    watch.observe(stage.querySelector(".ede"));
    cards.forEach(function (card) { watch.observe(card); });
  }

  // profile tabs (replay chart animation on switch)
  var tabs = document.querySelectorAll(".tabs button");
  function show(id) {
    tabs.forEach(function (t) { var on = t.dataset.t === id; t.classList.toggle("is-on", on); t.setAttribute("aria-selected", on); });
    document.querySelectorAll(".panel").forEach(function (p) {
      var on = p.id === id; p.classList.toggle("is-on", on);
      if (on) { p.querySelectorAll(".chart").forEach(function (c) { c.classList.remove("is-in"); void c.offsetWidth; });
        setTimeout(function () { p.querySelectorAll(".chart").forEach(function (c) { c.classList.add("is-in"); }); }, 60); }
    });
  }
  tabs.forEach(function (t) { t.addEventListener("click", function () { show(t.dataset.t); }); });
  document.querySelectorAll("a[data-tab]").forEach(function (a) { a.addEventListener("click", function () { show(a.dataset.tab); }); });
  if (location.hash && document.querySelector(".panel" + location.hash)) show(location.hash.slice(1));

  // biography: expands in place below the leadership cards
  var bioBtns = document.querySelectorAll(".bio-btn");
  function closeBios() {
    document.querySelectorAll(".bio-inline").forEach(function (b) { b.hidden = true; });
    bioBtns.forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
  }
  bioBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var panel = document.getElementById(b.dataset.bio), open = !panel.hidden;
      closeBios();
      if (!open) { panel.hidden = false; b.setAttribute("aria-expanded", "true"); panel.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
    });
  });
  document.querySelectorAll(".bio-inline__close").forEach(function (c) { c.addEventListener("click", closeBios); });

  // contact form: pre-filled email until a form backend is connected
  var form = document.querySelector("#contact-form");
  if (form) {
    var requestedEvent = new URLSearchParams(window.location.search).get("event");
    var message = form.elements.namedItem("message");
    if (requestedEvent && requestedEvent.length <= 200 && message && !message.value) {
      message.value = "I would like to request a meeting at " + requestedEvent + ".\n\n";
      form.elements.namedItem("interest").value = "Other";
    }
  }
  if (form) {
    var endpoint = form.dataset.endpoint, status = form.querySelector(".form__status"), btn = form.querySelector('button[type="submit"]');
    function show(kind, text) { status.hidden = false; status.className = "full form__status is-" + kind; status.textContent = text; }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!form.reportValidity()) return;
      var d = new FormData(form);
      if (d.get("company_website")) return;                     // honeypot: silently drop bots
      if (!endpoint) {                                          // no service configured: open the visitor's mail app
        var body = "Name: " + d.get("name") + "\nOrganisation: " + (d.get("organisation") || "") + "\nEmail: " + d.get("email") +
          "\nPhone: " + (d.get("phone") || "") + "\nInterest: " + d.get("interest") + "\n\n" + d.get("message");
        window.location.href = "mailto:partnering@ede.ae?subject=" + encodeURIComponent("Enquiry: " + d.get("interest")) + "&body=" + encodeURIComponent(body);
        return;
      }
      d.delete("company_website");
      btn.disabled = true; btn.textContent = "Sending...";
      fetch(endpoint, { method: "POST", body: d, headers: { "Accept": "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json().catch(function () { return {}; }); })
        .then(function () { form.reset(); show("ok", "Thank you. Your message has been sent; we will reply to the email address you provided."); })
        .catch(function () { show("err", "The message could not be sent. Please email us directly at partnering@ede.ae."); })
        .finally(function () { btn.disabled = false; btn.innerHTML = 'Send message <span class="ar" aria-hidden="true">\u2192</span>'; });
    });
  }
})();

// Company film: the poster overlay starts playback; the media is only requested on play (preload="none").
(function () {
  var player = document.querySelector(".film__player");
  if (!player) return;
  var video = player.querySelector("video");
  var button = player.querySelector(".film__play");
  button.addEventListener("click", function () {
    player.classList.add("is-playing");
    var playback = video.play();
    if (playback) playback.catch(function () { /* Native controls remain available. */ });
    video.focus({ preventScroll: true });
  });
})();

// innovation cycle explorer: click / keyboard to select, auto-advance when visible, pause on hover or focus
(function () {
  var xp = document.querySelector(".xp");
  if (!xp) return;
  var tabs = xp.querySelectorAll(".xp-tabs button"), panels = xp.querySelectorAll(".xp-panel");
  var ms = parseInt(xp.dataset.autoplay, 10) || 5200, cur = 0, timer = null, visible = false;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  xp.style.setProperty("--xp-ms", ms + "ms");
  function show(i) {
    cur = i;
    tabs.forEach(function (t, k) { t.classList.toggle("is-on", k === i); t.setAttribute("aria-selected", k === i); });
    panels.forEach(function (p, k) { p.classList.toggle("is-on", k === i); });
    xp.querySelectorAll(".xp-photo").forEach(function (ph, k) { ph.classList.toggle("is-on", k === i); });
    var dots = xp.querySelectorAll(".xp-track span"), fill = xp.querySelector(".xp-fill");
    dots.forEach(function (d, k) { d.classList.toggle("done", k < i); d.classList.toggle("on", k === i); });
    if (fill) fill.style.setProperty("--w", (i / (dots.length - 1) * 100) + "%");
    tabs[i].querySelector(".bar").style.animation = "none"; void tabs[i].offsetWidth; tabs[i].querySelector(".bar").style.animation = "";
  }
  function start() { stop(); if (reduce || !visible) return; timer = setTimeout(function () { show((cur + 1) % tabs.length); start(); }, ms); }
  function stop() { clearTimeout(timer); timer = null; }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(i); start(); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); tabs[(i + 1) % tabs.length].focus(); show((i + 1) % tabs.length); start(); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); tabs[(i - 1 + tabs.length) % tabs.length].focus(); show((i - 1 + tabs.length) % tabs.length); start(); }
    });
  });
  xp.addEventListener("mouseenter", function () { xp.classList.add("is-paused"); stop(); });
  xp.addEventListener("mouseleave", function () { xp.classList.remove("is-paused"); start(); });
  xp.addEventListener("focusin", function () { xp.classList.add("is-paused"); stop(); });
  xp.addEventListener("focusout", function () { xp.classList.remove("is-paused"); start(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { show(cur); start(); } else stop(); }, { threshold: 0.3 }).observe(xp);
  } else { visible = true; start(); }
})();

// light parallax on photographs (a few pixels, scroll-driven, no inertia)
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var photos = document.querySelectorAll(".photo img");
  if (!photos.length) return;
  var ticking = false;
  function update() {
    var vh = window.innerHeight;
    photos.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh;   // -0.5 .. 0.5
      img.style.setProperty("--py", (p * -28).toFixed(1) + "px");
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

// hero figure count-up on load
(function () {
  var el = document.querySelector("[data-count]");
  if (!el) return;
  var end = parseInt(el.dataset.count, 10), suf = el.dataset.suffix || "";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = end.toLocaleString("en-US") + suf; return; }
  var t0 = null;
  function step(t) {
    if (!t0) t0 = t;
    var p = Math.min((t - t0) / 1400, 1), e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(end * e).toLocaleString("en-US") + suf;
    if (p < 1) requestAnimationFrame(step);
  }
  setTimeout(function () { requestAnimationFrame(step); }, 300);
})();

// Pipeline asset browser: native disclosure buttons and therapeutic-area filters.
(function () {
  var browser = document.querySelector(".pipeline-browser");
  if (!browser) return;
  var rows = browser.querySelectorAll(".pipe__row");
  var filters = browser.querySelectorAll(".filters button");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var animations = new WeakMap();
  function setExpanded(row, open, immediate) {
    var button = row.querySelector(".pipe__toggle");
    var sheet = document.getElementById(button.getAttribute("aria-controls"));
    var reveal = sheet.querySelector(".pipe__reveal");
    var previous = animations.get(row);
    if (!immediate && !previous && (button.getAttribute("aria-expanded") === "true") === open) return;

    // Start from the current frame so rapid clicks reverse smoothly.
    var height = sheet.hidden ? 0 : reveal.getBoundingClientRect().height;
    var opacity = sheet.hidden ? 0 : parseFloat(getComputedStyle(reveal).opacity);
    if (previous) { previous.onfinish = null; previous.cancel(); animations.delete(row); }
    row.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", open);
    if (!open && sheet.contains(document.activeElement)) button.focus({ preventScroll: true });
    sheet.inert = !open;
    if (immediate || reducedMotion.matches || !reveal.animate) { sheet.hidden = !open; return; }

    sheet.hidden = false;
    var animation = reveal.animate([
      { height: height + "px", opacity: opacity },
      { height: (open ? reveal.scrollHeight : 0) + "px", opacity: open ? 1 : 0 }
    ], { duration: open ? 380 : 260, easing: "cubic-bezier(.22, 1, .36, 1)" });
    animations.set(row, animation);
    animation.onfinish = function () {
      if (animations.get(row) !== animation) return;
      sheet.hidden = !open;
      animations.delete(row);
    };
  }
  function closeAll(immediate) {
    rows.forEach(function (row) { setExpanded(row, false, immediate); });
  }
  rows.forEach(function (row) {
    var button = row.querySelector(".pipe__toggle");
    button.addEventListener("click", function () {
      var open = button.getAttribute("aria-expanded") !== "true";
      rows.forEach(function (other) { if (other !== row) setExpanded(other, false); });
      setExpanded(row, open);
    });
    row.addEventListener("click", function (event) {
      if (event.target.closest("button, a") || window.getSelection().toString()) return;
      button.click();
    });
  });
  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      closeAll(true);
      var area = button.dataset.f, count = 0;
      filters.forEach(function (filter) {
        filter.classList.toggle("is-on", filter === button);
        filter.setAttribute("aria-pressed", filter === button);
      });
      browser.querySelectorAll(".pipe__area").forEach(function (group) {
        group.hidden = area !== "all" && group.dataset.area !== area;
        if (!group.hidden) count += group.querySelectorAll(".pipe__row").length;
      });
      var pc = browser.querySelector(".pipe__count"); if (pc) pc.textContent = "Showing " + count + " programmes";
    });
  });
  browser.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    var openButton = browser.querySelector('.pipe__toggle[aria-expanded="true"]');
    if (openButton) { closeAll(); openButton.focus(); }
  });
})();

// profile tabs: keep the selected tab in view on narrow screens
(function () {
  document.querySelectorAll(".tabs button").forEach(function (t) {
    t.addEventListener("click", function () { t.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); });
  });
})();

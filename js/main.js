/* MaxiMind — interactions */
(() => {
  "use strict";

  /* ======================================================
     CONFIGURATION — à compléter
     whatsapp : numéro au format international, sans + ni espaces
                (ex. "221771234567"). Laissez vide : WhatsApp
                proposera de choisir le contact.
     ====================================================== */
  const CONFIG = {
    whatsapp: "",
    academyDate: "2027-01-09T09:00:00Z", // Dakar = UTC+0
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const waLink = (text) =>
    `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

  /* ---------- Année ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Nav : état, masquage, lien actif ---------- */
  const nav = $("#nav");
  const progress = $(".scroll-progress") || document.createElement("i");
  const mobileBar = $(".mobile-bar");
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("scrolled", y > 30);
    nav.classList.toggle("hide", y > lastY && y > 600 && !menuOpen);
    lastY = y;
    const h = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    mobileBar.classList.toggle("show", y > innerHeight * 0.8);
    updateMethod();
  };
  addEventListener("scroll", onScroll, { passive: true });

  const links = $$(".nav-links a");
  const spy = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) =>
          a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id)
        );
      }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  [].forEach((id) => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });

  /* ---------- Menu mobile ---------- */
  const burger = $(".burger");
  const menu = $("#mobileMenu");
  let menuOpen = false;
  const setMenu = (open) => {
    menuOpen = open;
    burger.setAttribute("aria-expanded", open);
    menu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => setMenu(!menuOpen));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------- Apparitions au défilement ---------- */
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach((el, i) => {
    // léger décalage en cascade pour les éléments voisins
    const sib = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.transitionDelay = `${Math.min(sib.indexOf(el), 5) * 70}ms`;
    io.observe(el);
  });

  /* ---------- Hero : titre, puces, mots ---------- */
  $$(".hero-title").forEach((h) => requestAnimationFrame(() => h.classList.add("in")));
  $$(".chip").forEach((c, i) => setTimeout(() => c.classList.add("show"), 1600 + i * 600));

  const words = ["faire vendre.", "capter l'attention.", "créer le désir.", "faire vendre."];
  const rot = $(".rot-word");
  let wi = 0;
  if (!reduced && rot)
    setInterval(() => {
      rot.classList.add("out");
      setTimeout(() => {
        wi = (wi + 1) % words.length;
        rot.textContent = words[wi];
        rot.classList.remove("out");
      }, 420);
    }, 2600);

  /* ---------- Réseau neuronal (canvas) ---------- */
  function neural(canvas, density = 1) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w, h, dpr, pts = [], visible = true, raf;
    const mouse = { x: -9999, y: -9999 };
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, (w * h) / 16000) * density);
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.8,
        g: Math.random() < 0.18,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const max = 140;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
          if (d < 180) { p.x += dx * 0.006; p.y += dy * 0.006; }
        }
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < max) {
            const a = (1 - d / max) * 0.35;
            ctx.strokeStyle = p.g || q.g ? `rgba(108,76,245,${a})` : `rgba(0,194,168,${a})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        const md = Math.hypot(mouse.x - p.x, mouse.y - p.y);
        if (md < 200) {
          ctx.strokeStyle = `rgba(108,76,245,${(1 - md / 200) * 0.5})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = p.g ? "#6C4CF5" : "#00C2A8";
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = p.g ? 10 : 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    };
    size();
    draw();
    addEventListener("resize", () => { size(); if (reduced) draw(); });
    const host = canvas.parentElement;
    host.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    host.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    }).observe(canvas);
  }
  neural($("#neural"));
  neural($("#neural2"), 0.7);

  /* ---------- Halo du curseur + parallaxe + boutons magnétiques ---------- */
  if (finePointer && !reduced) {
    if (false) $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = `translate(${x * 0.18}px,${y * 0.3}px)`;
      });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });

    // inclinaison 3D des créations
    $$(".g-item").forEach((g) => {
      g.addEventListener("pointermove", (e) => {
        const r = g.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        g.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
      });
      g.addEventListener("pointerleave", () => (g.style.transform = ""));
    });
  }

  /* ---------- Cartes « problème » (tactile) ---------- */
  $$(".pain").forEach((p) => p.addEventListener("click", () => p.classList.toggle("flip")));

  /* ---------- Comparateur Plaire / Vendre ---------- */
  const cmp = $("#compare");
  const handle = $("#handle");
  if (cmp) {
  const setPos = (pct) => {
    pct = Math.max(0, Math.min(100, pct));
    cmp.style.setProperty("--pos", pct + "%");
    handle.setAttribute("aria-valuenow", Math.round(pct));
  };
  let dragging = false, touched = false;
  const fromEvent = (e) => {
    const r = cmp.getBoundingClientRect();
    setPos(((e.clientX - r.left) / r.width) * 100);
  };
  cmp.addEventListener("pointerdown", (e) => {
    dragging = touched = true;
    cmp.setPointerCapture(e.pointerId);
    fromEvent(e);
  });
  cmp.addEventListener("pointermove", (e) => dragging && fromEvent(e));
  cmp.addEventListener("pointerup", () => (dragging = false));
  cmp.addEventListener("pointercancel", () => (dragging = false));
  handle.addEventListener("keydown", (e) => {
    const cur = parseFloat(handle.getAttribute("aria-valuenow"));
    if (e.key === "ArrowLeft") { setPos(cur - 5); touched = true; e.preventDefault(); }
    if (e.key === "ArrowRight") { setPos(cur + 5); touched = true; e.preventDefault(); }
  });
  // démo automatique pour inviter à l'interaction
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting || reduced) return;
    obs.disconnect();
    const seq = [[50, 15], [15, 85], [85, 50]];
    let k = 0;
    const run = () => {
      if (touched || k >= seq.length) return;
      const [a, b] = seq[k++];
      const t0 = performance.now(), dur = 900;
      const step = (t) => {
        if (touched) return;
        const p = Math.min(1, (t - t0) / dur);
        const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        setPos(a + (b - a) * ease);
        p < 1 ? requestAnimationFrame(step) : setTimeout(run, 250);
      };
      requestAnimationFrame(step);
    };
    setTimeout(run, 500);
  }, { threshold: 0.5 }).observe(cmp);
  }


  /* ---------- Studio IA (démo) ---------- */
  const SECTORS = {
    cosmetique: {
      label: "Cosmétique", c1: "#FFD23F", c2: "#FFE1EE", bg1: "#FF4F8B", bg2: "#A3166B",
      product: "sérum éclat", benefit: "Une peau qui <em>brille</em>, naturellement.",
      price: [15000, 11900], tags: "#beaute #skincare #dakar #glow",
      abonne: "3 erreurs qui <em>ternissent</em> votre peau.",
      event: "Atelier beauté : <em>votre routine</em> en 1 h.",
    },
    restaurant: {
      label: "Restaurant", c1: "#FFE066", c2: "#FFF1D6", bg1: "#FF6B2C", bg2: "#B8320A",
      product: "menu thiéboudiène", benefit: "Le vrai goût de <em>chez nous</em>, livré chaud.",
      price: [5000, 3900], tags: "#dakarfood #thieb #livraison #miam",
      abonne: "La recette que <em>tout Dakar</em> nous demande.",
      event: "Soirée dibi : <em>samedi, on vous attend.</em>",
    },
    mode: {
      label: "Mode", c1: "#FFD23F", c2: "#B5FFF2", bg1: "#8B5CF6", bg2: "#4527C9",
      product: "collection wax", benefit: "Votre tenue de fête, <em>livrée en 24 h.</em>",
      price: [25000, 19900], tags: "#modeafricaine #wax #dakar #tabaski",
      abonne: "Comment porter le wax <em>au bureau.</em>",
      event: "Vente privée : <em>-30 % ce samedi.</em>",
    },
    ecole: {
      label: "École", c1: "#FFD23F", c2: "#DDE8FF", bg1: "#2F7BFF", bg2: "#0B3FB0",
      product: "inscription", benefit: "Leur avenir commence <em>à la rentrée.</em>",
      price: [100000, 75000], tags: "#education #rentree #dakar #ecole",
      abonne: "5 conseils pour <em>réussir son année.</em>",
      event: "Portes ouvertes : <em>venez nous rencontrer.</em>",
    },
    clinique: {
      label: "Clinique", c1: "#FFE066", c2: "#E0FFF8", bg1: "#00B39B", bg2: "#00685A",
      product: "bilan de santé", benefit: "Votre santé, <em>sans attendre.</em>",
      price: [45000, 35000], tags: "#sante #prevention #dakar #bienetre",
      abonne: "Les 4 signes à <em>ne jamais ignorer.</em>",
      event: "Journée dépistage <em>gratuite</em> ce samedi.",
    },
    immobilier: {
      label: "Immobilier", c1: "#FFC93C", c2: "#B5FFF2", bg1: "#2E2E66", bg2: "#14142B",
      product: "appartement F3", benefit: "Votre F3 aux Almadies, <em>clé en main.</em>",
      price: [0, 0], tags: "#immobilier #dakar #almadies #investir",
      abonne: "Acheter à Dakar : <em>les 3 pièges</em> à éviter.",
      event: "Visite privée : <em>samedi, 10 h.</em>",
    },
  };
  const fmt = (n) => n.toLocaleString("fr-FR").replace(/ | /g, " ");

  function compose({ sector, goal, tone, brand }) {
    const s = SECTORS[sector];
    const b = brand || "Votre marque";
    const handle = (brand || "votre_marque").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "votre_marque";
    const local = tone === "local", fun = tone === "fun";
    let kicker, title, offer, cta, tag, caption, levers;

    if (goal === "vendre") {
      tag = "Offre limitée";
      kicker = local ? "Dalal ak jamm" : fun ? "Ça part vite 🔥" : "Édition limitée";
      title = s.benefit;
      offer = s.price[0]
        ? `<s>${fmt(s.price[0])}</s> <b>${fmt(s.price[1])} FCFA</b> · jusqu'à dimanche`
        : `<b>Dès 15 % d'apport</b> · paiement échelonné`;
      cta = "Commander sur WhatsApp →";
      caption = [
        fun ? `Alerte bonne affaire 🚨` : local ? `Ñëwleen ! 👋🏾` : `Ce week-end seulement.`,
        `${b} vous offre notre ${s.product} ${s.price[0] ? `à ${fmt(s.price[1])} FCFA au lieu de ${fmt(s.price[0])}` : "avec un accompagnement de A à Z"}.`,
        `⏳ Offre valable jusqu'à dimanche, dans la limite des stocks.`,
        `📲 Écrivez-nous sur WhatsApp : on vous répond en 5 minutes. Paiement Wave ou Orange Money.`,
        local ? `Jërëjëf ci seen kolere 🙏🏾` : "",
        s.tags + " #promo",
      ];
      levers = ["Ancrage prix", "Urgence", "Rareté", "Bénéfice clair", "CTA unique"];
    } else if (goal === "abonnes") {
      tag = "À enregistrer";
      kicker = local ? "Xamal sa bopp" : fun ? "Tu savais ? 🤯" : "Conseil d'expert";
      title = s.abonne;
      offer = `Swipez →  et enregistrez ce post.`;
      cta = `Suivre @${handle}`;
      caption = [
        fun ? `Personne ne vous le dit, alors on le fait 👀` : local ? `Waaw, dañuy wax dëgg 👀` : `Ce que les experts savent, et que peu partagent.`,
        `Dans ce carrousel : l'essentiel en 30 secondes, par ${b}.`,
        `💾 Enregistrez-le pour plus tard.`,
        `👉 Abonnez-vous : un conseil utile chaque semaine.`,
        `Et vous, vous en étiez où ? Dites-le en commentaire 👇🏾`,
        s.tags,
      ];
      levers = ["Curiosité", "Autorité", "Réciprocité", "Engagement", "Appartenance"];
    } else {
      tag = "Places limitées";
      kicker = local ? "Ñëwleen !" : fun ? "On se voit ? 🎉" : "Événement";
      title = s.event;
      offer = `<b>Samedi · 10 h</b> · Dakar · inscription gratuite`;
      cta = "Je réserve ma place →";
      caption = [
        fun ? `On organise un truc, et vous êtes invités 🎉` : local ? `Ñëwleen, ñu bokk ! 🤝🏾` : `Vous êtes invité.`,
        `${b} vous ouvre ses portes ce samedi à 10 h.`,
        `🎟️ Seulement 30 places : réservez maintenant sur WhatsApp.`,
        `👥 Venez avec un proche, c'est encore mieux.`,
        `📍 Dakar · adresse envoyée à l'inscription`,
        s.tags + " #evenement",
      ];
      levers = ["Rareté", "Peur de manquer", "Preuve sociale", "Engagement", "CTA unique"];
    }
    return { s, b, handle, kicker, title, offer, cta, tag, caption: caption.filter(Boolean).join("\n"), levers };
  }

  if ($("#studioForm")) {
  const form = $("#studioForm");
  const state = { sector: "cosmetique", goal: "vendre", tone: "pro" };
  $$(".chips", form).forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip-opt");
      if (!btn) return;
      $$(".chip-opt", group).forEach((b) => b.classList.toggle("on", b === btn));
      state[group.dataset.name] = btn.dataset.v;
    });
  });

  const poster = $("#poster");
  const capEl = $("#caption");
  const steps = $$(".step-line");
  const result = $("#result");
  let typing = null, running = false, layout = 1;

  function render(out, animate = true) {
    const { s } = out;
    poster.style.setProperty("--c1", s.c1);
    poster.style.setProperty("--c2", s.c2);
    poster.style.setProperty("--bg1", s.bg1);
    poster.style.setProperty("--bg2", s.bg2);
    poster.classList.remove("l1", "l2", "l3", "pop");
    layout = (layout % 3) + 1;
    poster.classList.add("l" + layout);
    $("#pBrand").textContent = out.b;
    $("#pTag").textContent = out.tag;
    $("#pKicker").textContent = out.kicker;
    $("#pTitle").innerHTML = out.title;
    $("#pOffer").innerHTML = out.offer;
    $("#pCta").textContent = out.cta;
    $("#cHandle").textContent = out.handle;
    void poster.offsetWidth;
    poster.classList.add("pop");

    const chips = $("#leverChips");
    chips.innerHTML = "";
    out.levers.forEach((l, i) => {
      const sp = document.createElement("span");
      sp.textContent = "⚡ " + l;
      sp.style.animationDelay = (animate ? 0.9 : 0) + i * 0.12 + "s";
      chips.appendChild(sp);
    });

    clearInterval(typing);
    if (!animate || reduced) { capEl.textContent = out.caption; return; }
    let i = 0;
    const txt = out.caption;
    capEl.innerHTML = '<span class="cur"></span>';
    typing = setInterval(() => {
      i += 2;
      capEl.textContent = txt.slice(0, i);
      capEl.insertAdjacentHTML("beforeend", '<span class="cur"></span>');
      if (i >= txt.length) { clearInterval(typing); capEl.textContent = txt; }
    }, 18);
  }

  function generate() {
    if (running) return;
    running = true;
    const out = compose({ ...state, brand: $("#brandName").value.trim() });
    result.classList.add("loading");
    steps.forEach((s) => s.classList.remove("run", "done"));
    const T = reduced ? 0 : 420;
    steps.forEach((s, i) => {
      setTimeout(() => s.classList.add("run"), i * T);
      setTimeout(() => { s.classList.remove("run"); s.classList.add("done"); }, (i + 1) * T);
    });
    setTimeout(() => {
      result.classList.remove("loading");
      render(out);
      running = false;
      const sCta = $("#studioCta");
      sCta.dataset.offer = `Campagne ${SECTORS[state.sector].label} (vu dans le Studio IA)`;
    }, steps.length * T + 80);
  }
  $("#generate").addEventListener("click", generate);
  render(compose({ ...state, brand: "" }), false);
  steps.forEach((s) => s.classList.add("done"));
  }


  /* ---------- Visionneuse des créations ---------- */
  const items = $$("[data-lb]");
  const lb = $("#lightbox");
  const lbImg = $("img", lb);
  const lbCap = $(".lb-cap", lb);
  let cur = 0;
  const show = (idx) => {
    cur = (idx + items.length) % items.length;
    const img = $("img", items[cur]);
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = items[cur].dataset.cap || "";
  };
  const openLb = (idx) => {
    if (!items.length) return;
    show(idx);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    if (window.__lenis) window.__lenis.stop();
    $(".lb-close", lb).focus();
  };
  const closeLb = () => {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (window.__lenis) window.__lenis.start();
  };
  $(".lb-close", lb).addEventListener("click", closeLb);
  $(".prev", lb).addEventListener("click", () => show(cur - 1));
  $(".next", lb).addEventListener("click", () => show(cur + 1));
  lb.addEventListener("click", (e) => e.target === lb && closeLb());
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") show(cur - 1);
    if (e.key === "ArrowRight") show(cur + 1);
  });

  /* ---------- Méthode : ligne de progression ---------- */
  const method = $("#method");
  const fill = $("#methodFill");
  const mSteps = $$(".m-step");
  function updateMethod() {
    if (!method) return;
    const r = method.getBoundingClientRect();
    const vertical = innerWidth <= 1080;
    const p = Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / (r.height * (vertical ? 1 : 0.9) + 1)));
    fill.style.transform = vertical ? `scaleY(${p})` : `scaleX(${p})`;
    mSteps.forEach((s, i) => s.classList.toggle("lit", p >= i / (mSteps.length - 1) - 0.02));
  }

  /* ---------- Tarifs : bascule ---------- */
  const toggle = $(".toggle");
  if (toggle) {
  const pill = $(".toggle-pill");
  const tBtns = $$("button", toggle);
  const placePill = (btn) => {
    pill.style.width = btn.offsetWidth + "px";
    pill.style.transform = `translateX(${btn.offsetLeft - 6}px)`;
  };
  tBtns.forEach((b) =>
    b.addEventListener("click", () => {
      tBtns.forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
      placePill(b);
      $$(".pricing").forEach((g) => {
        const on = g.dataset.group === b.dataset.t;
        g.hidden = !on;
        if (on) {
          $$(".reveal", g).forEach((r) => r.classList.add("in"));
          g.classList.remove("swap"); void g.offsetWidth; g.classList.add("swap");
        }
      });
    })
  );
  const initPill = () => placePill($("button.on", toggle));
  document.fonts ? document.fonts.ready.then(initPill) : initPill();
  addEventListener("resize", initPill);
  }


  /* ---------- Compte à rebours ---------- */
  const cd = $("#countdown");
  const target = new Date(CONFIG.academyDate).getTime();
  if (cd) {
  const units = { d: $('[data-u="d"]', cd), h: $('[data-u="h"]', cd), m: $('[data-u="m"]', cd), s: $('[data-u="s"]', cd) };
  const tick = () => {
    let diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    units.d.textContent = String(d).padStart(2, "0");
    units.h.textContent = String(h).padStart(2, "0");
    units.m.textContent = String(m).padStart(2, "0");
    units.s.textContent = String(s).padStart(2, "0");
  };
  tick();
  setInterval(tick, 1000);
  }


  /* ---------- Liens « offre » → pré-remplissage du formulaire ---------- */
  const need = $("#needSelect");
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-offer]");
    if (!a || !need) return;
    const val = a.dataset.offer;
    let opt = [...need.options].find((o) => o.value === val || o.text === val);
    if (!opt) { opt = new Option(val, val); need.add(opt, 0); }
    need.value = opt.value;
    need.animate([{ borderColor: "#6C4CF5", boxShadow: "0 0 0 4px rgba(108,76,245,.3)" }, { boxShadow: "0 0 0 0 rgba(108,76,245,0)" }], { duration: 1600, delay: 600 });
  });

  if (need) {
    const q = new URLSearchParams(location.search).get("offre");
    if (q) {
      let opt = [...need.options].find((o) => o.value === q || o.text === q);
      if (!opt) { opt = new Option(q, q); need.add(opt, 0); }
      need.value = opt.value;
    }
  }

  /* ---------- Formulaire → WhatsApp ---------- */
  const cForm = $("#contactForm");
  if (cForm) {
  cForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(cForm);
    const name = (f.get("name") || "").trim();
    const nameInput = cForm.elements.name;
    if (!name) {
      nameInput.classList.add("invalid");
      nameInput.focus();
      nameInput.placeholder = "Votre prénom, s'il vous plaît";
      return;
    }
    nameInput.classList.remove("invalid");
    const company = (f.get("company") || "").trim();
    const msg = (f.get("msg") || "").trim();
    const text =
      `Bonjour MaxiMind ! Je m'appelle ${name}` +
      (company ? ` (${company})` : "") +
      `.\nJe suis intéressé(e) par : ${f.get("need")}.` +
      (msg ? `\n\n${msg}` : "") +
      `\n\n(Envoyé depuis le site MaxiMind)`;
    window.open(waLink(text), "_blank", "noopener");
  });
  }

  $$(".wa-link").forEach((a) => {
    a.href = waLink("Bonjour MaxiMind ! J'aimerais parler de mon projet.");
    a.target = "_blank";
    a.rel = "noopener";
  });

  /* =========== V2 : compteurs, bento, eye-tracking =========== */

  // Compteurs animés
  const countIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    countIO.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    const t0 = performance.now(), dur = reduced ? 0 : 1600;
    const step = (t) => {
      const p = dur ? Math.min(1, (t - t0) / dur) : 1;
      el.textContent = pre + Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  // Lumière qui suit le curseur sur les tuiles + inclinaison
  $$(".tile").forEach((t) => {
    t.addEventListener("pointermove", (e) => {
      const r = t.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      t.style.setProperty("--mx", x * 100 + "%");
      t.style.setProperty("--my", y * 100 + "%");
      if (finePointer && !reduced) t.style.transform = `perspective(1000px) rotateY(${(x - 0.5) * 5}deg) rotateX(${(0.5 - y) * 5}deg)`;
    });
    t.addEventListener("pointerleave", () => (t.style.transform = ""));
  });

  // Boucles des tuiles, actives seulement quand la section est visible
  const loops = [];
  const every = (fn, ms) => loops.push({ fn, ms, id: null });
  const startLoops = () => loops.forEach((l) => { if (!l.id) { l.fn(); l.id = setInterval(l.fn, l.ms); } });
  const stopLoops = () => loops.forEach((l) => { clearInterval(l.id); l.id = null; });

  // Sous-titres vidéo
  const subs = ["Tourné à Dakar.", "Monté pour TikTok et Reels.", "Sous-titré en français et en wolof.", "Pensé pour une cible précise."];
  let si = 0;
  every(() => { $("#plSub").textContent = subs[si++ % subs.length]; }, 2000);

  // Notifications sociales
  const NOTIFS = [
    ["💬", "#00A88F", "Nouveau message", "« C'est dispo en taille M ? »"],
    ["🛒", "#FF6B2C", "Nouvelle commande", "via WhatsApp Business"],
    ["❤️", "#E86A92", "Votre Reel décolle", "partagé dans les statuts"],
    ["➕", "#6C4CF5", "Nouvel abonné", "qui suit aussi vos concurrents"],
    ["⭐", "#E0A100", "Nouvel avis 5 étoiles", "« Service rapide, merci ! »"],
  ];
  const notifBox = $("#notifs");
  let ni = 0;
  every(() => {
    const [ic, col, t, s] = NOTIFS[ni++ % NOTIFS.length];
    const n = document.createElement("div");
    n.className = "notif";
    n.innerHTML = `<span class="ni" style="background:${col}22;color:${col}">${ic}</span><span><b>${t}</b><small>${s}</small></span>`;
    n.style.transform = "translateY(-20px)";
    n.style.opacity = 0;
    notifBox.prepend(n);
    [...notifBox.children].forEach((c, i) => {
      if (i > 3) { notifBox.removeChild(c); return; }
      requestAnimationFrame(() => {
        c.style.transform = `translateY(${i * 54}px) scale(${1 - i * 0.04})`;
        c.style.opacity = i > 2 ? 0 : 1 - i * 0.25;
      });
    });
  }, 1700);

  // Paiement Wave / Orange Money
  const co = $("#checkout");

  // Prompt R-C-T-F tapé en direct
  const PROMPTS = [
    "<b>Rôle :</b> tu es community manager à Dakar.\n<b>Contexte :</b> boutique de wax, cible 25-40 ans.\n<b>Tâche :</b> écris 5 posts pour la Korité.\n<b>Format :</b> 3 lignes + 1 appel à l'action.",
    "<b>Rôle :</b> tu es assistant commercial.\n<b>Contexte :</b> PME de BTP, client hésitant.\n<b>Tâche :</b> rédige une relance polie.\n<b>Format :</b> email de 80 mots maximum.",
  ];
  const pEl = $("#promptType");
  let pi = 0, pTimer = null;
  const typePrompt = () => {
    clearInterval(pTimer);
    const full = PROMPTS[pi++ % PROMPTS.length];
    const plainLen = full.replace(/<[^>]+>/g, "").length;
    let k = 0;
    pTimer = setInterval(() => {
      k += 2;
      let out = "", seen = 0;
      for (const part of full.split(/(<[^>]+>)/)) {
        if (part.startsWith("<")) { out += part; continue; }
        if (seen >= k) break;
        out += part.slice(0, k - seen);
        seen += part.length;
      }
      pEl.innerHTML = out.replace(/\n/g, "<br>") + '<span class="cur"></span>';
      if (k >= plainLen) clearInterval(pTimer);
    }, 35);
  };
  every(typePrompt, 9000);

  const bento = $(".bento-section");
  if (bento) new IntersectionObserver(([e]) => (e.isIntersecting && !reduced ? startLoops() : stopLoops()), { threshold: 0.1 }).observe(bento);
  if (reduced && bento) loops.forEach((l) => l.fn());

  // Eye-tracking : carte de chaleur simulée
  const stage = $("#heatStage");
  const hc = $("#heatCanvas");
  const HOT = [ // x, y (en % de l'image), rayon (% largeur), intensité
    [32, 20, 26, 1], [58, 24, 18, 0.7], [50, 48, 22, 0.75], [30, 40, 12, 0.45],
    [24, 88, 17, 0.85], [72, 88, 16, 0.95], [12, 5, 8, 0.35], [50, 95, 8, 0.2],
  ];
  const drawHeat = (progress = 1) => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w) return;
    hc.width = w; hc.height = h;
    const ctx = hc.getContext("2d");
    const off = document.createElement("canvas");
    off.width = w; off.height = h;
    const o = off.getContext("2d");
    HOT.forEach(([x, y, r, a], i) => {
      const p = Math.max(0, Math.min(1, progress * HOT.length - i * 0.6));
      if (!p) return;
      const R = (r / 100) * w * (0.6 + 0.4 * p);
      const cx = (x / 100) * w, cy = (y / 100) * h;
      const g = o.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, `rgba(0,0,0,${a * p})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      o.fillStyle = g;
      o.fillRect(0, 0, w, h);
    });
    const img = o.getImageData(0, 0, w, h), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.min(1, (d[i + 3] / 255) * 1.4);
      if (v < 0.04) { d[i + 3] = 0; continue; }
      let r, g, b;
      if (v < 0.35) { r = 0; g = 120 + v * 380; b = 255 - v * 300; }
      else if (v < 0.65) { r = (v - 0.35) * 850; g = 255; b = 0; }
      else { r = 255; g = 255 - (v - 0.65) * 730; b = 0; }
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 90 + v * 140;
    }
    ctx.putImageData(img, 0, 0);
  };
  const playHeat = () => {
    stage.classList.remove("scanning"); void stage.offsetWidth; stage.classList.add("scanning");
    if (reduced) return drawHeat(1);
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 1800);
      drawHeat(p);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (stage) {
    const himg = $("img", stage);
    new IntersectionObserver(([e], obs) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      !himg || himg.complete ? playHeat() : himg.addEventListener("load", playHeat, { once: true });
    }, { threshold: 0.4 }).observe(stage);
    addEventListener("resize", () => drawHeat(1));
    $$(".heat-toggle button").forEach((b) => b.addEventListener("click", () => {
      $$(".heat-toggle button").forEach((x) => x.classList.toggle("on", x === b));
      stage.classList.remove("path", "off");
      if (b.dataset.h !== "heat") stage.classList.add(b.dataset.h);
      else playHeat();
    }));
  }

  /* =========== Objets réalistes et dynamiques =========== */

  // Inclinaison 3D + reflet de lumière
  $$("[data-tilt3d]").forEach((el) => {
    return; // minimaliste : pas d'inclinaison
    const max = el.dataset.tilt3d === "soft" ? 4 : 9;
    if (!finePointer || reduced) return;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add("tilting");
      el.style.transform = `perspective(900px) rotateY(${(x - 0.5) * max * 2}deg) rotateX(${(0.5 - y) * max * 2}deg)`;
      el.style.setProperty("--gx", x * 100 + "%");
      el.style.setProperty("--gy", y * 100 + "%");
    });
    el.addEventListener("pointerleave", () => {
      el.classList.remove("tilting");
      el.style.transform = "";
    });
  });

  // M en relief : couches empilées qui tournent avec la souris (ou l'inclinaison du téléphone)
  const stack = $("#m3dStack");
  if (stack) {
    const LAYERS = 14;
    for (let i = LAYERS - 1; i >= 0; i--) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 44 36");
      svg.setAttribute("class", i === 0 ? "m-front" : "m-side");
      svg.style.transform = `translateZ(${-i * 1.6}px)`;
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", i === 0 ? "#logo-m" : "#logo-m-side");
      svg.appendChild(use);
      stack.appendChild(svg);
    }
    const disc = $(".core-disc");
    let tx = 0, ty = 0, cx = 0, cy = 0, pointerAt = 0;
    const hero = $(".hero");
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      pointerAt = performance.now();
    });
    addEventListener("deviceorientation", (e) => {
      if (e.gamma == null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 30));
      ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      pointerAt = performance.now();
    });
    let heroVisible = true;
    new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe(hero);
    (function spin(t) {
      if (heroVisible) {
        const idle = performance.now() - pointerAt > 2500;
        const gx = idle ? Math.sin(t / 1600) * 0.75 : tx;
        const gy = idle ? Math.cos(t / 2100) * 0.3 : ty;
        cx += (gx - cx) * 0.07;
        cy += (gy - cy) * 0.07;
        stack.style.transform = `rotateY(${cx * 32}deg) rotateX(${-cy * 18}deg)`;
        disc.style.setProperty("--rx", (cx * 10).toFixed(2));
        disc.style.setProperty("--ry", (cy * 6).toFixed(2));
      }
      if (!reduced) requestAnimationFrame(spin);
    })(0);

    // profondeur des notifications
    const chipsD = $$(".pulse-stage .chip");
    hero.addEventListener("pointermove", () => {
      chipsD.forEach((c) => {
        const d = +c.dataset.depth || 1;
        c.style.setProperty("--px", (-tx * 10 * d).toFixed(1) + "px");
        c.style.setProperty("--py", (-ty * 8 * d).toFixed(1) + "px");
      });
    });
  }

  // Vidéo : timecode, onde audio, lecture / pause
  const player = $(".player");
  if (player) {
    const bars = $("#waveBars");
    for (let i = 0; i < 36; i++) {
      const b = document.createElement("i");
      b.style.setProperty("--d", (0.35 + Math.random() * 0.6).toFixed(2) + "s");
      b.style.setProperty("--dl", (-Math.random()).toFixed(2) + "s");
      b.style.setProperty("--h", (0.35 + Math.random() * 0.65).toFixed(2));
      bars.appendChild(b);
    }
    const tc = $("#tc"), btn = $("#plPlay");
    let frames = 0;
    setInterval(() => {
      if (player.classList.contains("paused")) return;
      frames = (frames + 1) % (30 * 25);
      const sec = Math.floor(frames / 25), f = frames % 25;
      tc.textContent = `00:${String(sec).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
    }, 40);
    btn.addEventListener("click", () => {
      const p = player.classList.toggle("paused");
      btn.textContent = p ? "▶" : "❚❚";
      btn.setAttribute("aria-label", p ? "Lecture" : "Pause");
    });
  }

  // Neuro : les valeurs respirent
  const meters = $$(".meter[data-base]");
  setInterval(() => {
    if (document.hidden) return;
    meters.forEach((m) => {
      const v = Math.max(55, Math.min(99, +m.dataset.base + Math.round((Math.random() - 0.5) * 12)));
      $("em", m).textContent = v + " %";
      $("i", m).style.setProperty("--v", v + "%");
    });
  }, 1400);

  // Téléphone : heure réelle à Dakar
  const phTime = $("#phTime");
  const setTime = () => {
    if (phTime) phTime.textContent = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Dakar" });
  };
  setTime();
  setInterval(setTime, 30000);

  // Boutique : le curseur clique, paiement reçu, confettis
  const shop = $("#checkout");
  if (shop) {
    const COLORS = ["#6C4CF5", "#00C2A8", "#FFC93C", "#FF6B2C", "#FF4F8B"];
    const confetti = () => {
      for (let i = 0; i < 16; i++) {
        const c = document.createElement("span");
        c.className = "confetti";
        c.style.background = COLORS[i % COLORS.length];
        c.style.setProperty("--x", (Math.random() - 0.5) * 180 + "px");
        c.style.setProperty("--y", -(30 + Math.random() * 90) + "px");
        c.style.setProperty("--r", Math.random() * 540 + "deg");
        shop.appendChild(c);
        setTimeout(() => shop.removeChild(c), 1000);
      }
    };
    every(() => {
      shop.classList.remove("demo", "paid");
      void shop.offsetWidth;
      shop.classList.add("demo");
      setTimeout(() => { shop.classList.add("paid"); confetti(); }, 1600);
      setTimeout(() => shop.classList.remove("paid"), 3400);
    }, 4200);
  }

  // Courbe : un nouveau message arrive
  const chart = $(".chart");
  if (chart) every(() => {
    const p = document.createElement("span");
    p.className = "ch-plus";
    p.textContent = "+1";
    chart.appendChild(p);
    setTimeout(() => chart.removeChild(p), 1400);
  }, 2200);

  // Eye-tracking : le regard parcourt le visuel
  const gStage = $("#heatStage"), gDot = $("#gazeDot");
  if (gStage && gDot && !reduced) {
    const PTS = [[30, 20], [54, 23], [50, 46], [40, 52], [24, 88], [72, 88], [68, 86]];
    let gi = 0, gx = 50, gy = 50, running = false, timer;
    const place = (x, y) => { gDot.style.left = x + "%"; gDot.style.top = y + "%"; };
    const trail = (x, y) => {
      const t = document.createElement("span");
      t.className = "gaze-trail";
      t.style.left = x + "%"; t.style.top = y + "%";
      gStage.appendChild(t);
      setTimeout(() => gStage.removeChild(t), 1200);
    };
    const hop = () => {
      if (!running) return;
      const [nx, ny] = PTS[gi++ % PTS.length];
      const sx = gx, sy = gy, t0 = performance.now(), dur = 260;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        gx = sx + (nx - sx) * e; gy = sy + (ny - sy) * e;
        place(gx, gy);
        if (p < 1) requestAnimationFrame(step);
        else { trail(gx, gy); timer = setTimeout(hop, 450 + Math.random() * 600); }
      };
      requestAnimationFrame(step);
    };
    new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      gDot.classList.toggle("on", running);
      clearTimeout(timer);
      if (running) timer = setTimeout(hop, 1800);
    }, { threshold: 0.3 }).observe(gStage);
  }

  /* =========== Créations : mouvement 3D =========== */
  const gal = $("#gallery");
  if (gal) {
    const figs = $$(".g-item", gal);
    figs.forEach((f, i) => f.style.setProperty("--dl", (-i * 1.7).toFixed(1) + "s"));

    // apparition + ouverture des écrans
    const gio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("shown"); gio.unobserve(e.target); }
    }), { threshold: 0.2 });
    figs.forEach((f) => gio.observe(f));

    // « J'aime »
    const like = (f) => {
      const btn = $(".ig-like", f);
      if (!btn) return;
      btn.classList.add("on");
      btn.textContent = "♥";
      btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
      f.classList.remove("liked-pop"); void f.offsetWidth; f.classList.add("liked-pop");
    };
    $$(".ig-like", gal).forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      const f = b.closest(".g-item");
      if (b.classList.contains("on")) { b.classList.remove("on"); b.textContent = "♡"; }
      else like(f);
    }, true));

    // mouvement 3D : arc, défilement, souris, flottement
    let gVisible = false, px = 0, py = 0, tpx = 0, tpy = 0;
    new IntersectionObserver(([e]) => (gVisible = e.isIntersecting), { rootMargin: "100px" }).observe(gal);
    gal.addEventListener("pointermove", (e) => {
      tpx = (e.clientX / innerWidth - 0.5) * 2;
      tpy = (e.clientY / innerHeight - 0.5) * 2;
    });
    gal.addEventListener("pointerleave", () => { tpx = tpy = 0; });
    const objs = figs.map((f) => ({ f, o: $(".g-obj", f), sh: $(".g-shadow", f) }));
    if (!reduced) (function loop(t) {
      if (gVisible) {
        px += (tpx - px) * 0.06;
        py += (tpy - py) * 0.06;
        const vw = innerWidth, vh = innerHeight;
        objs.forEach(({ f, o, sh }, i) => {
          if (f.classList.contains("hidden")) return;
          const r = f.getBoundingClientRect();
          const cx = (r.left + r.width / 2) / vw - 0.5;
          const cy = (r.top + r.height / 2) / vh - 0.5;
          const ry = -cx * 34 + Math.sin(t / 1900 + i * 1.3) * 5 + px * 9;
          const rx = cy * 16 + Math.cos(t / 2300 + i) * 3 - py * 7;
          const bob = Math.sin(t / 1500 + i * 0.9) * 8;
          o.style.transform = `translateY(${bob.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
          sh.style.setProperty("--ss", (1 - bob / 40).toFixed(3));
          sh.style.setProperty("--so", (0.85 - bob / 30).toFixed(3));
        });
      }
      requestAnimationFrame(loop);
    })(0);

    // un « J'aime » de temps en temps
    if (!reduced) setInterval(() => {
      if (!gVisible || document.hidden) return;
      const phones = figs.filter((f) => !f.classList.contains("hidden") && $(".ig-like", f));
      if (phones.length) like(phones[Math.floor(Math.random() * phones.length)]);
    }, 2600);
  }

  /* =========== Tous les objets : mouvement 3D =========== */
  const AMP = { s: [10, 7, 5, 3], soft: [12, 7, 5, 4], d: [20, 12, 8, 6] }; // arc, défilement, souris, flottement
  const o3 = $$("[data-3d]").map((el, i) => ({
    el, i,
    a: AMP[el.dataset["3d"]] || AMP.d,
    edge: el.dataset.edge || "#D9D5E8",
    vis: false,
  }));
  if (o3.length && !reduced) {
    const vio = new IntersectionObserver((es) => es.forEach((e) => {
      const o = o3.find((x) => x.el === e.target);
      if (o) o.vis = e.isIntersecting;
    }), { rootMargin: "80px" });
    o3.forEach((o) => vio.observe(o.el));
    let mx = 0, my = 0, smx = 0, smy = 0;
    addEventListener("pointermove", (e) => {
      mx = (e.clientX / innerWidth - 0.5) * 2;
      my = (e.clientY / innerHeight - 0.5) * 2;
    }, { passive: true });
    (function loop3(t) {
      smx += (mx - smx) * 0.06;
      smy += (my - smy) * 0.06;
      const vw = innerWidth, vh = innerHeight;
      for (const o of o3) {
        if (!o.vis) continue;
        const r = o.el.getBoundingClientRect();
        if (!r.width) continue;
        const cx = (r.left + r.width / 2) / vw - 0.5;
        const cy = (r.top + r.height / 2) / vh - 0.5;
        const [arc, scr, mou, bobA] = o.a;
        const ry = -cx * arc * 1.6 + Math.sin(t / 2000 + o.i * 1.3) * (arc / 4) + smx * mou;
        const rx = cy * scr + Math.cos(t / 2400 + o.i) * (scr / 5) - smy * (mou * 0.8);
        const bob = Math.sin(t / 1600 + o.i * 0.9) * bobA;
        o.el.style.transform = `perspective(1100px) translateY(${bob.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        // épaisseur visible selon l'angle + ombre portée
        const sx = -Math.sin(ry * Math.PI / 180) * 1.6, sy = Math.sin(rx * Math.PI / 180) * 1.6 + 0.6;
        let sh = "";
        for (let k = 1; k <= 6; k++) sh += `${(sx * k).toFixed(1)}px ${(sy * k).toFixed(1)}px 0 0 ${o.edge},`;
        sh += `${(sx * 8).toFixed(0)}px ${(26 - bob).toFixed(0)}px 40px -18px rgba(20,20,43,.38)`;
        o.el.style.setProperty("--edge", sh);
      }
      requestAnimationFrame(loop3);
    })(0);
  }

  /* =========== Dynamisme : défilement fluide, orbite, roue =========== */
  const G = window.gsap, ST = window.ScrollTrigger;
  const motion = !!(G && ST) && !reduced;
  let lenis = null;
  if (motion) {
    G.registerPlugin(ST);
    if (window.Lenis) {
      lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
      window.__lenis = lenis;
      lenis.on("scroll", ST.update);
      G.ticker.add((t) => lenis.raf(t * 1000));
      G.ticker.lagSmoothing(0);
      document.documentElement.style.scrollBehavior = "auto";
      document.addEventListener("click", (e) => {
        const a = e.target.closest('a[href^="#"]');
        if (!a) return;
        const id = a.getAttribute("href");
        const t = id.length > 1 && document.querySelector(id);
        if (!t) return;
        e.preventDefault();
        lenis.scrollTo(id === "#top" ? 0 : t, { offset: -70, duration: 1.4, easing: (x) => 1 - Math.pow(1 - x, 4) });
      });
    }
  }
  const scrollToY = (y) => (lenis ? lenis.scrollTo(y, { duration: 1.5, easing: (x) => 1 - Math.pow(1 - x, 4) }) : scrollTo({ top: y, behavior: "smooth" }));

  // --- Roue des créations (section épinglée)
  const wStage = $("[data-stage]");
  let goTo = (i) => { const c = $("#creations"); if (c) scrollToY(c.getBoundingClientRect().top + scrollY - 70); };
  if (wStage) {
    const jars = $$(".wj", wStage), panels = $$(".panel", wStage), N = jars.length;
    const colors = wStage.dataset.colors.split(",");
    const countEl = $("[data-count-w]", wStage);
    const W = { p: 0, target: 0, active: -1, g: {} };
    const setActive = (i) => {
      if (i === W.active) return;
      W.active = i;
      panels.forEach((p, k) => {
        p.classList.toggle("is-on", k === i);
        p.classList.toggle("is-past", k < i);
        p.setAttribute("aria-hidden", String(k !== i));
      });
      jars.forEach((j, k) => j.classList.toggle("is-on", k === i));
      countEl.textContent = String(i + 1).padStart(2, "0");
    };
    if (!motion) {
      wStage.classList.add("static");
      setActive(0);
      jars.forEach((j) => j.addEventListener("click", () => openLb(+j.dataset.i)));
    } else {
      const measure = () => {
        const w = wStage.clientWidth, h = wStage.clientHeight;
        if (w < 900) {
          const size = w * 0.46, R = w * 1.05;
          W.g = { R, cx: w / 2, cy: h * 0.72 + R, a0: -Math.PI / 2, step: 0.4, size, grow: 0.35 };
        } else {
          const size = Math.min(h * 0.3, w * 0.17), R = Math.min(h * 0.85, w * 0.5);
          W.g = { R, cx: w * 0.29 - R, cy: h * 0.6, a0: 0, step: 0.62, size, grow: 0.9 };
        }
        jars.forEach((j) => (j.style.width = W.g.size + "px"));
      };
      const smooth = (x) => x * x * (3 - 2 * x);
      const render = () => {
        const g = W.g;
        W.p += (W.target - W.p) * 0.12;
        if (Math.abs(W.target - W.p) < 0.0005) W.p = W.target;
        const p = W.p;
        jars.forEach((el, i) => {
          const d = i - p;
          const a = g.a0 + d * g.step;
          const sc = 1 + g.grow * smooth(Math.max(0, 1 - Math.abs(d)));
          const x = g.cx + Math.cos(a) * g.R - g.size / 2;
          const y = g.cy + Math.sin(a) * g.R - el.offsetHeight / 2;
          el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(d * 14).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
          el.style.opacity = Math.max(0, Math.min(1, d < 0 ? 1 + d * 1.25 : 1.15 - d * 0.6)).toFixed(3);
          el.style.zIndex = 20 - Math.round(Math.abs(d) * 2);
        });
        const lo = Math.max(0, Math.min(N - 1, Math.floor(p))), hi = Math.min(N - 1, lo + 1);
        wStage.style.backgroundColor = G.utils.interpolate(colors[lo], colors[hi], p - lo);
        setActive(Math.max(0, Math.min(N - 1, Math.round(p))));
      };
      measure();
      const wst = ST.create({
        trigger: wStage, start: "top top", end: () => "+=" + (N - 1) * innerHeight * 0.72,
        pin: true, anticipatePin: 1,
        snap: { snapTo: 1 / (N - 1), duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: "power2.inOut" },
        onUpdate: (s) => (W.target = s.progress * (N - 1)),
        onRefresh: measure,
      });
      render();
      G.ticker.add(render);
      goTo = (i) => scrollToY(wst.start + (wst.end - wst.start) * (i / (N - 1)) + 1);
      $("[data-prev]", wStage).addEventListener("click", () => goTo(Math.max(0, W.active - 1)));
      $("[data-next]", wStage).addEventListener("click", () => goTo(Math.min(N - 1, W.active + 1)));
      jars.forEach((j) => j.addEventListener("click", () => (+j.dataset.i === W.active ? openLb(W.active) : goTo(+j.dataset.i))));
    }
  }

  // --- Accueil : créations en orbite autour du M
  const orbit = $("#orbit");
  if (orbit) {
    const orbsE = $$(".orb", orbit), N = orbsE.length, TAU = Math.PI * 2;
    const cap = $("#orbitCap");
    const capData = $$(".panel").map((p) => [$(".panel-name", p).textContent, $(".panel-tag", p).textContent]);
    const st = { angle: Math.PI / 2, intro: motion ? 0 : 1, open: 0, front: 0, vis: true };
    const g = {};
    const measure = () => {
      const box = orbit.parentElement, mob = innerWidth < 900;
      g.w = box.clientWidth; g.h = box.clientHeight;
      g.cx = g.w / 2; g.cy = g.h * 0.46;
      g.rx = Math.min(g.w * (mob ? 0.4 : 0.38), 500);
      g.ry = g.rx * (mob ? 0.42 : 0.3);
      g.ow = orbsE[0].offsetWidth; g.oh = orbsE[0].offsetHeight;
    };
    const setFront = (i) => {
      st.front = i;
      cap.classList.add("swap");
      setTimeout(() => {
        const [n, t] = capData[i] || ["", ""];
        cap.innerHTML = `<b>${n}</b><span>${t}</span>`;
        cap.classList.remove("swap");
      }, 220);
    };
    measure();
    addEventListener("resize", measure);
    new IntersectionObserver(([e]) => (st.vis = e.isIntersecting)).observe(orbit);
    orbsE.forEach((o) => o.addEventListener("click", () => goTo(+o.dataset.i)));
    let last = performance.now();
    (function spinOrbit(now) {
      const dt = Math.min(64, now - last); last = now;
      if (st.vis) {
        const v = lenis ? Math.min(Math.abs(lenis.velocity), 80) : 0;
        if (!reduced) st.angle += (0.16 + v * 0.02) * dt / 1000;
        const k = st.intro, o = st.open;
        const rx = g.rx * (1 + o * 0.8) * k, ry = g.ry * (1 + o * 2) * k;
        let best = -9, front = 0;
        orbsE.forEach((el, i) => {
          const th = st.angle + i * (TAU / N);
          const s = Math.sin(th), depth = (s + 1) / 2;
          const x = g.cx + Math.cos(th) * rx - g.ow / 2;
          const y = g.cy + s * ry - g.oh / 2;
          el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(-Math.cos(th) * 8).toFixed(1)}deg) scale(${(0.58 + 0.42 * depth).toFixed(3)})`;
          el.style.zIndex = s > 0.05 ? 6 : 1;
          el.style.opacity = ((0.4 + 0.6 * depth) * Math.min(1, k * 1.3) * (1 - o * 0.9)).toFixed(3);
          if (s > best) { best = s; front = i; }
        });
        if (front !== st.front && k > 0.6) setFront(front);
      }
      requestAnimationFrame(spinOrbit);
    })(last);
    if (motion) {
      G.to(st, { intro: 1, duration: 2.2, ease: "expo.out", delay: 0.3 });
      G.to(st, { open: 1, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    }
  }

  /* =========== Accueil : carrousel 3D =========== */
  const c3 = $("#c3");
  if (c3) {
    const ring = $(".c3-ring", c3), scene = $(".c3-scene", c3), floor = $(".c3-floor", c3);
    const cards = $$(".c3-card", c3), N = cards.length, STEP = 360 / N;
    const capEl = $("#c3Cap");
    const capData = $$(".panel").map((p) => [$(".panel-name", p).textContent, $(".panel-tag", p).textContent]);
    const AUTO = reduced ? 0 : -9; // degrés par seconde
    const st = { rot: 0, vel: AUTO, target: null, front: -1, tx: 0, mx: 0, my: 0, vis: true, drag: null, moved: 0, enter: motion ? 0 : 1 };
    let R = 0, cw = 0, ch = 0;
    const norm = (a) => ((a % 360) + 540) % 360 - 180; // → [-180, 180[
    const measure = () => {
      cw = cards[0].offsetWidth; ch = cards[0].offsetHeight;
      R = Math.round((cw / (2 * Math.tan(Math.PI / N))) * 1.34);
      const fs = 2 * R + cw * 1.4;
      floor.style.width = floor.style.height = fs + "px";
      floor.style.transform = `translate(-50%,-50%) translateY(${(ch / 2 + 26).toFixed(0)}px) rotateX(90deg)`;
    };
    const setFront = (i) => {
      st.front = i;
      cards.forEach((c, k) => c.classList.toggle("is-front", k === i));
      capEl.classList.add("swap");
      setTimeout(() => {
        const [n, t] = capData[i] || [cards[i].getAttribute("aria-label"), ""];
        capEl.innerHTML = `<b>${n}</b><span>${t}</span>`;
        capEl.classList.remove("swap");
      }, 200);
    };
    const goToCard = (i) => {
      // plus court chemin pour amener la carte i de face
      st.target = st.rot - norm(i * STEP + st.rot);
    };
    measure();
    addEventListener("resize", measure);
    new IntersectionObserver(([e]) => (st.vis = e.isIntersecting)).observe(c3);
    addEventListener("pointermove", (e) => {
      st.mx = (e.clientX / innerWidth - 0.5) * 2;
      st.my = (e.clientY / innerHeight - 0.5) * 2;
    }, { passive: true });

    // glisser avec inertie
    c3.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".c3-btn")) return;
      st.drag = { x: e.clientX, t: performance.now() };
      st.moved = 0; st.target = null;
      c3.classList.add("dragging");
      c3.setPointerCapture(e.pointerId);
    });
    c3.addEventListener("pointermove", (e) => {
      if (!st.drag) return;
      const now = performance.now(), dx = e.clientX - st.drag.x, dt = Math.max(1, now - st.drag.t);
      st.rot += dx * 0.32;
      st.vel = (dx * 0.32) / (dt / 1000);
      st.moved += Math.abs(dx);
      st.drag = { x: e.clientX, t: now };
    });
    const endDrag = (e) => {
      if (!st.drag) return;
      st.drag = null;
      c3.classList.remove("dragging");
      if (st.moved < 6) {
        // un clic : la carte de face s'ouvre, une autre vient de face
        const el = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.classList && x.classList.contains("c3-card"));
        if (el) {
          const i = +el.dataset.i;
          if (i === st.front) openLb(i); else goToCard(i);
        }
      }
    };
    c3.addEventListener("pointerup", endDrag);
    c3.addEventListener("pointercancel", endDrag);
    const snapStep = (dir) => {
      const base = st.target != null ? st.target : st.rot;
      st.target = Math.round(base / STEP) * STEP + dir * STEP;
    };
    $("[data-c3-prev]", c3).addEventListener("click", () => snapStep(1));
    $("[data-c3-next]", c3).addEventListener("click", () => snapStep(-1));
    c3.tabIndex = 0;
    c3.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { snapStep(1); e.preventDefault(); }
      if (e.key === "ArrowRight") { snapStep(-1); e.preventDefault(); }
      if (e.key === "Enter" && st.front >= 0) openLb(st.front);
    });

    let last = performance.now(), hold = 0;
    (function spin(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (st.vis) {
        if (!st.drag) {
          if (st.target != null) {
            st.rot += (st.target - st.rot) * 0.09;
            st.vel = 0;
            if (Math.abs(st.target - st.rot) < 0.05) { st.rot = st.target; st.target = null; hold = 2.2; }
          } else if (hold > 0) {
            hold -= dt; // laisse la carte choisie de face un instant
          } else {
            const boost = lenis ? Math.max(-60, Math.min(60, lenis.velocity)) * -1.4 : 0;
            st.vel += (AUTO + boost - st.vel) * 0.035;
            st.rot += st.vel * dt;
          }
        }
        st.tx += ((-6 - st.my * 7) - st.tx) * 0.06;
        const ty = st.mx * 10;
        ring.style.transform = `translateZ(${-R}px) rotateX(${st.tx.toFixed(2)}deg) rotateY(${(st.rot + ty).toFixed(2)}deg)`;
        let best = 999, front = 0;
        cards.forEach((c, i) => {
          const a = norm(i * STEP + st.rot + ty);
          const f = Math.cos((a * Math.PI) / 180); // 1 = de face, -1 = de dos
          const pop = Math.pow(Math.max(0, f), 10) * 36;
          c.style.transform = `rotateY(${i * STEP}deg) translateZ(${(R + pop).toFixed(1)}px)`;
          c.style.setProperty("--b", (0.5 + 0.5 * Math.max(0, f)).toFixed(3));
          c.style.setProperty("--gl", (50 - a * 0.9).toFixed(1) + "%");
          if (Math.abs(a) < best) { best = Math.abs(a); front = i; }
        });
        if (front !== st.front) setFront(front);
        scene.style.opacity = st.enter.toFixed(3);
        scene.style.transform = `scale(${(0.82 + 0.18 * st.enter).toFixed(3)}) translateY(${((1 - st.enter) * 40).toFixed(1)}px)`;
      }
      requestAnimationFrame(spin);
    })(last);

    if (motion) {
      // entrée : l'anneau arrive en tournant vite puis ralentit
      st.vel = -220;
      G.to(st, { enter: 1, duration: 1.6, ease: "expo.out", delay: 0.2 });
      // au défilement : l'anneau bascule et s'éloigne
      G.to(c3, { rotateX: 18, transformPerspective: 1000, scale: 0.86, opacity: 0.35, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    }
  }

  // --- Mots qui s'allument au défilement
  if (motion) {
    $$(".lead").forEach((el) => {
      if (el.children.length || el.closest(".stage")) return;
      el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="wd">${w}</span>`).join(" ");
      G.to($$(".wd", el), { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: el, start: "top 88%", end: "bottom 60%", scrub: true } });
    });
    addEventListener("load", () => ST.refresh());
  }

  /* Illustrations des services : figées si le mouvement est réduit */
  if (reduced) $$(".svc-art svg").forEach((s) => s.pauseAnimations && s.pauseAnimations());

  onScroll();
})();

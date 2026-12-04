(() => {
  const BAG_KEY = "runway-styling-bag-v3";
  const SPEED_MS = 5000;
  const K = 95;
  const C = 2 * Math.sqrt(K);
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function wrapN(v, n) {
    return ((v % n) + n) % n;
  }

  class RunwaySection extends HTMLElement {
    connectedCallback() {
      queueMicrotask(() => { if (this.isConnected) this.initialize(); });
    }

    initialize() {
      if (this._rwReady) return;

      const catalogNode = this.querySelector("script[data-catalog]");
      if (!catalogNode) return;

      let catalog;
      try {
        catalog = JSON.parse(catalogNode.textContent || "{}");
      } catch {
        return;
      }

      if (!Array.isArray(catalog?.looks) || !Array.isArray(catalog.items)) return;
      const names = catalog.looks.map(({ name }) => name);
      const variants = Object.create(null);
      for (const item of catalog.items) {
        const { slug, name, image, url, price } = item;
        if (typeof slug !== "string" || typeof name !== "string" || url !== `/products/${slug}` || !Number.isSafeInteger(price) || !Array.isArray(item.variants)) return;
        for (const variant of item.variants) {
          if (typeof variant.id !== "string" || typeof variant.size !== "string") return;
          variants[variant.id] = { slug, name, image, url, price, size: variant.size };
        }
      }
      const nLooks = names.length;
      if (!nLooks) return;

      const leftCol = this.querySelector(".rw__left");
      const thisControls = this.querySelector(".rw__controls");
      const stage = this.querySelector("[data-stage]");
      const actorLayer = this.querySelector("[data-actors]");
      if (!stage || !actorLayer || !actorLayer.children.length) return;
      this._rwReady = true;
      const originals = Array.from(actorLayer.children);
      const actors = [...originals];
      const clones = originals.map((original, index) => {
        const clone = original.cloneNode(true);
        clone.dataset.rwClone = "";
        clone.dataset.model = index + nLooks;
        clone.querySelector("[data-figure]").dataset.figure = index + nLooks;
        const image = clone.querySelector("img");
        image.loading = "lazy";
        image.removeAttribute("fetchpriority");
        actorLayer.append(clone);
        return clone;
      });
      actors.push(...clones);
      const heroLayer = document.createElement("div");
      heroLayer.className = "rw__heroes";
      actorLayer.after(heroLayer);
      const heroes = originals.map((original) => {
        const hero = original.cloneNode(true);
        hero.classList.replace("rw__model", "rw__hero");
        hero.removeAttribute("data-model");
        const button = hero.querySelector("[data-figure]");
        delete button.dataset.figure;
        button.dataset.openLook = "";
        button.dataset.front = "true";
        button.setAttribute("aria-label", `View look: ${hero.dataset.name}`);
        hero.querySelector("img").removeAttribute("fetchpriority");
        heroLayer.append(hero);
        return hero;
      });
      const panels = Array.from(this.querySelectorAll("[data-look-panel]"));
      const ticks = Array.from(this.querySelectorAll("[data-tick]"));
      const autoBtn = this.querySelector("[data-auto]");
      const liveRegion = this.querySelector("[data-live]");
      const piecesLabel = this.querySelector(".rw__pieces");
      const lookTitle = this.querySelector("[data-look-title]");
      const cursorEl = this.querySelector("[data-cursor]");
      const popupEl = this.querySelector("[data-popup]");
      const popupStage = this.querySelector("[data-popup-stage]");
      const popupNumber = this.querySelector("[data-popup-number]");
      const popupName = this.querySelector("[data-popup-name]");
      const popupClose = this.querySelector("[data-popup-close]");
      const panelAside = this.querySelector(".rw__panel");
      const bagOpenBtn = this.querySelector("[data-bag-open]") || document.getElementById("open-bag");
      const bagDialog = this.querySelector("[data-bag]") || document.getElementById("bag-dialog");
      const bagItemsEl = bagDialog?.querySelector("[data-bag-items]");
      const bagTotalEl = bagDialog?.querySelector("[data-bag-total]");
      const bagExportBtn = bagDialog?.querySelector("[data-bag-export]");
      const bagCountEls = bagOpenBtn?.querySelectorAll("[data-cart-count], [data-bag-count]") || [];
      const toastEl = this.querySelector("[data-toast]") || document.getElementById("bag-status");
      const fallback = stage.querySelector(".rw__fallback");
      const storefront = this.hasAttribute("data-storefront");

      const nBodies = actors.length;
      const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

      let reduced = reducedQuery.matches;
      let mode = window.innerWidth >= 750 ? "ring" : "classic";
      let index = 0;
      let target = 0;
      let cur = reduced ? 0 : -1.15;
      let vel = 0;
      const setStill = (val) => {
        this.classList.toggle("rw--still", val);
      };
      let playing = false;
      let engaged = false;
      let panelHover = false;
      let zoomed = false;
      let bundlePanel = null;
      let visible = true;
      let dragging = false;
      let suppressClickUntil = 0;
      let activeFrontBody = 0;
      let W = 0;
      let H = 0;
      let unit = 300;
      let vh = window.innerHeight;
      let vw = window.innerWidth;

      let rafId = 0;
      let lastFrame = 0;
      let autoTimer = 0;
      let toastTimer = 0;
      let resizeTimer = 0;
      let closePopupTimer = 0;
      let wheelAcc = 0;
      let wheelLockUntil = 0;

      let cursorRaf = 0;
      let cursorX = 0;
      let cursorY = 0;
      let cursorTX = 0;
      let cursorTY = 0;
      let cursorHasEntered = false;

      const bodyState = actors.map((el, a) => {
        const initPlace = wrapN(a - cur, nBodies);
        return {
          el,
          hit: el.querySelector("[data-figure]"),
          img: el.querySelector("img"),
          w: el.offsetWidth || 300,
          lastBlur: -1,
          x: initPlace,
          g: initPlace,
          vel: 0,
          from: initPlace,
          trip: false,
        };
      });

      const cleanups = [];
      const saveTimers = new Set();
      const scheduleSave = (save, delay) => {
        const timer = window.setTimeout(() => { saveTimers.delete(timer); save(); }, delay);
        saveTimers.add(timer);
      };
      const on = (el, type, fn, opts) => {
        if (!el) return;
        el.addEventListener(type, fn, opts);
        cleanups.push(() => el.removeEventListener(type, fn, opts));
      };

      // --- Storage / Bag helpers ---
      function readBag() {
        try {
          const raw = JSON.parse(localStorage.getItem(BAG_KEY) || "[]");
          if (!Array.isArray(raw)) return [];
          const list = [];
          for (const entry of raw) {
            if (!entry || typeof entry !== "object") continue;
            const { id, quantity: qty } = entry;
            if (typeof id !== "string" || !Number.isSafeInteger(qty) || qty < 1 || qty > 20) continue;
            if (!variants[id]) continue;
            list.push({ id, quantity: qty });
            if (list.length >= 50) break;
          }
          return list;
        } catch {
          return [];
        }
      }

      function writeBag(items) {
        try {
          localStorage.setItem(BAG_KEY, JSON.stringify(items));
        } catch {
          // Storage disabled; UI still updates for session.
        }
      }

      let sessionBag = storefront ? [] : readBag();

      function totalCount(items = sessionBag) {
        return items.reduce((sum, item) => sum + item.quantity, 0);
      }

      function updateBagBadge() {
        const count = totalCount();
        for (const el of bagCountEls) el.textContent = String(count);
        if (bagOpenBtn) {
          bagOpenBtn.setAttribute("aria-label", `Open styling bag, ${count} ${count === 1 ? "item" : "items"}`);
        }
      }

      function showToast(msg) {
        if (!toastEl) return;
        window.clearTimeout(toastTimer);
        toastEl.textContent = msg;
        toastEl.classList.add("is-on");
        toastTimer = window.setTimeout(() => {
          toastEl.classList.remove("is-on");
        }, 2500);
      }

      function renderBagDialog() {
        if (!bagItemsEl || !bagTotalEl || !bagExportBtn) return;
        bagItemsEl.replaceChildren();
        if (!sessionBag.length) {
          const empty = document.createElement("p");
          empty.className = "rw__bag-note";
          empty.textContent = "Your styling bag is empty. Choose a size beside a piece to save it.";
          bagItemsEl.appendChild(empty);
          bagTotalEl.textContent = "";
          bagExportBtn.disabled = true;
          return;
        }

        let subtotal = 0;
        const frag = document.createDocumentFragment();
        for (const entry of sessionBag) {
          const info = variants[entry.id];
          if (!info) continue;
          subtotal += info.price * entry.quantity;

          const row = document.createElement("div");
          row.className = "rw__bag-row";

          const img = document.createElement("img");
          img.src = info.image;
          img.width = 60;
          img.height = 80;
          img.alt = info.name;

          const details = document.createElement("div");
          const title = document.createElement("h3");
          title.textContent = info.name;
          const meta = document.createElement("p");
          meta.textContent = [info.size, `Quantity ${entry.quantity}`, money.format(info.price / 100)].filter(Boolean).join(" · ");
          const link = document.createElement("a");
          link.href = info.url;
          link.textContent = "View product";
          details.append(title, meta, link);

          const removeBtn = document.createElement("button");
          removeBtn.type = "button";
          removeBtn.setAttribute("aria-label", `Remove ${info.name}`);
          removeBtn.textContent = "×";
          removeBtn.addEventListener("click", () => {
            sessionBag = sessionBag.filter((item) => item.id !== entry.id);
            writeBag(sessionBag);
            updateBagBadge();
            renderBagDialog();
          });

          row.append(img, details, removeBtn);
          frag.appendChild(row);
        }

        bagItemsEl.appendChild(frag);
        bagTotalEl.textContent = `Subtotal ${money.format(subtotal / 100)}`;
        bagExportBtn.disabled = false;
      }

      function exportShortlist() {
        if (!sessionBag.length) return;
        const parts = [
          "RUNWAY — STYLING SHORTLIST",
          "Reference prices; no order or payment has been placed.",
          "",
        ];
        for (const entry of sessionBag) {
          const info = variants[entry.id];
          if (!info) continue;
          const line = [info.name, info.size, `Quantity ${entry.quantity}`].filter(Boolean).join(" · ");
          parts.push(`${line}\n${new URL(info.url, location.href).href}`);
        }
        const blob = new Blob([parts.join("\n\n")], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "runway-outfit-shortlist.txt";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }

      const addItemsToBag = (ids) => {
        const items = ids.map((id) => variants[id]);
        if (items.some((item) => !item)) throw new Error("Please choose an available size.");
        if (storefront) {
          const detail = { items: items.map(({ slug, size }) => ({ slug, variant: size })), added: false };
          this.dispatchEvent(new CustomEvent("popdrops:runway-add", { detail }));
          if (!detail.added) throw new Error(this.dataset.msgError);
          return;
        }
        const next = sessionBag.map((item) => ({ ...item }));
        for (const id of ids) {
          const existing = next.find((item) => item.id === id);
          if (existing) {
            existing.quantity = Math.min(20, existing.quantity + 1);
          } else if (next.length < 50) {
            next.push({ id, quantity: 1 });
          } else throw new Error("The styling bag is full.");
        }
        sessionBag = next;
        writeBag(sessionBag);
        updateBagBadge();
        showToast(ids.length > 1 ? "Look saved to your styling bag" : "Piece saved to your styling bag");
      };

      // --- Image decode & Feet detection ---
      const figures = [...actors, ...heroes];
      for (const element of figures) {
        const image = element.querySelector("img");
        const ready = () => { if (this._rwReady) image.classList.add("is-decoded"); };
        const missing = () => {
          element.setAttribute("data-missing", "true");
          if (fallback && heroes[index] === element) fallback.hidden = false;
        };
        on(image, "error", missing);
        on(image, "load", ready);
        image.decode().then(ready, () => {
          if (image.naturalWidth) ready();
          else if (this._rwReady && image.complete) missing();
        });
      }

      const probeUrls = Array.from(new Set(actors.map((el) => el.dataset.probe).filter(Boolean)));
      for (const probeUrl of probeUrls) {
        const probeImg = new Image();
        probeImg.crossOrigin = "anonymous";
        probeImg.onload = () => {
          try {
            const cw = 48;
            const ch = Math.max(1, Math.round((probeImg.naturalHeight / probeImg.naturalWidth) * cw));
            const canvas = document.createElement("canvas");
            canvas.width = cw;
            canvas.height = ch;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;
            ctx.drawImage(probeImg, 0, 0, cw, ch);
            const { data } = ctx.getImageData(0, 0, cw, ch);
            let lastRow = ch - 1;
            let found = false;
            for (let y = ch - 1; y >= 0 && !found; y--) {
              const rowOffset = y * cw * 4;
              for (let x = 0; x < cw; x++) {
                if (data[rowOffset + x * 4 + 3] > 40) {
                  lastRow = y;
                  found = true;
                  break;
                }
              }
            }
            if (!found) return;
            const footFrac = clamp((ch - 1 - lastRow) / ch, 0, 0.4);
            const footPct = `${(footFrac * 100).toFixed(3)}%`;
            for (const el of figures) {
              if (el.dataset.probe === probeUrl) {
                el.style.setProperty("--rw-foot", footPct);
              }
            }
          } catch {
            // Tainted canvas or decode issue silently falls back to 0%.
          }
        };
        probeImg.src = probeUrl;
        cleanups.push(() => { probeImg.onload = null; });
      }

      // --- Picker management ---
      function closeAllPickers(returnFocusTo = null) {
        const openPickers = Array.from(this.querySelectorAll(".rw__picker[open]"));
        for (const picker of openPickers) {
          const item = picker.closest(".rw__item");
          const toggle = item?.querySelector("[data-picker-toggle]");
          if (typeof picker.close === "function" && picker.matches(":modal")) {
            picker.close();
          } else {
            picker.removeAttribute("open");
          }
          item?.classList.remove("is-picking");
          toggle?.setAttribute("aria-expanded", "false");
        }
        if (returnFocusTo) returnFocusTo.focus({ preventScroll: true });
      }
      const closePickers = closeAllPickers.bind(this);

      function openPicker(item, focusRadio = true) {
        const picker = item.querySelector(".rw__picker");
        const toggle = item.querySelector("[data-picker-toggle]");
        if (!picker || !toggle || item.hasAttribute("data-added")) return;

        closePickers();
        picker.querySelector("[data-confirm]").textContent = bundlePanel ? "Confirm size" : "Add to bag";
        if (mode === "classic") {
          if (typeof picker.showModal === "function") {
            if (!picker.open) picker.showModal();
          } else {
            picker.setAttribute("open", "");
          }
        } else {
          picker.setAttribute("open", "");
        }

        item.classList.add("is-picking");
        toggle.setAttribute("aria-expanded", "true");
        if (focusRadio) {
          const checked = picker.querySelector("input:checked") || picker.querySelector("input");
          checked?.focus({ preventScroll: true });
        }
      }

      function closePicker(item, restoreFocus = false) {
        const picker = item.querySelector(".rw__picker");
        const toggle = item.querySelector("[data-picker-toggle]");
        if (!picker) return;
        if (typeof picker.close === "function" && picker.matches(":modal")) {
          picker.close();
        } else {
          picker.removeAttribute("open");
        }
        item.classList.remove("is-picking");
        toggle?.setAttribute("aria-expanded", "false");
        if (restoreFocus) toggle?.focus({ preventScroll: true });
      }

      function submitItems(panel, cards, ids, focusTarget, fullLook = false) {
        const message = panel.querySelector("[data-message]");
        message.textContent = "";
        try {
          addItemsToBag(ids);
        } catch (error) {
          message.textContent = error instanceof Error ? error.message : "Couldn’t add to bag.";
          return;
        }

        closePickers(focusTarget);
        const cta = panel.querySelector("[data-add-look]");
        if (fullLook) cta.classList.add("is-complete");
        for (const card of cards) {
          const toggle = card.querySelector("[data-picker-toggle]");
          const label = toggle.getAttribute("aria-label");
          card.dataset.added = "true";
          toggle.setAttribute("aria-label", toggle.dataset.addedLabel);
          scheduleSave(() => {
            delete card.dataset.added;
            toggle.setAttribute("aria-label", label);
          }, 1400);
        }
        if (fullLook) scheduleSave(() => cta.classList.remove("is-complete"), 1400);
      }

      function continueBundle(panel) {
        const cards = Array.from(panel.querySelectorAll(".rw__item"));
        const missing = cards.find((card) => !card.dataset.singleVariant && !card.dataset.selected);
        if (missing) {
          bundlePanel = panel;
          panel.querySelector("[data-message]").textContent = `Choose a size for ${missing.dataset.name}.`;
          setHot(Number(missing.dataset.piece), true);
          openPicker(missing);
          return;
        }

        bundlePanel = null;
        submitItems(panel, cards, cards.map((card) => card.dataset.singleVariant || card.dataset.selected), panel.querySelector("[data-add-look]"), true);
      }

      function cancelBundle() {
        if (!bundlePanel) return;
        bundlePanel.querySelector("[data-message]").textContent = "";
        bundlePanel = null;
      }

      // --- Measure & Layout ---
      function measureHeaderHeight() {
        let sum = 0;
        const headerEls = document.querySelectorAll(".announcement, .site-header");
        for (const hEl of headerEls) {
          if (!this.contains(hEl) && hEl.offsetHeight > 0) {
            sum += hEl.offsetHeight;
          }
        }
        return sum;
      }

      const measure = () => {
        const prevMode = mode;
        mode = window.innerWidth >= 750 ? "ring" : "classic";

        const headerH = measureHeaderHeight.call(this);
        if (mode === "ring") {
          const frameH = Math.max(380, window.innerHeight - headerH);
          this.style.setProperty("--rw-frame", `${frameH}px`);
        } else {
          if (window.innerWidth !== vw || Math.abs(window.innerHeight - vh) >= 160) {
            vw = window.innerWidth;
            vh = window.innerHeight;
          }
          const frameH = Math.max(625, vh - headerH);
          this.style.setProperty("--rw-frame", `${frameH}px`);
        }

        const rect = stage.getBoundingClientRect();
        W = rect.width;
        H = rect.height;

        let modelH;
        if (mode === "ring") {
          modelH = Math.max(200, Math.round((H - 34 - 18) / 1.08));
          unit = Math.max(120, 0.3 * W);
        } else {
          modelH = Math.max(200, Math.round(H - 24 - 18));
          unit = Math.max(90, W * 0.32 * 1.6);
        }
        this.style.setProperty("--rw-model-height", `${modelH}px`);

        for (const s of bodyState) {
          s.w = s.el.offsetWidth || Math.round(modelH * 0.5625);
        }

        if (prevMode !== mode) {
          closePickers();
          for (let a = 0; a < nBodies; a++) {
            const place = wrapN(a - cur, nBodies);
            bodyState[a].x = place;
            bodyState[a].g = place;
            bodyState[a].vel = 0;
            bodyState[a].trip = false;
          }
        }

        this.classList.add("rw--ready");
        renderAll();
      };

      // --- Placement primitive ---
      function put(s, x, bottom, scale, opacity, blur, z, rank, isFront) {
        const halfW = (s.w * scale) / 2;
        if (x + halfW < -4 || x - halfW > W + 4) {
          opacity = 0;
        }
        s.el.style.transform = `translate3d(${x.toFixed(2)}px, ${(-bottom).toFixed(2)}px, 0) translateX(-50%) scale(${scale.toFixed(4)})`;
        s.el.style.opacity = opacity.toFixed(3);
        s.el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        s.el.style.pointerEvents = opacity < 0.5 ? "none" : "auto";
        s.el.style.zIndex = String(z);

        const roundedBlur = Math.round(blur * 10) / 10;
        if (roundedBlur !== s.lastBlur) {
          s.lastBlur = roundedBlur;
          s.el.style.filter = roundedBlur <= 0.05 ? "" : `blur(${roundedBlur}px)`;
        }

        const maxVisibleRank = mode === "ring" ? 2 : 3;
        const isA11yVisible = Math.abs(rank) <= maxVisibleRank && opacity >= 0.1;
        s.el.setAttribute("aria-hidden", isA11yVisible ? "false" : "true");

        if (s.hit) {
          if (isFront && opacity >= .1) {
            s.hit.setAttribute("data-front", "true");
            s.hit.tabIndex = 0;
            s.hit.setAttribute("aria-label", `View look: ${s.el.dataset.name || ""}`);
          } else {
            s.hit.removeAttribute("data-front");
            s.hit.tabIndex = isA11yVisible ? 0 : -1;
            const lookIdx = Number(s.el.dataset.index || 0);
            s.hit.setAttribute("aria-label", `Look ${lookIdx + 1}: ${s.el.dataset.name || ""}`);
          }
        }
      }

      function renderAll() {
        if (!W || !H) return;
        const still = heroLayer.closest(".rw--still") !== null;
        for (const [look, hero] of heroes.entries()) {
          const active = still && look === index;
          hero.classList.toggle("is-on", active);
          hero.setAttribute("aria-hidden", String(!active));
          hero.querySelector("[data-open-look]").tabIndex = active && !hero.hasAttribute("data-missing") ? 0 : -1;
        }
        heroLayer.style.setProperty("--rw-hx", mode === "ring" ? "50%" : "30%");
        heroLayer.style.setProperty("--rw-hy", mode === "ring" ? "34px" : "22px");
        heroLayer.style.setProperty("--rw-fs", mode === "ring" ? 1.08 : 1);

        if (mode === "ring") {
          const cx = 0.5 * W;
          const R = 0.52 * W;
          const P = 1.65 * W;
          const floor = H - 34;
          const horizon = 0.36 * H;
          const step = (2 * Math.PI) / nBodies;
          const fs = 1.08;
          const frontBodyIndex = wrapN(Math.round(cur), nBodies);
          activeFrontBody = frontBodyIndex;

          for (let a = 0; a < nBodies; a++) {
            const s = bodyState[a];
            let phi = ((a - cur) * step) % (2 * Math.PI);
            if (phi <= -Math.PI) phi += 2 * Math.PI;
            if (phi > Math.PI) phi -= 2 * Math.PI;
            if (phi <= -Math.PI) phi += 2 * Math.PI;

            const zDepth = R * (1 - Math.cos(phi));
            const persp = P / (P + zDepth);
            const sl = Math.abs(phi) / step;
            const scale = persp * (1 + (fs - 1) * clamp(1 - sl, 0, 1));
            const x = cx + R * Math.sin(phi) * persp;
            const feet = horizon + (floor - horizon) * persp;
            const bottom = H - feet;
            const blur = sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 2, 6.5);
            const opacity = still && sl < .02 ? 0 : clamp((1.55 - sl) / .55, 0, 1);
            const z = Math.round(scale * 1000);
            const rank = Math.round(phi / step);
            const isFront = a === frontBodyIndex && sl < 0.5;

            put(s, x, bottom, scale, opacity, blur, z, rank, isFront);
          }
        } else {
          // Phone classic diagonal line mode
          const ax = 0.3;
          const ay = 22;
          const sx = 0.32;
          const sy = 22;
          const sr = 0.76;
          const ex = 0.55;
          const d = 4;
          const frontBodyIndex = wrapN(Math.round(target), nBodies);
          activeFrontBody = frontBodyIndex;

          for (let a = 0; a < nBodies; a++) {
            const s = bodyState[a];
            const goal = wrapN(a - target, nBodies);
            let k = s.x;
            let e = -1;

            if (s.trip) {
              const span = Math.abs(goal - s.from);
              const u = span > 0.001 ? Math.abs(s.x - s.from) / span : 1;
              if (goal > s.from) {
                if (u < 0.5) e = 2 * u * 1.4;
                else k = goal + 2 * (1 - u);
              } else {
                if (u < 0.5) k = s.from + 2 * u;
                else e = 2 * (1 - u) * 1.4;
              }
            } else if (k < 0) {
              e = Math.min(-k, 1.4);
            }

            let x, bottom, scale, opacity, blur, z;
            if (e >= 0) {
              x = W * (ax - ex * e);
              bottom = ay - 22 * e;
              scale = 1 + 0.14 * e;
              opacity = Math.max(0, 1 - 1.05 * e);
              blur = 4 * Math.min(e, 1);
              z = 1100;
            } else {
              x = W * (ax + sx * k);
              bottom = ay + sy * k;
              scale = Math.pow(sr, k);
              opacity = still && Math.abs(k) < .02 ? 0 : k <= d - 1 ? 1 - 0.13 * k : Math.max(0, 0.61 * (4 - k));
              blur = Math.min(0.9 * k, 3.2);
              z = 1000 - Math.round(10 * k);
            }

            const rank = Math.round(goal);
            const isFront = a === frontBodyIndex;
            put(s, x, bottom, scale, opacity, blur, z, rank, isFront);
          }
        }
      }

      // --- Spring Animation Loop ---
      const tickFrame = (now) => {
        rafId = 0;
        if (!visible || document.hidden) return;

        const dt = lastFrame ? Math.min(0.034, (now - lastFrame) / 1000) : 1 / 60;
        lastFrame = now;

        if (reduced) {
          cur = target;
          vel = 0;
          for (let a = 0; a < nBodies; a++) {
            const goal = wrapN(a - target, nBodies);
            bodyState[a].x = goal;
            bodyState[a].g = goal;
            bodyState[a].vel = 0;
            bodyState[a].trip = false;
          }
          setStill(true);
          renderAll();
          return;
        }

        let settled = false;

        if (mode === "ring") {
          const h = dt / 3;
          for (let step = 0; step < 3; step++) {
            const acc = -K * (cur - target) - C * vel;
            vel += acc * h;
            cur += vel * h;
          }
          if (!dragging && Math.abs(cur - target) <= 0.0005 && Math.abs(vel) <= 0.0005) {
            cur = target;
            vel = 0;
            settled = true;
          }
        } else {
          cur = target;
          let allSettled = !dragging;
          const h = dt / 3;
          for (let a = 0; a < nBodies; a++) {
            const s = bodyState[a];
            const goal = wrapN(a - target, nBodies);
            if (Math.abs(goal - s.g) > nBodies / 2) {
              s.from = s.x;
              s.trip = true;
            }
            const tau = dragging ? 0.016 : s.trip ? 0.1 : 0.03 + 0.04 * Math.min(goal, 4);
            s.g += (goal - s.g) * (1 - Math.exp(-dt / tau));
            for (let step = 0; step < 3; step++) {
              const acc = -K * (s.x - s.g) - C * s.vel;
              s.vel += acc * h;
              s.x += s.vel * h;
            }
            if (s.trip && Math.abs(s.x - goal) < 0.02) s.trip = false;
            if (Math.abs(s.x - goal) > 0.0006 || Math.abs(s.vel) > 0.0006) allSettled = false;
          }
          if (allSettled) {
            for (let a = 0; a < nBodies; a++) {
              const goal = wrapN(a - target, nBodies);
              bodyState[a].x = goal;
              bodyState[a].g = goal;
              bodyState[a].vel = 0;
              bodyState[a].trip = false;
            }
            settled = true;
          }
        }

        setStill(settled);
        renderAll();

        if (!settled) {
          rafId = window.requestAnimationFrame(tickFrame);
        } else {
          lastFrame = 0;
        }
      };

      function kick() {
        if (!rafId && visible && !document.hidden) {
          lastFrame = 0;
          rafId = window.requestAnimationFrame(tickFrame);
        }
      }

      // --- Hot linking ---
      function clearHot() {
        for (const el of this.querySelectorAll(".is-hot")) el.classList.remove("is-hot");
      }
      const clearAllHot = clearHot.bind(this);

      function setHot(pinIndex, scrollRow = false) {
        clearAllHot();
        const activePanel = panels[index];
        if (!activePanel) return;

        const row = activePanel.querySelector(`.rw__item[data-piece="${pinIndex}"]`);
        row?.classList.add("is-hot");

        const popupPin = popupStage?.querySelector(`.rw__pin[data-pin="${pinIndex}"]`);
        popupPin?.classList.add("is-hot");

        if (scrollRow && row) {
          const list = activePanel.querySelector(".rw__items");
          const behavior = reduced ? "auto" : "smooth";
          if (list && mode === "classic") {
            const xTarget = row.offsetLeft - 20;
            list.scrollTo({ left: Math.max(0, xTarget), behavior });
          } else if (list && list.scrollHeight > list.clientHeight + 2) {
            const yTarget = row.offsetTop - list.offsetTop - 12;
            list.scrollTo({ top: Math.max(0, yTarget), behavior });
          } else {
            const r = row.getBoundingClientRect();
            if (r.top < 0 || r.bottom > window.innerHeight - 140) {
              window.scrollBy({ top: r.top - 0.3 * window.innerHeight, behavior });
            }
          }
        }
      }

      // --- Autoplay ---
      function restartProgressBar() {
        for (const t of ticks) t.classList.remove("is-running");
        if (!playing) return;
        const activeTick = ticks[index];
        if (!activeTick) return;
        void activeTick.offsetWidth;
        activeTick.classList.add("is-running");
      }

      function scheduleAutoplay() {
        window.clearTimeout(autoTimer);
        if (!playing) return;
        restartProgressBar();
        autoTimer = window.setTimeout(() => {
          if (playing && visible && !dragging && !document.hidden && !panelHover && !zoomed && !engaged && !bagDialog?.open) {
            next();
          } else {
            scheduleAutoplay();
          }
        }, SPEED_MS);
      }

      function setPlaying(nextPlaying) {
        playing = nextPlaying && !reduced;
        if (autoBtn) autoBtn.setAttribute("aria-pressed", playing ? "true" : "false");
        if (playing) {
          scheduleAutoplay();
        } else {
          window.clearTimeout(autoTimer);
          for (const t of ticks) t.classList.remove("is-running");
        }
      }

      function engage() {
        if (!engaged) {
          engaged = true;
          setPlaying(false);
        }
      }

      // --- Navigation ---
      function setIndex(nextIdx, silent = false) {
        index = nextIdx;
        if (fallback) fallback.hidden = !heroes[index].hasAttribute("data-missing");

        if (!silent) {
          if (zoomed) closePopup(true);
          cancelBundle();
          closePickers();

          if (!reduced) {
            stage.classList.remove("is-sweeping");
            void stage.offsetWidth;
            stage.classList.add("is-sweeping");
          }

          if (liveRegion) {
            liveRegion.textContent = `Look ${index + 1}: ${names[index]}`;
          }
        }

        ticks.forEach((tick, tIdx) => {
          tick.setAttribute("aria-current", tIdx === index ? "true" : "false");
          tick.classList.toggle("is-past", tIdx < index);
        });

        panels.forEach((panel, pIdx) => {
          const active = pIdx === index;
          panel.hidden = !active;
          if (!silent) {
            panel.classList.remove("is-in");
            if (active) {
              void panel.offsetWidth;
              panel.classList.add("is-in");
            }
          } else if (active) {
            panel.classList.add("is-in");
          }
        });

        if (lookTitle) lookTitle.textContent = names[index];
        if (piecesLabel) {
          piecesLabel.textContent = `${panels[index].dataset.pieceCount} pieces`;
          if (!silent) {
            piecesLabel.classList.remove("is-swap");
            void piecesLabel.offsetWidth;
            piecesLabel.classList.add("is-swap");
          }
        }

        clearAllHot();
        if (playing) scheduleAutoplay();
      }
      const applyIndex = setIndex.bind(this);

      function moveTo(nextTarget) {
        target = nextTarget;
        setStill(false);
        applyIndex(wrapN(Math.round(nextTarget), nLooks), false);
        kick();
      }

      function next() {
        moveTo(Math.round(target) + 1);
      }

      function prev() {
        moveTo(Math.round(target) - 1);
      }

      function go(i) {
        let d = wrapN(i - index, nLooks);
        if (d > nLooks / 2) d -= nLooks;
        moveTo(Math.round(target) + d);
      }

      // --- Lightbox Popup ("View look") ---
      function openPopup() {
        if (zoomed || !popupEl || !popupStage) return;
        engage();
        clearAllHot();

        const hero = heroes[index];
        const frontBody = hero.classList.contains("is-on") ? hero : bodyState[activeFrontBody]?.el;
        const sourceArt = frontBody?.querySelector(".rw__art");
        const sourceShadow = frontBody?.querySelector(".rw__shadow");
        if (!frontBody || !sourceArt) return;

        window.clearTimeout(closePopupTimer);
        popupStage.replaceChildren();

        const wrapper = document.createElement("div");
        wrapper.className = "rw__popup-model";
        wrapper.style.setProperty("--rw-foot", frontBody.style.getPropertyValue("--rw-foot"));

        if (sourceShadow) wrapper.appendChild(sourceShadow.cloneNode(true));
        const artClone = sourceArt.cloneNode(true);
        artClone.querySelector("[data-figure], [data-open-look]")?.remove();

        const pinsContainer = artClone.querySelector(".rw__pins");
        if (pinsContainer) {
          pinsContainer.removeAttribute("aria-hidden");
          for (const pin of pinsContainer.querySelectorAll(".rw__pin")) {
            pin.tabIndex = 0;
          }
        }
        const cloneImg = artClone.querySelector("img");
        if (cloneImg) {
          cloneImg.loading = "eager";
          cloneImg.decode().then(() => cloneImg.classList.add("is-decoded"), () => {});
        }

        wrapper.appendChild(artClone);
        popupStage.appendChild(wrapper);

        if (popupNumber) popupNumber.textContent = `Look ${String(index + 1).padStart(2, "0")}`;
        if (popupName) popupName.textContent = names[index] || "";

        popupEl.hidden = false;
        popupEl.inert = false;
        popupEl.setAttribute("aria-hidden", "false");
        leftCol?.classList.add("is-zoomed");
        stage.inert = true;
        thisControls.inert = true;
        zoomed = true;

        const pRect = popupStage.getBoundingClientRect();
        const modelH = Math.max(160, Math.min(pRect.height, pRect.width / 0.5625));
        wrapper.style.setProperty("--rw-popup-height", `${Math.round(modelH)}px`);
        if (cloneImg) cloneImg.sizes = `${Math.round(modelH * 0.5625)}px`;

        if (!reduced) {
          const a = sourceArt.getBoundingClientRect();
          const b = wrapper.getBoundingClientRect();
          if (a.height > 0 && b.height > 0) {
            wrapper.style.transition = "none";
            wrapper.style.transformOrigin = "0 100%";
            wrapper.style.transform = `translate3d(${(a.left - b.left).toFixed(2)}px, ${(a.bottom - b.bottom).toFixed(2)}px, 0) scale(${(a.height / b.height).toFixed(4)})`;
            void wrapper.offsetWidth;
            wrapper.style.transition = "";
            wrapper.style.transform = "";
          }
        }

        popupClose?.focus({ preventScroll: true });
      }

      function closePopup(immediate = false) {
        if (!zoomed || !popupEl || !popupStage) return;
        zoomed = false;
        const hadFocus = popupEl.contains(document.activeElement);
        const wrapper = popupStage.querySelector(".rw__popup-model");
        const sourceArt = heroes[index].querySelector(".rw__art");

        const finishClose = () => {
          popupEl.hidden = true;
          popupEl.setAttribute("aria-hidden", "true");
          popupStage.replaceChildren();
        };

        leftCol?.classList.remove("is-zoomed");
        stage.inert = false;
        thisControls.inert = false;
        popupEl.inert = true;
        popupEl.setAttribute("aria-hidden", "true");

        if (!immediate && !reduced && wrapper && sourceArt) {
          const a = sourceArt.getBoundingClientRect();
          const b = wrapper.getBoundingClientRect();
          if (a.height > 0 && b.height > 0) {
            wrapper.style.transformOrigin = "0 100%";
            wrapper.style.transform = `translate3d(${(a.left - b.left).toFixed(2)}px, ${(a.bottom - b.bottom).toFixed(2)}px, 0) scale(${(a.height / b.height).toFixed(4)})`;
            closePopupTimer = window.setTimeout(finishClose, 950);
          } else {
            finishClose();
          }
        } else {
          finishClose();
        }

        if (hadFocus) stage.focus({ preventScroll: true });
      }

      // --- Custom Cursor ---
      const hasFineCursor = finePointerQuery.matches;
      if (!hasFineCursor && cursorEl) {
        cursorEl.remove();
      } else if (cursorEl) {
        const updateCursorLoop = () => {
          cursorRaf = 0;
          const factor = reduced ? 1 : 0.18;
          cursorX += (cursorTX - cursorX) * factor;
          cursorY += (cursorTY - cursorY) * factor;
          cursorEl.style.transform = `translate3d(${cursorX.toFixed(2)}px, ${cursorY.toFixed(2)}px, 0)`;
          if (Math.abs(cursorTX - cursorX) > 0.2 || Math.abs(cursorTY - cursorY) > 0.2) {
            cursorRaf = window.requestAnimationFrame(updateCursorLoop);
          }
        };

        on(stage, "pointermove", (e) => {
          if (e.pointerType !== "mouse") return;
          const rect = stage.getBoundingClientRect();
          cursorTX = e.clientX - rect.left;
          cursorTY = e.clientY - rect.top;
          if (!cursorHasEntered) {
            cursorHasEntered = true;
            cursorX = cursorTX;
            cursorY = cursorTY;
            cursorEl.style.transform = `translate3d(${cursorX.toFixed(2)}px, ${cursorY.toFixed(2)}px, 0)`;
          }
          stage.classList.add("has-cursor");

          if (dragging) {
            cursorEl.dataset.mode = "drag";
          } else {
            const targetEl = e.target instanceof Element ? e.target : null;
            const figureBtn = targetEl?.closest("[data-figure], [data-open-look]");
            if (figureBtn?.hasAttribute("data-front")) {
              cursorEl.dataset.mode = "view";
            } else if (figureBtn) {
              cursorEl.dataset.mode = "link";
            } else {
              cursorEl.dataset.mode = "drag";
            }
          }

          if (!cursorRaf) cursorRaf = window.requestAnimationFrame(updateCursorLoop);
        });

        on(stage, "pointerleave", () => {
          stage.classList.remove("has-cursor");
          cursorHasEntered = false;
        });
      }

      // --- Pointer Drag / Swipe on Stage ---
      let dragPointerId = null;
      let startX = 0;
      let startY = 0;
      let startTarget = 0;
      let dragActive = false;
      let dragAbandoned = false;
      let samples = [];

      on(stage, "pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        dragPointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        startTarget = target;
        dragActive = false;
        dragAbandoned = false;
        samples = [{ x: e.clientX, time: performance.now() }];
      });

      on(stage, "pointermove", (e) => {
        if (e.pointerId !== dragPointerId || dragAbandoned) return;
        if (e.pointerType === "mouse" && e.buttons === 0) {
          endDrag(e);
          return;
        }
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        if (!dragActive) {
          if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
            dragAbandoned = true;
            return;
          }
          if (Math.abs(dx) > 8 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
            dragActive = true;
            dragging = true;
            setStill(false);
            stage.classList.add("is-dragging");
            try {
              stage.setPointerCapture(e.pointerId);
            } catch {
              // Ignore capture failures
            }
          }
        }

        if (dragActive) {
          target = startTarget - dx / unit;
          samples.push({ x: e.clientX, time: performance.now() });
          if (samples.length > 6) samples.shift();
          kick();
        }
      });

      function endDrag(e) {
        if (e.pointerId !== dragPointerId) return;
        dragPointerId = null;
        if (!dragActive) return;

        dragActive = false;
        dragging = false;
        stage.classList.remove("is-dragging");
        suppressClickUntil = performance.now() + 60;

        const first = samples[0] || { x: startX, time: performance.now() };
        const last = samples[samples.length - 1] || first;
        const dtMs = Math.max(1, last.time - first.time);
        const vx = (last.x - first.x) / dtMs;
        const dx = last.x - startX;
        const from = Math.round(startTarget);

        if (mode === "classic") {
          if (Math.abs(dx) > 30 || Math.abs(vx) > 0.3) {
            moveTo(from - (dx > 0 ? 1 : -1));
          } else {
            moveTo(from);
          }
        } else {
          let i = Math.round(target - (vx * 160) / unit);
          if (i === from && Math.abs(vx) > 0.3) {
            i = from + (vx < 0 ? 1 : -1);
          }
          i = clamp(i, from - 2, from + 2);
          moveTo(i);
        }
      }

      on(stage, "pointerup", endDrag);
      on(stage, "pointercancel", endDrag);

      // Suppress accidental clicks right after a drag
      on(
        this,
        "click",
        (e) => {
          if (performance.now() < suppressClickUntil) {
            e.preventDefault();
            e.stopPropagation();
          }
        },
        true,
      );

      // Trackpad horizontal wheel
      on(
        stage,
        "wheel",
        (e) => {
          if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 1) return;
          e.preventDefault();
          const now = performance.now();
          if (now < wheelLockUntil) return;
          wheelAcc += e.deltaX;
          if (Math.abs(wheelAcc) > 45) {
            if (wheelAcc > 0) next();
            else prev();
            wheelAcc = 0;
            wheelLockUntil = now + 520;
          }
        },
        { passive: false },
      );

      // Keyboard on stage & section
      on(stage, "keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          next();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          prev();
        }
      });

      on(this, "keydown", (e) => {
        if (e.key !== "Escape") return;
        const openModalPicker = this.querySelector(".rw__picker[open]");
        if (openModalPicker) {
          e.preventDefault();
          const item = openModalPicker.closest(".rw__item");
          cancelBundle();
          if (item) closePicker(item, true);
          return;
        }
        if (zoomed) {
          e.preventDefault();
          closePopup(false);
        }
      });

      // Panel hover pauses autoplay & hot-links cards to popup pins
      if (panelAside) {
        on(panelAside, "pointerenter", () => {
          panelHover = true;
        });
        on(panelAside, "pointerleave", () => {
          panelHover = false;
          if (playing) scheduleAutoplay();
        });
        on(panelAside, "pointerover", (e) => {
          if (e.pointerType !== "mouse") return;
          const item = e.target instanceof Element ? e.target.closest(".rw__item") : null;
          if (!item) return;
          const pIdx = Number(item.dataset.piece);
          if (!Number.isNaN(pIdx)) setHot(pIdx, false);
        });
        on(panelAside, "pointerout", (e) => {
          if (e.pointerType !== "mouse") return;
          const item = e.target instanceof Element ? e.target.closest(".rw__item") : null;
          if (!item) return;
          const rel = e.relatedTarget instanceof Node ? e.relatedTarget : null;
          if (!rel || !item.contains(rel)) {
            clearAllHot();
          }
        });
      }

      // Radio option change inside size pickers
      on(this, "change", (e) => {
        const input = e.target instanceof HTMLInputElement ? e.target : null;
        if (!input || input.type !== "radio") return;
        const item = input.closest(".rw__item");
        if (!item) return;
        item.querySelector("[data-confirm]").disabled = false;
        engage();
      });

      // Native dialog close/backdrop for mobile picker sheets
      for (const picker of this.querySelectorAll(".rw__picker")) {
        on(picker, "click", (e) => {
          if (e.target === picker && mode === "classic") {
            const item = picker.closest(".rw__item");
            cancelBundle();
            if (item) closePicker(item, true);
          }
        });
        on(picker, "cancel", (e) => {
          e.preventDefault();
          const item = picker.closest(".rw__item");
          cancelBundle();
          if (item) closePicker(item, true);
        });
      }

      // Click router (priority order matching v2.md §9.2)
      on(this, "click", (e) => {
        const t = e.target instanceof Element ? e.target : null;
        if (!t) return;
        if (panelAside?.contains(t) && t.closest("button, a, input, select, label")) engage();

        // 1. Mobile picker close button
        const pickClose = t.closest("[data-picker-close]");
        if (pickClose) {
          const item = pickClose.closest(".rw__item");
          cancelBundle();
          if (item) closePicker(item, true);
          return;
        }

        // 2. Popup close button
        if (t.closest("[data-popup-close]")) {
          closePopup(false);
          return;
        }

        // 3. Popup stage backdrop click (beside the model)
        if (zoomed && (t === popupEl || (t.closest("[data-popup-stage]") && !t.closest(".rw__popup-model")))) {
          closePopup(false);
          return;
        }

        // 4. Pin inside popup
        const pinBtn = t.closest(".rw__pin");
        if (pinBtn) {
          engage();
          const pIdx = Number(pinBtn.dataset.pin);
          if (!Number.isNaN(pIdx)) setHot(pIdx, true);
          return;
        }

        // 5. Fallback zoom button
        if (t.closest("[data-open-look]")) {
          openPopup();
          return;
        }

        // 6. Prev / Next / Tick / Autoplay
        if (t.closest("[data-next]")) {
          next();
          return;
        }
        if (t.closest("[data-prev]")) {
          prev();
          return;
        }
        const tickBtn = t.closest("[data-tick]");
        if (tickBtn) {
          const idx = Number(tickBtn.dataset.tick);
          if (!Number.isNaN(idx)) go(idx);
          return;
        }
        if (t.closest("[data-auto]")) {
          if (!playing) {
            engaged = false;
            setPlaying(true);
          } else {
            setPlaying(false);
          }
          return;
        }

        // 7. Queue / front figure click
        const figBtn = t.closest("[data-figure]");
        if (figBtn) {
          if (figBtn.hasAttribute("data-front")) {
            openPopup();
          } else {
            const bIdx = Number(figBtn.dataset.figure);
            if (!Number.isNaN(bIdx)) {
              const s = bodyState[bIdx];
              let k = 0;
              if (mode === "ring") {
                const step = (2 * Math.PI) / nBodies;
                let phi = ((bIdx - cur) * step) % (2 * Math.PI);
                if (phi <= -Math.PI) phi += 2 * Math.PI;
                if (phi > Math.PI) phi -= 2 * Math.PI;
                k = Math.round(phi / step);
              } else if (s) {
                k = Math.round(wrapN(bIdx - target, nBodies));
                if (k > nBodies / 2) k -= nBodies;
              }
              if (k !== 0 && Math.abs(k) < 6) {
                moveTo(Math.round(target) + k);
              } else {
                openPopup();
              }
            }
          }
          return;
        }

        // 8. Size confirm inside picker
        const confirmBtn = t.closest("[data-confirm]");
        if (confirmBtn) {
          engage();
          const item = confirmBtn.closest(".rw__item");
          if (!item || item.hasAttribute("data-added")) return;
          const picker = item.querySelector(".rw__picker");
          const checked = picker?.querySelector("input:checked");
          if (!checked) return;

          item.dataset.selected = checked.value;
          const panel = item.closest(".rw__look-panel");
          if (bundlePanel === panel) {
            closePicker(item, true);
            continueBundle(panel);
          } else {
            submitItems(panel, [item], [checked.value], item.querySelector("[data-picker-toggle]"));
          }
          return;
        }

        // 9. Plus toggle button
        const plusBtn = t.closest("[data-picker-toggle]");
        if (plusBtn) {
          engage();
          const item = plusBtn.closest(".rw__item");
          if (!item || item.hasAttribute("data-added")) return;
          cancelBundle();
          if (item.dataset.singleVariant) {
            submitItems(item.closest(".rw__look-panel"), [item], [item.dataset.singleVariant], plusBtn);
            return;
          }
          const picker = item.querySelector(".rw__picker");
          if (picker?.hasAttribute("open")) {
            closePicker(item, false);
          } else {
            openPicker(item, true);
          }
          return;
        }

        // 10. Add full look CTA
        const addLookBtn = t.closest("[data-add-look]");
        if (addLookBtn) {
          engage();
          const panel = addLookBtn.closest(".rw__look-panel");
          if (!panel || addLookBtn.classList.contains("is-complete") || panel.querySelector("[data-added]")) return;
          continueBundle(panel);
          return;
        }

      });

      on(bagOpenBtn, "click", () => {
        renderBagDialog();
        if (bagDialog && !bagDialog.open) bagDialog.showModal();
      });
      on(bagDialog?.querySelector("[data-bag-close]"), "click", () => bagDialog.close());
      on(bagExportBtn, "click", exportShortlist);
      if (bagDialog) {
        on(bagDialog, "click", (e) => {
          if (e.target !== bagDialog) return;
          const { left, top, right, bottom } = bagDialog.getBoundingClientRect();
          if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) bagDialog.close();
        });
      }

      // --- Observers & Lifecycle ---
      const visObserver = new IntersectionObserver(
        (entries) => {
          visible = Boolean(entries[0]?.isIntersecting);
          if (visible) {
            kick();
            if (playing) scheduleAutoplay();
          }
        },
        { threshold: 0 },
      );
      visObserver.observe(this);
      cleanups.push(() => visObserver.disconnect());

      const reveal = () => {
        if (reduced) {
          this.classList.add("is-revealed");
          return;
        }
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            this.classList.add("is-revealed");
          });
        });
      };

      this.classList.add("rw--js");
      const revealObserver = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            reveal();
            revealObserver.disconnect();
          }
        },
        { threshold: 0, rootMargin: "0px 0px -22% 0px" },
      );
      revealObserver.observe(this);
      cleanups.push(() => revealObserver.disconnect());

      const resizeObserver = new ResizeObserver(() => measure());
      resizeObserver.observe(stage);
      cleanups.push(() => resizeObserver.disconnect());

      on(window, "resize", () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(measure, 120);
      });

      on(document, "visibilitychange", () => {
        if (!document.hidden && visible) {
          kick();
          if (playing) scheduleAutoplay();
        }
      });

      on(reducedQuery, "change", () => {
        reduced = reducedQuery.matches;
        if (reduced) {
          setPlaying(false);
          cur = target;
          setStill(true);
          this.classList.add("is-revealed");
          renderAll();
        }
      });

      // Initialize
      updateBagBadge();
      applyIndex(0, true);
      measure();
      kick();

      if (this.dataset.autoplay === "true" && !reduced) {
        setPlaying(true);
      }

      this._cleanup = () => {
        window.cancelAnimationFrame(rafId);
        window.cancelAnimationFrame(cursorRaf);
        window.clearTimeout(autoTimer);
        window.clearTimeout(toastTimer);
        window.clearTimeout(resizeTimer);
        window.clearTimeout(closePopupTimer);
        for (const timer of saveTimers) window.clearTimeout(timer);
        for (const fn of cleanups) fn();
        closePickers();
        closePopup(true);
        bagDialog?.close();
        for (const clone of clones) clone.remove();
        heroLayer.remove();
      };
    }

    disconnectedCallback() {
      this._cleanup?.();
      this._cleanup = null;
      this._rwReady = false;
    }
  }

  if (!customElements.get("runway-section")) {
    customElements.define("runway-section", RunwaySection);
  }
})();

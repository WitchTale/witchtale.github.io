(() => {
  "use strict";

  const RELEASE_API = "https://api.github.com/repos/WitchTale/launcher-releases/releases/latest";
  const THEME_STORAGE_KEY = "wt-site-theme";

  const SLIDES = [
    {
      src: "assets/screens/hero.jpg",
      title: "Главный экран",
      desc: "Живой магический шейдер, статус сервера в реальном времени и запуск в один клик."
    },
    {
      src: "assets/screens/characters.jpg",
      title: "Персонажи 3D",
      desc: "Интерактивный 3D-предпросмотр, слоты персонажей и двусторонняя синхронизация с сервером WTSkins."
    },
    {
      src: "assets/screens/skins.jpg",
      title: "Библиотека скинов",
      desc: "Загрузка скинов из файла или по ссылке, вращение 3D-модели и установка напрямую на аккаунт Microsoft."
    },
    {
      src: "assets/screens/modrinth.jpg",
      title: "Моды и Modrinth",
      desc: "Каталог клиентских модов с фильтрами, поиском и автоматической защитой от миникарт, координат и читов."
    },
    {
      src: "assets/screens/settings.jpg",
      title: "Темы и настройки",
      desc: "Быстрый выбор ОЗУ, 6 тем оформления, произвольные акценты, собственный фон и режим «не скрывать лаунчер»."
    },
    {
      src: "assets/screens/light-theme.jpg",
      title: "Светлая тема с автоконтрастом",
      desc: "Движок WCAG автоматически подбирает читаемые акценты, текст и цвета логотипа под светлый фон."
    },
    {
      src: "assets/screens/logs.jpg",
      title: "Журнал отладки Minecraft",
      desc: "Живая консоль запуска игры с подсветкой WARN/ERROR, краш-репортами и копированием лога в 1 клик."
    }
  ];

  // =========================================================================
  // 1. Theme Switcher (Obsidian Gold / Light Parchment / Amethyst Night)
  // =========================================================================
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-choice]"));
  let currentTheme = "obsidian";

  function applyTheme(themeName, persist) {
    const valid = themeName === "parchment" || themeName === "amethyst" ? themeName : "obsidian";
    currentTheme = valid;
    document.documentElement.setAttribute("data-theme", valid);

    themeButtons.forEach((btn) => {
      const isActive = btn.dataset.themeChoice === valid;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.content =
        valid === "parchment" ? "#9A6E14" : valid === "amethyst" ? "#B48BF8" : "#D4A843";
    }

    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, valid);
      } catch (_) {
        // Ignore storage restrictions
      }
    }
  }

  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved) applyTheme(saved, false);
  } catch (_) {
    // Ignore storage restrictions
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.themeChoice, true));
  });

  // =========================================================================
  // 2. Interactive Screenshot Gallery + Fullscreen Lightbox
  // =========================================================================
  const galleryImg = document.getElementById("gallery-image");
  const galleryTitle = document.getElementById("gallery-title");
  const galleryDesc = document.getElementById("gallery-desc");
  const tabButtons = Array.from(document.querySelectorAll("[data-slide]"));
  const prevBtn = document.getElementById("gallery-prev");
  const nextBtn = document.getElementById("gallery-next");
  const zoomBtn = document.getElementById("gallery-zoom");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  let activeSlide = 0;

  function renderSlide(index) {
    activeSlide = (index + SLIDES.length) % SLIDES.length;
    const item = SLIDES[activeSlide];

    if (galleryImg) {
      galleryImg.src = item.src;
      galleryImg.alt = `Witch Tale Launcher — ${item.title}`;
    }
    if (galleryTitle) galleryTitle.textContent = item.title;
    if (galleryDesc) galleryDesc.textContent = item.desc;

    tabButtons.forEach((btn, idx) => {
      const selected = idx === activeSlide;
      btn.classList.toggle("active", selected);
      btn.setAttribute("aria-selected", String(selected));
    });

    if (lightbox && !lightbox.hidden && lightboxImg && lightboxCaption) {
      lightboxImg.src = item.src;
      lightboxImg.alt = `Witch Tale Launcher — ${item.title}`;
      lightboxCaption.textContent = `${item.title} — ${item.desc}`;
    }
  }

  function openLightbox() {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    const item = SLIDES[activeSlide];
    lightboxImg.src = item.src;
    lightboxImg.alt = `Witch Tale Launcher — ${item.title}`;
    lightboxCaption.textContent = `${item.title} — ${item.desc}`;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (zoomBtn) zoomBtn.focus();
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => renderSlide(Number(btn.dataset.slide) || 0));
  });
  if (prevBtn) prevBtn.addEventListener("click", () => renderSlide(activeSlide - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => renderSlide(activeSlide + 1));
  if (zoomBtn) zoomBtn.addEventListener("click", openLightbox);
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => renderSlide(activeSlide - 1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => renderSlide(activeSlide + 1));

  if (lightbox) {
    lightbox.addEventListener("click", (ev) => {
      if (ev.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (ev) => {
    if (!lightbox || lightbox.hidden) return;
    if (ev.key === "Escape") closeLightbox();
    else if (ev.key === "ArrowLeft") renderSlide(activeSlide - 1);
    else if (ev.key === "ArrowRight") renderSlide(activeSlide + 1);
  });

  // =========================================================================
  // 3. Live GitHub Releases Metadata & Safe Markdown Changelog
  // =========================================================================
  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(1)} МБ` : `${Math.round(bytes / 1024)} КБ`;
  }

  function formatDateRu(isoString) {
    if (!isoString) return "";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function appendInlineMarkdown(parent, text) {
    const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const token = match[0];
      if (token.startsWith("**") && token.endsWith("**")) {
        const strong = document.createElement("strong");
        strong.textContent = token.slice(2, -2);
        parent.appendChild(strong);
      } else if (token.startsWith("`") && token.endsWith("`")) {
        const code = document.createElement("code");
        code.textContent = token.slice(1, -1);
        parent.appendChild(code);
      }
      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function renderSafeChangelog(container, markdown) {
    if (!container || !markdown) return;
    const lines = markdown.replace(/\r\n/g, "\n").split("\n");
    const fragment = document.createDocumentFragment();
    let currentList = null;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        currentList = null;
        continue;
      }

      if (/^#{1,4}\s+/.test(line)) {
        currentList = null;
        const h = document.createElement("h3");
        h.textContent = line.replace(/^#{1,4}\s+/, "");
        fragment.appendChild(h);
        continue;
      }

      if (/^[-*•]\s+/.test(line)) {
        if (!currentList) {
          currentList = document.createElement("ul");
          fragment.appendChild(currentList);
        }
        const li = document.createElement("li");
        appendInlineMarkdown(li, line.replace(/^[-*•]\s+/, ""));
        currentList.appendChild(li);
        continue;
      }

      currentList = null;
      const p = document.createElement("p");
      appendInlineMarkdown(p, line);
      fragment.appendChild(p);
    }

    if (fragment.childNodes.length > 0) {
      container.replaceChildren(fragment);
    }
  }

  function upgradePlatformBadge(elId, asset, label) {
    const oldEl = document.getElementById(elId);
    if (!oldEl || !asset || !asset.browser_download_url) return;

    const link = document.createElement("a");
    link.id = elId;
    link.className = "platform-badge ready";
    link.href = asset.browser_download_url;

    const dot = document.createElement("span");
    dot.className = "p-dot";
    const name = document.createElement("span");
    name.textContent = label;
    const tag = document.createElement("span");
    tag.className = "p-tag";
    tag.textContent = formatBytes(asset.size) || "Скачать";

    link.append(dot, name, tag);
    oldEl.replaceWith(link);
  }

  async function loadLatestRelease() {
    try {
      const res = await fetch(RELEASE_API, {
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!res.ok) return;

      const release = await res.json();
      const tag = release.tag_name || "v1.6.0";
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const winAsset = assets.find((a) => /win-x64\.zip$/i.test(a.name || "")) || assets[0];
      const macAsset = assets.find((a) => /(osx|macos).*\.(dmg|zip|tar\.gz)$/i.test(a.name || ""));
      const linuxAsset = assets.find((a) => /linux.*\.(AppImage|tar\.gz|zip)$/i.test(a.name || ""));

      const heroVersion = document.getElementById("hero-version");
      const changelogVersion = document.getElementById("changelog-version");
      const releaseTag = document.getElementById("release-tag");
      const releaseTitle = document.getElementById("release-title");
      const releaseLink = document.getElementById("release-link");
      const changelogDate = document.getElementById("changelog-date");
      const downloadMeta = document.getElementById("download-meta");
      const changelogBody = document.getElementById("changelog-body");
      const changelogAssets = document.getElementById("changelog-assets");

      if (heroVersion) heroVersion.textContent = tag;
      if (changelogVersion) changelogVersion.textContent = tag;
      if (releaseTag) releaseTag.textContent = tag;
      if (releaseTitle && release.name) releaseTitle.textContent = release.name;
      if (releaseLink && release.html_url) releaseLink.href = release.html_url;

      const dateText = formatDateRu(release.published_at);
      if (changelogDate && dateText) {
        changelogDate.textContent = `Опубликовано ${dateText}`;
      }

      if (winAsset && winAsset.browser_download_url) {
        document.querySelectorAll("[data-download-win]").forEach((a) => {
          a.setAttribute("href", winAsset.browser_download_url);
        });
        const sizeLabel = formatBytes(winAsset.size);
        if (downloadMeta) {
          downloadMeta.textContent = sizeLabel
            ? `${tag} · ${sizeLabel} · Windows 10 / 11`
            : `${tag} · Windows 10 / 11`;
        }
      }

      if (macAsset) upgradePlatformBadge("platform-macos", macAsset, "macOS");
      if (linuxAsset) upgradePlatformBadge("platform-linux", linuxAsset, "Linux x64");

      if (release.body && changelogBody) {
        renderSafeChangelog(changelogBody, release.body);
      }

      if (changelogAssets && assets.length > 0) {
        const frag = document.createDocumentFragment();
        assets.forEach((asset) => {
          if (!asset.browser_download_url || !asset.name) return;
          const chip = document.createElement("a");
          chip.className = "asset-chip";
          chip.href = asset.browser_download_url;

          const nameSpan = document.createElement("span");
          nameSpan.textContent = `⬇ ${asset.name}`;
          chip.appendChild(nameSpan);

          const sizeText = formatBytes(asset.size);
          if (sizeText) {
            const sizeSpan = document.createElement("span");
            sizeSpan.className = "asset-size";
            sizeSpan.textContent = sizeText;
            chip.appendChild(sizeSpan);
          }
          frag.appendChild(chip);
        });
        changelogAssets.replaceChildren(frag);
      }
    } catch (_) {
      // Static fallback stays cleanly visible
    }
  }

  loadLatestRelease();

  // =========================================================================
  // 4. Lightweight Arcane Aurora & Stardust Canvas Background
  // =========================================================================
  const canvas = document.getElementById("arcane-bg");
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const PALETTES = {
      obsidian: {
        bgTop: "#0e0a17",
        bgBottom: "#171127",
        plumeA: "rgba(92, 54, 156, 0.24)",
        plumeB: "rgba(212, 168, 67, 0.14)",
        starA: [236, 202, 114],
        starB: [215, 200, 250]
      },
      parchment: {
        bgTop: "#f6f2ea",
        bgBottom: "#ede5d6",
        plumeA: "rgba(186, 140, 52, 0.14)",
        plumeB: "rgba(154, 110, 20, 0.10)",
        starA: [154, 110, 20],
        starB: [130, 96, 48]
      },
      amethyst: {
        bgTop: "#100b1e",
        bgBottom: "#1a1134",
        plumeA: "rgba(156, 102, 245, 0.25)",
        plumeB: "rgba(116, 178, 255, 0.13)",
        starA: [204, 172, 255],
        starB: [242, 226, 255]
      }
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    const stars = Array.from({ length: 48 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 37 + 19) % 100) / 100,
      r: 1.1 + (i % 4) * 0.65,
      speedY: 0.004 + (i % 5) * 0.0018,
      driftX: ((i % 7) - 3) * 0.0012,
      phase: i * 1.37,
      warm: i % 3 !== 0
    }));

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawFrame(nowMs) {
      const t = nowMs * 0.001;
      const p = PALETTES[currentTheme] || PALETTES.obsidian;

      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, p.bgTop);
      bgGrad.addColorStop(1, p.bgBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Soft aurora plumes
      const cx1 = width * (0.24 + 0.06 * Math.sin(t * 0.22));
      const cy1 = height * (0.26 + 0.05 * Math.cos(t * 0.18));
      const r1 = Math.max(width, height) * 0.48;
      const g1 = ctx.createRadialGradient(cx1, cy1, 0, cx1, cy1, r1);
      g1.addColorStop(0, p.plumeA);
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const cx2 = width * (0.76 + 0.05 * Math.cos(t * 0.19));
      const cy2 = height * (0.34 + 0.06 * Math.sin(t * 0.15));
      const r2 = Math.max(width, height) * 0.42;
      const g2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, r2);
      g2.addColorStop(0, p.plumeB);
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Floating stardust motes
      for (const s of stars) {
        const sx = ((s.x + t * s.driftX) % 1 + 1) % 1 * width;
        const sy = ((s.y - t * s.speedY) % 1 + 1) % 1 * height;
        const pulse = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase));
        const rgb = s.warm ? p.starA : p.starB;
        const glowR = s.r * 4.5;

        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, glowR);
        sg.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${pulse.toFixed(3)})`);
        sg.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop(nowMs) {
      drawFrame(nowMs);
      if (!reducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    }

    function start() {
      if (rafId) cancelAnimationFrame(rafId);
      if (reducedMotion) {
        drawFrame(0);
      } else if (!document.hidden) {
        rafId = requestAnimationFrame(loop);
      }
    }

    resize();
    start();

    window.addEventListener("resize", () => {
      resize();
      if (reducedMotion) drawFrame(0);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden) {
        start();
      }
    });

    // Re-draw immediately on theme toggle when reduced motion is enabled
    themeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (reducedMotion) drawFrame(0);
      });
    });
  }
})();

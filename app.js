(() => {
  "use strict";

  const RELEASE_API = "https://api.github.com/repos/WitchTale/launcher-releases/releases/latest";
  const THEME_STORAGE_KEY = "wt-site-theme";

  const SLIDES = [
    {
      src: "assets/screens/hero.jpg",
      title: "Главный экран",
      desc: "Статус сервера, новости сезона и запуск клиента в один клик."
    },
    {
      src: "assets/screens/characters.jpg",
      title: "Персонажи 3D",
      desc: "Слоты персонажей, вращаемая 3D-модель и двусторонняя синхронизация с WTSkins."
    },
    {
      src: "assets/screens/skins.jpg",
      title: "Библиотека скинов",
      desc: "Загрузка PNG из файла или по ссылке, 3D-осмотр и установка на аккаунт Microsoft."
    },
    {
      src: "assets/screens/modrinth.jpg",
      title: "Моды и Modrinth",
      desc: "Каталог клиентских модов с фильтрами и проверкой от миникарт, координат и читов."
    },
    {
      src: "assets/screens/settings.jpg",
      title: "Настройки и темы",
      desc: "Выбор ОЗУ, шесть тем оформления, свой фон и режим «не скрывать лаунчер»."
    },
    {
      src: "assets/screens/light-theme.jpg",
      title: "Светлая тема",
      desc: "Автоматический расчёт контраста WCAG для текста, акцентов и логотипа."
    },
    {
      src: "assets/screens/logs.jpg",
      title: "Журнал отладки",
      desc: "Живая консоль Minecraft с фильтрами WARN/ERROR, баннером краша и копированием лога."
    }
  ];

  // =========================================================================
  // 1. Theme switcher (Obsidian / Parchment / Amethyst)
  // =========================================================================
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-choice]"));

  function applyTheme(themeName, persist) {
    const valid = themeName === "parchment" || themeName === "amethyst" ? themeName : "obsidian";
    document.documentElement.setAttribute("data-theme", valid);

    themeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.themeChoice === valid));
    });

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.content =
        valid === "parchment" ? "#f5f0e6" : valid === "amethyst" ? "#110d1c" : "#0f0c16";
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
  // 2. Launcher Screen Viewer + Keyboard-Accessible Lightbox
  // =========================================================================
  const galleryImg = document.getElementById("gallery-image");
  const galleryTitle = document.getElementById("gallery-title");
  const galleryDesc = document.getElementById("gallery-desc");
  const galleryCounter = document.getElementById("gallery-counter");
  const tabButtons = Array.from(document.querySelectorAll("[data-slide]"));
  const prevBtn = document.getElementById("gallery-prev");
  const nextBtn = document.getElementById("gallery-next");
  const zoomBtn = document.getElementById("gallery-zoom");
  const shotTriggers = Array.from(document.querySelectorAll("[data-open-slide]"));

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  let activeSlide = 0;
  let lastTriggerEl = null;

  function renderSlide(index) {
    activeSlide = (index + SLIDES.length) % SLIDES.length;
    const item = SLIDES[activeSlide];

    if (galleryImg) {
      galleryImg.src = item.src;
      galleryImg.alt = `Witch Tale Launcher — ${item.title}`;
    }
    if (galleryTitle) galleryTitle.textContent = item.title;
    if (galleryDesc) galleryDesc.textContent = item.desc;
    if (galleryCounter) galleryCounter.textContent = `${activeSlide + 1} / ${SLIDES.length}`;

    tabButtons.forEach((btn, idx) => {
      const selected = idx === activeSlide;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });

    if (lightbox && !lightbox.hidden && lightboxImg && lightboxCaption) {
      lightboxImg.src = item.src;
      lightboxImg.alt = `Witch Tale Launcher — ${item.title}`;
      lightboxCaption.textContent = `${item.title} — ${item.desc}`;
    }
  }

  function openLightbox(slideIndex, triggerEl) {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    if (typeof slideIndex === "number" && !Number.isNaN(slideIndex)) {
      renderSlide(slideIndex);
    }
    lastTriggerEl = triggerEl || document.activeElement;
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
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  tabButtons.forEach((btn, idx) => {
    btn.tabIndex = idx === 0 ? 0 : -1;
    btn.addEventListener("click", () => renderSlide(Number(btn.dataset.slide) || 0));
    btn.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowRight") {
        ev.preventDefault();
        const next = (idx + 1) % tabButtons.length;
        renderSlide(next);
        tabButtons[next].focus();
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        const prev = (idx - 1 + tabButtons.length) % tabButtons.length;
        renderSlide(prev);
        tabButtons[prev].focus();
      } else if (ev.key === "Home") {
        ev.preventDefault();
        renderSlide(0);
        tabButtons[0].focus();
      } else if (ev.key === "End") {
        ev.preventDefault();
        renderSlide(tabButtons.length - 1);
        tabButtons[tabButtons.length - 1].focus();
      }
    });
  });

  if (prevBtn) prevBtn.addEventListener("click", () => renderSlide(activeSlide - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => renderSlide(activeSlide + 1));
  if (zoomBtn) zoomBtn.addEventListener("click", () => openLightbox(activeSlide, zoomBtn));

  shotTriggers.forEach((btn) => {
    btn.addEventListener("click", () => openLightbox(Number(btn.dataset.openSlide), btn));
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => renderSlide(activeSlide - 1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => renderSlide(activeSlide + 1));

  if (lightbox) {
    lightbox.addEventListener("click", (ev) => {
      if (ev.target === lightbox || ev.target.classList.contains("lightbox-stage")) {
        closeLightbox();
      }
    });
  }

  document.addEventListener("keydown", (ev) => {
    if (!lightbox || lightbox.hidden) return;
    if (ev.key === "Escape") {
      closeLightbox();
    } else if (ev.key === "ArrowLeft") {
      renderSlide(activeSlide - 1);
    } else if (ev.key === "ArrowRight") {
      renderSlide(activeSlide + 1);
    } else if (ev.key === "Tab") {
      const focusable = [lightboxPrev, lightboxNext, lightboxClose].filter(Boolean);
      const currentIdx = focusable.indexOf(document.activeElement);
      if (ev.shiftKey && (currentIdx <= 0)) {
        ev.preventDefault();
        focusable[focusable.length - 1].focus();
      } else if (!ev.shiftKey && currentIdx === focusable.length - 1) {
        ev.preventDefault();
        focusable[0].focus();
      }
    }
  });

  // =========================================================================
  // 3. Live GitHub Releases Metadata & Safe Markdown Rendering
  // =========================================================================
  function formatBytesRu(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    const mb = bytes / (1024 * 1024);
    if (mb >= 1) {
      return `${mb.toFixed(1).replace(".", ",")}\u00a0МБ`;
    }
    return `${Math.round(bytes / 1024)}\u00a0КБ`;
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
        const h = document.createElement("h4");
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

  function linkPlatformSpan(spanId, asset, label) {
    const el = document.getElementById(spanId);
    if (!el || !asset || !asset.browser_download_url) return;
    const a = document.createElement("a");
    a.href = asset.browser_download_url;
    a.textContent = label;
    el.replaceWith(a);
  }

  async function loadLatestRelease() {
    const changelogDate = document.getElementById("changelog-date");
    try {
      const res = await fetch(RELEASE_API, {
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!res.ok) {
        if (changelogDate) changelogDate.textContent = "Актуальная версия на GitHub Releases";
        return;
      }

      const release = await res.json();
      const tag = release.tag_name || "v1.6.0";
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const winAsset = assets.find((a) => /win-x64\.zip$/i.test(a.name || "")) || assets[0];
      const macAsset = assets.find((a) => /(osx|macos).*\.(dmg|zip|tar\.gz)$/i.test(a.name || ""));
      const linuxAsset = assets.find((a) => /linux.*\.(AppImage|tar\.gz|zip)$/i.test(a.name || ""));

      const heroVersion = document.getElementById("hero-version");
      const releaseTag = document.getElementById("release-tag");
      const releaseTitle = document.getElementById("release-title");
      const releaseLink = document.getElementById("release-link");
      const downloadMeta = document.getElementById("download-meta");
      const changelogBody = document.getElementById("changelog-body");
      const changelogAssets = document.getElementById("changelog-assets");

      if (heroVersion) heroVersion.textContent = tag;
      if (releaseTag) releaseTag.textContent = tag;
      if (releaseTitle && release.name) releaseTitle.textContent = release.name;
      if (releaseLink && release.html_url) releaseLink.href = release.html_url;

      const dateText = formatDateRu(release.published_at);
      if (changelogDate) {
        changelogDate.textContent = dateText ? `Опубликовано ${dateText}` : "Опубликовано на GitHub";
      }

      if (winAsset && winAsset.browser_download_url) {
        document.querySelectorAll("[data-download-win]").forEach((a) => {
          a.setAttribute("href", winAsset.browser_download_url);
        });
        const sizeLabel = formatBytesRu(winAsset.size);
        if (downloadMeta) {
          downloadMeta.textContent = sizeLabel
            ? `Архив ZIP · ${tag} · ${sizeLabel} · Windows 10 и 11 (64-бит)`
            : `Архив ZIP · ${tag} · Windows 10 и 11 (64-бит)`;
        }
      }

      if (macAsset) linkPlatformSpan("platform-macos", macAsset, "Скачать для macOS");
      if (linuxAsset) linkPlatformSpan("platform-linux", linuxAsset, "Скачать для Linux x64");
      if (macAsset && linuxAsset) {
        const note = document.getElementById("platform-note");
        if (note) {
          note.replaceChildren(
            document.createTextNode("Доступны также сборки: "),
            Object.assign(document.createElement("a"), {
              href: macAsset.browser_download_url,
              textContent: "macOS"
            }),
            document.createTextNode(" и "),
            Object.assign(document.createElement("a"), {
              href: linuxAsset.browser_download_url,
              textContent: "Linux x64"
            }),
            document.createTextNode(".")
          );
        }
      }

      if (release.body && changelogBody) {
        renderSafeChangelog(changelogBody, release.body);
      }

      if (changelogAssets && assets.length > 0) {
        const frag = document.createDocumentFragment();
        assets.forEach((asset) => {
          if (!asset.browser_download_url || !asset.name) return;
          const row = document.createElement("a");
          row.className = "file-row";
          row.href = asset.browser_download_url;

          const nameSpan = document.createElement("span");
          nameSpan.className = "file-name";
          nameSpan.textContent = asset.name;
          row.appendChild(nameSpan);

          const sizeText = formatBytesRu(asset.size);
          if (sizeText) {
            const sizeSpan = document.createElement("span");
            sizeSpan.className = "file-size";
            sizeSpan.textContent = sizeText;
            row.appendChild(sizeSpan);
          }
          frag.appendChild(row);
        });
        changelogAssets.replaceChildren(frag);
      }
    } catch (_) {
      if (changelogDate) {
        changelogDate.textContent = "Актуальная версия на GitHub Releases";
      }
    }
  }

  loadLatestRelease();
})();

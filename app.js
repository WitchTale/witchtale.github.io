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
  let activeTheme = "obsidian";
  let onThemeUpdated = null;

  function applyTheme(themeName, persist) {
    const valid = themeName === "parchment" || themeName === "amethyst" ? themeName : "obsidian";
    activeTheme = valid;
    document.documentElement.setAttribute("data-theme", valid);

    themeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.themeChoice === valid));
    });

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.content =
        valid === "parchment" ? "#f6f2ea" : valid === "amethyst" ? "#130e22" : "#110d1a";
    }

    if (typeof onThemeUpdated === "function") {
      onThemeUpdated(valid);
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
      const winAsset =
        assets.find((a) => /WTLauncher-win-x64\.exe$/i.test(a.name || "")) ||
        assets.find((a) => /win-x64\.(exe|zip)$/i.test(a.name || "")) ||
        assets[0];
      const macAsset =
        assets.find((a) => /WTLauncher-osx-arm64$/i.test(a.name || "")) ||
        assets.find((a) => /WTLauncher-osx-x64$/i.test(a.name || "")) ||
        assets.find((a) => /(osx|macos)/i.test(a.name || ""));
      const linuxAsset =
        assets.find((a) => /WTLauncher-linux-x64$/i.test(a.name || "")) ||
        assets.find((a) => /linux-x64/i.test(a.name || "")) ||
        assets.find((a) => /linux/i.test(a.name || ""));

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
        const isExe = /\.exe$/i.test(winAsset.name || "");
        const formatLabel = isExe ? "Исполняемый файл EXE" : "Архив ZIP";
        const sizeLabel = formatBytesRu(winAsset.size);
        if (downloadMeta) {
          downloadMeta.textContent = sizeLabel
            ? `${formatLabel} · ${tag} · ${sizeLabel} · Windows 10 и 11 (64-бит)`
            : `${formatLabel} · ${tag} · Windows 10 и 11 (64-бит)`;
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
        const assetRank = (name) => {
          if (/win-x64(\.|$)/i.test(name)) return 0;
          if (/win-/i.test(name)) return 1;
          if (/(osx|macos)-arm64(\.|$)/i.test(name)) return 2;
          if (/(osx|macos)/i.test(name)) return 3;
          if (/linux-x64(\.|$)/i.test(name)) return 4;
          if (/linux/i.test(name)) return 5;
          return 6;
        };
        const orderedAssets = [...assets].sort((a, b) => {
          const na = a.name || "";
          const nb = b.name || "";
          return assetRank(na) - assetRank(nb) || na.localeCompare(nb);
        });
        const frag = document.createDocumentFragment();
        orderedAssets.forEach((asset) => {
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

  // =========================================================================
  // 4. Exact Witch Tale Launcher Magic Shader (WebGL port of MagicShaderControl)
  // =========================================================================
  const shaderCanvas = document.getElementById("magic-shader");
  const reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SHADER_PALETTES = {
    obsidian: {
      base: [17 / 255, 13 / 255, 26 / 255],
      accent: [212 / 255, 168 / 255, 67 / 255],
      isLight: 0.0,
      scrimAlpha: 0.34
    },
    parchment: {
      base: [246 / 255, 242 / 255, 234 / 255],
      accent: [143 / 255, 100 / 255, 16 / 255],
      isLight: 1.0,
      scrimAlpha: 0.28
    },
    amethyst: {
      base: [19 / 255, 14 / 255, 34 / 255],
      accent: [173 / 255, 133 / 255, 242 / 255],
      isLight: 0.0,
      scrimAlpha: 0.34
    }
  };

  if (shaderCanvas) {
    const gl =
      shaderCanvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false }) ||
      shaderCanvas.getContext("experimental-webgl", { alpha: false, antialias: false, depth: false, stencil: false });

    if (gl) {
      const vertSrc = `
        attribute vec2 aPos;
        void main() {
          gl_Position = vec4(aPos, 0.0, 1.0);
        }
      `;

      const fragSrc = `
        precision mediump float;
        uniform vec2 uResolution;
        uniform float uTime;
        uniform vec3 uBaseColor;
        uniform vec3 uAccentColor;
        uniform float uIsLight;
        uniform float uScrimAlpha;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float valueNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
        }

        float fbm(vec2 p) {
          float value = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 4; i++) {
            value += amp * valueNoise(p);
            p = vec2(p.x * 1.72 - p.y * 1.15, p.x * 1.15 + p.y * 1.72) + vec2(1.7, 9.2);
            amp *= 0.5;
          }
          return value;
        }

        float motesLayer(vec2 p, float scale, float speed, float time) {
          vec2 uv = p * scale - vec2(0.0, time * speed);
          vec2 id = floor(uv);
          vec2 gv = fract(uv) - 0.5;

          float rnd = hash21(id);
          vec2 offset = vec2(
            hash21(id + vec2(17.3, 4.1)) - 0.5,
            hash21(id + vec2(3.7, 29.8)) - 0.5
          ) * 0.64;

          float d = length(gv - offset);
          float twinkle = 0.4 + 0.6 * sin(time * (2.0 + rnd * 2.6) + rnd * 6.2831);
          float core = smoothstep(0.048, 0.0, d);
          float halo = exp(-d * 18.0) * 0.38;
          float presence = step(0.62, rnd);
          return (core + halo) * twinkle * presence;
        }

        void main() {
          vec2 res = max(uResolution, vec2(1.0, 1.0));
          vec2 fragCoord = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
          float minDim = min(res.x, res.y);
          vec2 p = (fragCoord - 0.5 * res) / max(minDim, 1.0);

          float t = uTime * 0.20;

          vec2 warpA = vec2(
            fbm(p * 1.45 + vec2(t * 0.65, -t * 0.40)),
            fbm(p * 1.45 + vec2(-t * 0.50, t * 0.60) + vec2(4.2, 1.8))
          );
          vec2 warped = p * 1.65 + (warpA - 0.5) * 1.45;
          float nebula = fbm(warped + vec2(t * 0.30, -t * 0.22));
          float nebula2 = fbm(warped * 1.35 - vec2(t * 0.25, t * 0.32) + vec2(2.4, 5.1));

          float wave1 = sin(p.x * 2.8 + warpA.x * 3.6 + t * 1.3) * cos(p.y * 2.2 - warpA.y * 2.8 + t * 0.85);
          float ribbonRaw = smoothstep(0.05, 0.92, 0.5 + 0.5 * wave1) * smoothstep(0.30, 0.86, nebula);
          float ribbon = ribbonRaw * ribbonRaw;

          float wave2 = cos(p.x * 2.1 - warpA.y * 3.1 - t * 1.0) * sin(p.y * 2.5 + warpA.x * 2.4 - t * 0.7);
          float veil = smoothstep(0.0, 0.90, 0.5 + 0.5 * wave2) * smoothstep(0.28, 0.85, nebula2);

          float dist = length(p * vec2(0.82, 1.12));
          float bloom = exp(-dist * dist * 3.2) * (0.65 + 0.35 * sin(t * 1.2 + nebula * 2.8));
          float vignette = smoothstep(1.35, 0.18, dist);

          float motesNear = motesLayer(p, 5.8, 0.12, uTime);
          float motesFar = motesLayer(p + vec2(3.1, 1.7), 10.5, 0.19, uTime) * 0.65;
          float motes = motesNear + motesFar;

          vec3 arcaneViolet = vec3(
            clamp(uBaseColor.r * 0.60 + 0.30 + uAccentColor.b * 0.18, 0.0, 1.0),
            clamp(uBaseColor.g * 0.55 + 0.14 + uAccentColor.g * 0.10, 0.0, 1.0),
            clamp(uBaseColor.b * 0.80 + 0.54 + uAccentColor.r * 0.12, 0.0, 1.0)
          );

          vec3 col;
          if (uIsLight > 0.5) {
            vec3 mistBase = mix(uBaseColor * 0.95, uBaseColor, vignette);
            vec3 pastelAccent = mix(uBaseColor, uAccentColor, 0.30);
            vec3 pastelViolet = mix(uBaseColor, arcaneViolet, 0.20);

            col = mix(mistBase, pastelViolet, veil * 0.50);
            col = mix(col, pastelAccent, ribbon * 0.45);
            col += (uAccentColor - col) * bloom * 0.14;
            col = mix(col, mix(uAccentColor, vec3(1.0, 1.0, 1.0), 0.35), clamp(motes * 0.55, 0.0, 0.65));
          } else {
            vec3 deepBase = uBaseColor * (0.68 + 0.32 * vignette);
            col = deepBase;
            col += arcaneViolet * veil * 0.34 * (0.45 + 0.55 * vignette);
            col += uAccentColor * ribbon * 0.38;
            col += mix(arcaneViolet, uAccentColor, 0.60) * bloom * 0.18;
            col += mix(uAccentColor, vec3(1.0, 0.96, 0.86), 0.55) * motes * 0.85;
          }

          col = mix(clamp(col, 0.0, 1.0), uBaseColor, uScrimAlpha);
          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
      `;

      function compileShader(type, source) {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      }

      const vs = compileShader(gl.VERTEX_SHADER, vertSrc);
      const fs = compileShader(gl.FRAGMENT_SHADER, fragSrc);
      const program = vs && fs ? gl.createProgram() : null;

      if (program) {
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);

          const quad = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, quad);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
          );

          const posLoc = gl.getAttribLocation(program, "aPos");
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

          const uRes = gl.getUniformLocation(program, "uResolution");
          const uTime = gl.getUniformLocation(program, "uTime");
          const uBase = gl.getUniformLocation(program, "uBaseColor");
          const uAccent = gl.getUniformLocation(program, "uAccentColor");
          const uIsLight = gl.getUniformLocation(program, "uIsLight");
          const uScrim = gl.getUniformLocation(program, "uScrimAlpha");

          let rafId = 0;
          const startTime = performance.now();

          function resizeGl() {
            const scale = Math.min(window.devicePixelRatio || 1, 1.5);
            const w = Math.max(1, Math.floor(window.innerWidth * scale));
            const h = Math.max(1, Math.floor(window.innerHeight * scale));
            if (shaderCanvas.width !== w || shaderCanvas.height !== h) {
              shaderCanvas.width = w;
              shaderCanvas.height = h;
              gl.viewport(0, 0, w, h);
            }
          }

          function drawGl(nowMs) {
            const p = SHADER_PALETTES[activeTheme] || SHADER_PALETTES.obsidian;
            const elapsedSec = reducedMotion ? 4.2 : ((nowMs - startTime) * 0.001) % 3600;
            gl.uniform2f(uRes, shaderCanvas.width, shaderCanvas.height);
            gl.uniform1f(uTime, elapsedSec);
            gl.uniform3f(uBase, p.base[0], p.base[1], p.base[2]);
            gl.uniform3f(uAccent, p.accent[0], p.accent[1], p.accent[2]);
            gl.uniform1f(uIsLight, p.isLight);
            gl.uniform1f(uScrim, p.scrimAlpha);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
          }

          function tickGl(nowMs) {
            drawGl(nowMs);
            if (!reducedMotion && !document.hidden) {
              rafId = requestAnimationFrame(tickGl);
            } else {
              rafId = 0;
            }
          }

          function startGl() {
            if (rafId) cancelAnimationFrame(rafId);
            if (reducedMotion) {
              drawGl(startTime);
            } else if (!document.hidden) {
              rafId = requestAnimationFrame(tickGl);
            }
          }

          resizeGl();
          startGl();

          window.addEventListener("resize", () => {
            resizeGl();
            if (reducedMotion) drawGl(startTime);
          });

          document.addEventListener("visibilitychange", () => {
            if (document.hidden && rafId) {
              cancelAnimationFrame(rafId);
              rafId = 0;
            } else if (!document.hidden) {
              startGl();
            }
          });

          shaderCanvas.addEventListener("webglcontextlost", (ev) => {
            ev.preventDefault();
            if (rafId) {
              cancelAnimationFrame(rafId);
              rafId = 0;
            }
          });

          shaderCanvas.addEventListener("webglcontextrestored", () => {
            resizeGl();
            startGl();
          });

          onThemeUpdated = () => {
            if (reducedMotion) drawGl(startTime);
          };
        }
      }
    }
  }
})();

/* ============================================================
   37fxm.github.io — 交互脚本
   纯原生 JS，无构建、无依赖
   ============================================================ */
(function () {
  "use strict";

  var SITE = window.SITE || {};
  var POSTS = (window.POSTS || []).slice().sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  });

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------- 工具 ---------------- */
  var ESCAPE_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (ch) { return ESCAPE_MAP[ch]; });
  }

  function formatDate(iso) {
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d.getTime())) return iso;
    return d.getFullYear() + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + String(d.getDate()).padStart(2, "0");
  }

  function pad2(n) { return String(n).padStart(2, "0"); }

  var toastEl = null, toastTimer = null;
  function toast(message) {
    if (!toastEl) return;
    toastEl.querySelector(".toast-text").textContent = message;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-show"); }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        resolve();
      } catch (err) { reject(err); }
    });
  }

  /* ---------------- 主题 ---------------- */
  var themeBtn = $("#theme-btn");
  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("ls-theme", theme); } catch (e) {}
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", theme === "dark" ? "切换到浅色模式" : "切换到深色模式");
      themeBtn.setAttribute("title", theme === "dark" ? "浅色模式" : "深色模式");
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#05060a" : "#f6f7fb");
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next);
    });
  }

  /* ---------------- 渲染：个人资料 ---------------- */
  function icon(name) {
    var icons = {
      github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.2 1.77 1.2 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5z"/></svg>',
      mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3.5 6 8.5 6.5L20.5 6"/></svg>',
      rss: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1.6" fill="currentColor" stroke="none"/></svg>',
      pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
      clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3.2 2"/></svg>',
      spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M17.7 6.3l-2.8 2.8M9.1 14.9l-2.8 2.8"/></svg>',
      code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 8-5 4 5 4M15 8l5 4-5 4"/></svg>',
      layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/></svg>',
      arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
      check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m4 12.5 5.2 5L20 7"/></svg>',
      copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5"/></svg>'
    };
    return icons[name] || "";
  }

  function statValue(value) {
    var minutes = POSTS.reduce(function (sum, p) { return sum + (Number(p.readingTime) || 0); }, 0);
    if (value === "auto:posts") return String(POSTS.length);
    if (value === "auto:tags") return String(allTags().length);
    if (value === "auto:skills") {
      return String((SITE.skills || []).reduce(function (n, g) { return n + (g.items || []).length; }, 0));
    }
    if (value === "auto:minutes") return String(minutes);
    return value;
  }

  function renderProfile() {
    // 头像首字
    var initialEl = $("[data-initial]");
    if (initialEl) initialEl.textContent = SITE.initial || (SITE.name || "?").slice(0, 1);

    // 统计
    var statsEl = $("[data-stats]");
    if (statsEl && SITE.stats) {
      statsEl.innerHTML = SITE.stats.map(function (s, i) {
        return '<div class="stat" data-reveal style="--d:' + (i * 70) + 'ms">' +
          '<div class="stat-value">' + escapeHtml(statValue(s.value)) + '<span class="unit">' + escapeHtml(s.suffix || "") + '</span></div>' +
          '<span class="stat-label">' + escapeHtml(s.label) + '</span>' +
          '</div>';
      }).join("");
    }

    // 技能
    var skillsEl = $("[data-skills]");
    if (skillsEl && SITE.skills) {
      skillsEl.innerHTML = SITE.skills.map(function (group, gi) {
        var items = group.items.map(function (item) {
          return '<div class="skill-item">' +
            '<div class="skill-label"><span>' + escapeHtml(item.name) + '</span>' +
            '<span class="pct">' + item.level + '%</span></div>' +
            '<div class="skill-bar"><span class="skill-fill" style="--level:' + item.level + '%"></span></div>' +
            '</div>';
        }).join("");
        return '<div class="skill-card" data-reveal style="--d:' + (gi * 90) + 'ms">' +
          '<h3>' + escapeHtml(group.group) + '</h3>' + items + '</div>';
      }).join("");
    }

    // 时间线
    var timelineEl = $("[data-timeline]");
    if (timelineEl && SITE.timeline) {
      timelineEl.innerHTML = SITE.timeline.map(function (item, i) {
        return '<div class="timeline-item" data-reveal style="--d:' + (i * 80) + 'ms">' +
          '<div class="timeline-year">' + escapeHtml(item.year) + '</div>' +
          '<div class="timeline-body"><h3>' + escapeHtml(item.title) + '</h3>' +
          '<p>' + escapeHtml(item.desc) + '</p></div></div>';
      }).join("");
    }

    // 联系方式
    var linksEl = $("[data-links]");
    if (linksEl && SITE.links) {
      linksEl.innerHTML = SITE.links.map(function (l) {
        var attrs = /^https?:/.test(l.href) ? ' target="_blank" rel="noopener noreferrer"' : "";
        var cls = l.primary ? "btn btn--primary" : "btn btn--ghost";
        return '<a class="' + cls + '" href="' + escapeHtml(l.href) + '"' + attrs + '>' +
          icon(l.icon) + '<span>' + escapeHtml(l.label) + '</span></a>';
      }).join("");
    }

    // 邮箱
    var emailEls = $$("[data-email]");
    emailEls.forEach(function (el) { el.textContent = SITE.email || ""; });

    var copyBtn = $("#copy-email");
    if (copyBtn && SITE.email) {
      copyBtn.addEventListener("click", function () {
        copyText(SITE.email).then(function () { toast("邮箱已复制：" + SITE.email); })
          .catch(function () { toast("复制失败，请手动选择"); });
      });
    }

    // 年份
    var yearEl = $("#year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // 角色文本
    var roleEl = $("[data-role]");
    if (roleEl) roleEl.textContent = SITE.role || "";
  }

  /* ---------------- 渲染：文章 ---------------- */
  var postsGrid = $("#posts-grid");
  var filterBar = $("#filter-bar");
  var currentTag = "all";

  function allTags() {
    var set = [];
    POSTS.forEach(function (p) {
      (p.tags || []).forEach(function (t) { if (set.indexOf(t) === -1) set.push(t); });
    });
    return set;
  }

  function postCardHTML(post, index) {
    var tags = (post.tags || []).map(function (t) {
      return '<span class="post-tag">' + escapeHtml(t) + '</span>';
    }).join("");
    return '<article class="post-card" data-slug="' + escapeHtml(post.slug) + '" tabindex="0" role="button" ' +
      'aria-label="阅读文章：' + escapeHtml(post.title) + '" data-reveal style="--d:' + (index * 60) + 'ms">' +
      '<div class="post-top"><span class="post-index">' + pad2(index + 1) + '</span>' +
      '<span class="post-date">' + formatDate(post.date) + '</span></div>' +
      '<h3 class="post-title">' + escapeHtml(post.title) + '</h3>' +
      '<p class="post-excerpt">' + escapeHtml(post.excerpt) + '</p>' +
      '<div class="post-foot"><div class="post-tags">' + tags + '</div>' +
      '<span class="post-read">' + post.readingTime + ' min ' + icon("arrow") + '</span></div>' +
      '</article>';
  }

  function renderPosts() {
    if (!postsGrid) return;
    var list = POSTS.filter(function (p) {
      return currentTag === "all" || (p.tags || []).indexOf(currentTag) !== -1;
    });

    if (!list.length) {
      postsGrid.innerHTML = '<div class="posts-empty">/ 这个标签下还没有文章，换一个试试 /</div>';
      return;
    }
    postsGrid.innerHTML = list.map(postCardHTML).join("");
    bindCards();
    observeReveal(postsGrid);
  }

  function renderFilters() {
    if (!filterBar) return;
    var tags = ["all"].concat(allTags());
    filterBar.innerHTML = tags.map(function (t) {
      var active = t === currentTag ? " is-active" : "";
      return '<button type="button" class="filter-btn' + active + '" data-tag="' + escapeHtml(t) + '">' +
        (t === "all" ? "全部" : escapeHtml(t)) + '</button>';
    }).join("");
    $$(".filter-btn", filterBar).forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentTag = btn.getAttribute("data-tag");
        renderFilters();
        renderPosts();
      });
    });
  }

  function bindCards() {
    $$(".post-card", postsGrid).forEach(function (card) {
      card.addEventListener("click", function () { openPost(card.getAttribute("data-slug")); });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openPost(card.getAttribute("data-slug"));
        }
      });
      if (canHover) {
        card.addEventListener("pointermove", function (e) {
          var r = card.getBoundingClientRect();
          card.style.setProperty("--mx", (e.clientX - r.left) + "px");
          card.style.setProperty("--my", (e.clientY - r.top) + "px");
        });
      }
    });
  }

  /* ---------------- Markdown 轻量渲染 ---------------- */
  function inlineFormat(text) {
    return text
      .replace(/`([^`]+)`/g, function (_, code) { return "<code>" + code + "</code>"; })
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, label, href) {
        var safe = /^(https?:\/\/|mailto:|#)/.test(href) ? href : "#";
        return '<a href="' + safe + '" target="_blank" rel="noopener noreferrer">' + label + "</a>";
      });
  }

  function renderMarkdown(md) {
    var lines = String(md).replace(/\r\n/g, "\n").trim().split("\n");
    var out = [];
    var i = 0;

    function flushList(buf) {
      if (!buf.length) return "";
      var html = '<ul>' + buf.map(function (li) { return "<li>" + inlineFormat(escapeHtml(li)) + "</li>"; }).join("") + "</ul>";
      buf.length = 0;
      return html;
    }

    var listBuf = [];
    var paraBuf = [];

    function flushParagraph() {
      if (!paraBuf.length) return "";
      var text = paraBuf.join(" ");
      paraBuf.length = 0;
      return "<p>" + inlineFormat(escapeHtml(text)) + "</p>";
    }

    while (i < lines.length) {
      var line = lines[i];
      var trimmed = line.trim();

      if (/^```/.test(trimmed)) {
        out.push(flushParagraph());
        out.push(flushList(listBuf));
        var lang = trimmed.slice(3).trim();
        i++;
        var code = [];
        while (i < lines.length && !/^```/.test(lines[i].trim())) {
          code.push(lines[i]);
          i++;
        }
        i++; // 跳过结束围栏
        out.push(
          '<pre><span class="lang">' + escapeHtml(lang || "code") + "</span>" +
          "<code>" + escapeHtml(code.join("\n")) + "</code></pre>"
        );
        continue;
      }

      if (!trimmed) {
        out.push(flushParagraph());
        out.push(flushList(listBuf));
        i++;
        continue;
      }

      if (/^##\s+/.test(trimmed)) {
        out.push(flushParagraph());
        out.push(flushList(listBuf));
        out.push("<h2>" + inlineFormat(escapeHtml(trimmed.replace(/^##\s+/, ""))) + "</h2>");
        i++;
        continue;
      }

      if (/^[-*]\s+/.test(trimmed)) {
        out.push(flushParagraph());
        listBuf.push(trimmed.replace(/^[-*]\s+/, ""));
        i++;
        continue;
      }

      if (/^>\s?/.test(trimmed)) {
        out.push(flushParagraph());
        out.push(flushList(listBuf));
        var quote = [];
        while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
          quote.push(lines[i].trim().replace(/^>\s?/, ""));
          i++;
        }
        out.push("<blockquote><p>" + inlineFormat(escapeHtml(quote.join(" "))) + "</p></blockquote>");
        continue;
      }

      paraBuf.push(trimmed);
      i++;
    }

    out.push(flushParagraph());
    out.push(flushList(listBuf));
    return out.filter(Boolean).join("\n");
  }

  /* ---------------- 文章弹层 ---------------- */
  var modal = $("#post-modal");
  var modalBody = $("#modal-body");
  var modalPanel = $(".modal-panel", modal || document);
  var lastFocus = null;

  function openPost(slug) {
    var post = POSTS.filter(function (p) { return p.slug === slug; })[0];
    if (!post || !modal) return;

    lastFocus = document.activeElement;

    var tags = (post.tags || []).map(function (t) {
      return '<span class="tag">' + escapeHtml(t) + "</span>";
    }).join("");

    modalBody.innerHTML =
      '<div class="modal-head">' +
        '<div class="modal-meta"><span>' + formatDate(post.date) + "</span><span>·</span>" +
        "<span>" + post.readingTime + " 分钟阅读</span>" + tags + "</div>" +
        '<div class="modal-actions">' +
          '<button type="button" class="icon-btn" id="modal-copy" aria-label="复制文章链接" title="复制链接">' + icon("copy") + "</button>" +
          '<button type="button" class="icon-btn" id="modal-close" aria-label="关闭文章" title="关闭">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
          "</button>" +
        "</div>" +
      "</div>" +
      '<div class="article">' +
        '<h1 class="article-title">' + escapeHtml(post.title) + "</h1>" +
        '<p class="article-lead">' + escapeHtml(post.excerpt) + "</p>" +
        '<div class="article-body">' + renderMarkdown(post.body) + "</div>" +
        '<div class="article-foot"><span>— 写于 ' + formatDate(post.date) + "</span>" +
        '<button type="button" class="btn btn--ghost" id="modal-back">返回列表</button></div>' +
      "</div>";

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    modal.scrollTop = 0;

    var closeBtn = $("#modal-close");
    if (closeBtn) closeBtn.focus({ preventScroll: true });

    $("#modal-close").addEventListener("click", closePost);
    $("#modal-back").addEventListener("click", closePost);
    $("#modal-copy").addEventListener("click", function () {
      copyText(location.origin + location.pathname + "#/post/" + post.slug)
        .then(function () { toast("文章链接已复制"); })
        .catch(function () { toast("复制失败"); });
    });

    // 代码块复制按钮
    $$("pre", modalBody).forEach(function (pre) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-copy";
      btn.textContent = "复制";
      btn.style.cssText = "position:absolute;top:6px;right:44px;font-family:var(--font-mono);font-size:.62rem;letter-spacing:.08em;padding:3px 8px;border-radius:5px;border:1px solid var(--border);color:var(--muted);background:var(--surface);opacity:0;transition:opacity .25s";
      pre.addEventListener("pointerenter", function () { btn.style.opacity = "1"; });
      pre.addEventListener("pointerleave", function () { btn.style.opacity = "0"; });
      btn.addEventListener("click", function () {
        var code = pre.querySelector("code");
        copyText(code ? code.textContent : "").then(function () {
          btn.textContent = "已复制";
          setTimeout(function () { btn.textContent = "复制"; }, 1600);
        });
      });
      pre.style.position = "relative";
      pre.appendChild(btn);
    });

    if (history.state !== "post:" + post.slug) {
      history.pushState({ post: post.slug }, "", "#/post/" + post.slug);
    }
  }

  function closePost(fromPop) {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus({ preventScroll: true });
    }
    if (!fromPop) {
      history.replaceState(null, "", location.pathname + location.search + "#posts");
    }
  }

  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closePost();
    });
    // 阅读进度
    modal.addEventListener("scroll", function () {
      var bar = $(".modal-progress i");
      if (!bar) return;
      var max = modal.scrollHeight - modal.clientHeight;
      var pct = max > 0 ? (modal.scrollTop / max) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, pct)) + "%";
    }, { passive: true });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (palette && palette.classList.contains("is-open")) closePalette();
      else if (modal && modal.classList.contains("is-open")) closePost();
    }
    // 弹层内焦点陷阱
    if (e.key === "Tab" && modal && modal.classList.contains("is-open")) {
      var nodes = $$('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])', modalBody);
      if (!nodes.length) return;
      var first = nodes[0], last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // 深链接 & 浏览器后退
  function syncFromHash() {
    var m = /^#\/post\/(.+)$/.exec(location.hash);
    if (m) openPost(decodeURIComponent(m[1]));
    else if (modal && modal.classList.contains("is-open")) closePost(true);
  }
  window.addEventListener("hashchange", syncFromHash);
  window.addEventListener("popstate", syncFromHash);

  /* ---------------- 命令面板 ---------------- */
  var palette = $("#palette");
  var paletteInput = $("#palette-input");
  var paletteList = $("#palette-list");
  var paletteItems = [];
  var paletteActive = -1;

  function buildPaletteIndex() {
    var items = [
      { kind: "页面", label: "首页", hint: "Home", act: function () { scrollToSection("top"); } },
      { kind: "页面", label: "文章列表", hint: "Posts", act: function () { scrollToSection("posts"); } },
      { kind: "页面", label: "关于我", hint: "About", act: function () { scrollToSection("about"); } },
      { kind: "页面", label: "技能栈", hint: "Skills", act: function () { scrollToSection("skills"); } },
      { kind: "页面", label: "经历", hint: "Timeline", act: function () { scrollToSection("timeline"); } },
      { kind: "页面", label: "联系我", hint: "Contact", act: function () { scrollToSection("contact"); } },
      { kind: "操作", label: "切换深浅色主题", hint: "Theme", act: function () { setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"); } }
    ];
    if (SITE.email) {
      items.push({ kind: "操作", label: "复制邮箱地址", hint: "Copy", act: function () { copyText(SITE.email).then(function () { toast("邮箱已复制"); }); } });
    }
    POSTS.forEach(function (p) {
      items.push({ kind: "文章", label: p.title, hint: (p.tags || []).join(" / "), act: function () { openPost(p.slug); } });
    });
    return items;
  }

  var paletteAll = buildPaletteIndex();

  function renderPalette(query) {
    if (!paletteList) return;
    var q = (query || "").trim().toLowerCase();
    paletteItems = paletteAll.filter(function (item) {
      if (!q) return true;
      return (item.label + " " + item.kind + " " + item.hint).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 12);

    if (!paletteItems.length) {
      paletteList.innerHTML = '<div class="palette-empty">没有匹配结果 / 试试「React」「性能」</div>';
      paletteActive = -1;
      return;
    }
    paletteList.innerHTML = paletteItems.map(function (item, idx) {
      return '<button type="button" class="palette-item' + (idx === 0 ? " is-active" : "") + '" data-idx="' + idx + '">' +
        '<span class="idx">' + pad2(idx + 1) + "</span>" +
        "<span>" + escapeHtml(item.label) + "</span>" +
        '<span class="kind">' + escapeHtml(item.hint || item.kind) + "</span></button>";
    }).join("");
    paletteActive = 0;

    $$(".palette-item", paletteList).forEach(function (btn) {
      btn.addEventListener("click", function () {
        runPaletteItem(parseInt(btn.getAttribute("data-idx"), 10));
      });
      btn.addEventListener("pointermove", function () {
        setPaletteActive(parseInt(btn.getAttribute("data-idx"), 10), false);
      });
    });
  }

  function setPaletteActive(idx, scroll) {
    var nodes = $$(".palette-item", paletteList);
    if (!nodes.length) return;
    paletteActive = (idx + nodes.length) % nodes.length;
    nodes.forEach(function (n, i) { n.classList.toggle("is-active", i === paletteActive); });
    if (scroll && nodes[paletteActive]) nodes[paletteActive].scrollIntoView({ block: "nearest" });
  }

  function runPaletteItem(idx) {
    var item = paletteItems[idx];
    if (!item) return;
    closePalette();
    setTimeout(function () { item.act(); }, 120);
  }

  function openPalette() {
    if (!palette) return;
    palette.classList.add("is-open");
    palette.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    if (paletteInput) { paletteInput.value = ""; }
    renderPalette("");
    setTimeout(function () { if (paletteInput) paletteInput.focus(); }, 60);
  }

  function closePalette() {
    if (!palette) return;
    palette.classList.remove("is-open");
    palette.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
  }

  function scrollToSection(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }

  if (palette) {
    var paletteBtn = $("#palette-btn");
    if (paletteBtn) paletteBtn.addEventListener("click", openPalette);
    palette.addEventListener("click", function (e) { if (e.target === palette) closePalette(); });
    if (paletteInput) {
      paletteInput.addEventListener("input", function () { renderPalette(paletteInput.value); });
      paletteInput.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") { e.preventDefault(); setPaletteActive(paletteActive + 1, true); }
        else if (e.key === "ArrowUp") { e.preventDefault(); setPaletteActive(paletteActive - 1, true); }
        else if (e.key === "Enter") { e.preventDefault(); runPaletteItem(paletteActive); }
      });
    }
    document.addEventListener("keydown", function (e) {
      var key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === "k") {
        e.preventDefault();
        if (palette.classList.contains("is-open")) closePalette(); else openPalette();
      }
    });
  }

  /* ---------------- 导航 ---------------- */
  var header = $(".site-header");
  var navToggle = $("#nav-toggle");
  var navLinks = $("#nav-links");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-stuck", y > 14);
    var toTop = $("#to-top");
    if (toTop) toTop.classList.toggle("is-show", y > 620);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    $$("a", navLinks).forEach(function (a) {
      a.addEventListener("click", function () {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("click", function (e) {
      if (!navLinks.classList.contains("is-open")) return;
      if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  var toTopBtn = $("#to-top");
  if (toTopBtn) {
    toTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  // 当前区块高亮
  var sections = $$("section[id]");
  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        $$("#nav-links a").forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------------- 滚动揭示 ---------------- */
  var revealObserver = null;
  function observeReveal(root) {
    var nodes = $$("[data-reveal]", root || document);
    if (!revealObserver || reducedMotion) {
      nodes.forEach(function (n) { n.classList.add("is-inview"); });
      return;
    }
    nodes.forEach(function (n) { revealObserver.observe(n); });
  }

  if ("IntersectionObserver" in window && !reducedMotion) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  }

  /* ---------------- 打字机 ---------------- */
  function typewriter() {
    var target = $("[data-typed]");
    var roles = (SITE.roles && SITE.roles.length) ? SITE.roles : ["全栈工程师"];
    if (!target) return;

    if (reducedMotion) { target.textContent = roles[0]; return; }

    var roleIndex = 0, charIndex = 0, deleting = false;

    function tick() {
      var word = roles[roleIndex % roles.length];
      if (!deleting) {
        charIndex++;
        target.textContent = word.slice(0, charIndex);
        if (charIndex === word.length) {
          deleting = true;
          return setTimeout(tick, 1700);
        }
        return setTimeout(tick, 78);
      }
      charIndex--;
      target.textContent = word.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        roleIndex++;
        return setTimeout(tick, 360);
      }
      return setTimeout(tick, 38);
    }
    setTimeout(tick, 700);
  }

  /* ---------------- 粒子背景 ---------------- */
  function initCanvas() {
    var canvas = $("#bg-canvas");
    if (!canvas || reducedMotion) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, particles = [], raf = null;
    var pointer = { x: -9999, y: -9999 };
    var linkDist = 130;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = Math.min(90, Math.max(28, Math.floor((w * h) / 22000)));
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.34,
          r: Math.random() * 1.7 + 0.7
        });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      var dark = document.documentElement.getAttribute("data-theme") !== "light";
      var dotColor = dark ? "rgba(160, 214, 255, 0.72)" : "rgba(30, 64, 175, 0.5)";

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        var dxp = p.x - pointer.x;
        var dyp = p.y - pointer.y;
        var distP = Math.sqrt(dxp * dxp + dyp * dyp);
        if (distP < 120 && distP > 0.01) {
          p.x += (dxp / distP) * 0.55;
          p.y += (dyp / distP) * 0.55;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
      }

      for (var a = 0; a < particles.length; a++) {
        for (var b = a + 1; b < particles.length; b++) {
          var dx = particles[a].x - particles[b].x;
          var dy = particles[a].y - particles[b].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < linkDist) {
            var alpha = (1 - dist / linkDist) * (dark ? 0.3 : 0.18);
            ctx.strokeStyle = dark
              ? "rgba(99, 179, 237, " + alpha + ")"
              : "rgba(37, 99, 235, " + alpha + ")";
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.stroke();
          }
        }
      }

      raf = requestAnimationFrame(frame);
    }

    resize();
    frame();

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 180);
    });

    window.addEventListener("pointermove", function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }, { passive: true });

    window.addEventListener("pointerleave", function () { pointer.x = -9999; pointer.y = -9999; });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = null;
      } else if (!raf) {
        raf = requestAnimationFrame(frame);
      }
    });
  }

  /* ---------------- 光标光晕 ---------------- */
  function initCursorGlow() {
    var glow = $(".cursor-glow");
    if (!glow || !canHover || reducedMotion) return;
    var x = 0, y = 0, tx = 0, ty = 0, ticking = false;

    document.body.classList.add("pointer-active");

    window.addEventListener("pointermove", function (e) {
      tx = e.clientX;
      ty = e.clientY;
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(function () {
          x += (tx - x) * 0.18;
          y += (ty - y) * 0.18;
          glow.style.transform = "translate3d(" + x + "px," + y + "px,0)";
          ticking = false;
        });
      }
    }, { passive: true });
  }

  /* ---------------- 初始化 ---------------- */
  function init() {
    toastEl = $("#toast");
    renderProfile();
    renderFilters();
    renderPosts();
    typewriter();

    // 首屏元素立即揭示
    $$("[data-reveal]").forEach(function (n, i) {
      if (i < 6) n.classList.add("is-inview");
    });
    observeReveal(document);

    initCanvas();
    initCursorGlow();
    syncFromHash();

    // 平滑滚动（考虑固定导航）
    $$('a[href^="#"]').forEach(function (a) {
      var href = a.getAttribute("href");
      if (!href || href === "#" || href.indexOf("#/post/") === 0) return;
      a.addEventListener("click", function (e) {
        var id = href.slice(1);
        var target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        history.replaceState(null, "", href);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

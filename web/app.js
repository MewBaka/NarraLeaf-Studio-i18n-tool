/* ===========================================================================
   NarraLeaf-Studio i18n tool — frontend (vanilla JS, no build step)
   =========================================================================== */

(function () {
    "use strict";

    const GITHUB_URL = "https://github.com/MewBaka/NarraLeaf-Studio-i18n-tool";
    const LOGO_URL = "https://www.narraleaf.com/narraleaf.ico";

    /* --------------------------------------------------------------------- */
    /* UI translations (the tool's own interface)                            */
    /* --------------------------------------------------------------------- */

    const STRINGS = {
        en: {
            welcomeTitle: "NarraLeaf-Studio i18n",
            welcomeSub: "Select a project folder to start translating",
            selectFolder: "Select project folder",
            browse: "Browse…",
            open: "Open",
            pathPlaceholder: "…or paste a project path",
            hint: "Just select your NarraLeaf-Studio folder.",
            copy: "Copy source",
            paste: "Paste",
            copied: "Copied",
            lastUnreadable: "Couldn't open your last project folder — please choose another.",
            errNotNarraleaf: "This is not a NarraLeaf-Studio project (src/shared/i18n/catalog not found).",
            errNoLocales: "No locale folders were found in the catalog.",
            errReadError: "Failed to read the project: ",
            progress: (d, t, p) => `${d}/${t} (${p}%) translated`,
            reselectFolder: "Reselect folder",
            interfaceLang: "Interface language",
            github: "GitHub repository",
            searchPlaceholder: "Search keys or content…",
            untranslatedOnly: "Untranslated only",
            save: "Save",
            saving: "Saving…",
            saved: "Saved",
            saveFailed: "Save failed",
            unsaved: "Unsaved changes",
            nsCount: (n) => `${n} namespace${n === 1 ? "" : "s"}`,
            colPath: "Path",
            colSource: "Source",
            colTarget: "Translation",
            targetPlaceholder: "Translation…",
            noRows: "No matching entries",
            noEditable: "No editable target locale (en is the source language).",
            sourceTag: "source",
            auto: "Auto (system)",
        },
        zh: {
            welcomeTitle: "NarraLeaf-Studio 本地化",
            welcomeSub: "选择项目文件夹以开始翻译",
            selectFolder: "选择项目文件夹",
            browse: "浏览…",
            open: "打开",
            pathPlaceholder: "…或粘贴项目路径",
            hint: "仅需要选择 NarraLeaf-Studio 文件夹即可",
            copy: "复制原文",
            paste: "粘贴",
            copied: "已复制",
            lastUnreadable: "无法读取上次打开的项目文件夹，请重新选择。",
            errNotNarraleaf: "这不是 NarraLeaf-Studio 项目（未找到 src/shared/i18n/catalog）。",
            errNoLocales: "catalog 中未找到任何语言文件夹。",
            errReadError: "读取项目失败：",
            progress: (d, t, p) => `总计 ${d}/${t} (${p}%) 已翻译`,
            reselectFolder: "重新选择文件夹",
            interfaceLang: "界面语言",
            github: "GitHub 仓库",
            searchPlaceholder: "搜索键名或内容…",
            untranslatedOnly: "仅未翻译",
            save: "保存",
            saving: "保存中…",
            saved: "已保存",
            saveFailed: "保存失败",
            unsaved: "有未保存的更改",
            nsCount: (n) => `${n}个命名空间`,
            colPath: "路径",
            colSource: "原文",
            colTarget: "译文",
            targetPlaceholder: "译文…",
            noRows: "没有匹配的条目",
            noEditable: "没有可编辑的目标语言（en 是源语言）。",
            sourceTag: "源",
            auto: "跟随系统",
        },
        ja: {
            welcomeTitle: "NarraLeaf-Studio 多言語化",
            welcomeSub: "プロジェクトフォルダを選択して翻訳を開始",
            selectFolder: "プロジェクトフォルダを選択",
            browse: "参照…",
            open: "開く",
            pathPlaceholder: "…またはプロジェクトのパスを貼り付け",
            hint: "NarraLeaf-Studio フォルダを選択するだけです。",
            copy: "原文をコピー",
            paste: "貼り付け",
            copied: "コピーしました",
            lastUnreadable: "前回のプロジェクトフォルダを開けませんでした。別のフォルダを選択してください。",
            errNotNarraleaf: "これは NarraLeaf-Studio プロジェクトではありません（src/shared/i18n/catalog が見つかりません）。",
            errNoLocales: "カタログに言語フォルダが見つかりませんでした。",
            errReadError: "プロジェクトの読み込みに失敗しました：",
            progress: (d, t, p) => `合計 ${d}/${t} (${p}%) 翻訳済み`,
            reselectFolder: "フォルダを再選択",
            interfaceLang: "表示言語",
            github: "GitHub リポジトリ",
            searchPlaceholder: "キーまたは内容を検索…",
            untranslatedOnly: "未翻訳のみ",
            save: "保存",
            saving: "保存中…",
            saved: "保存しました",
            saveFailed: "保存に失敗しました",
            unsaved: "未保存の変更があります",
            nsCount: (n) => `${n} 個の名前空間`,
            colPath: "パス",
            colSource: "原文",
            colTarget: "訳文",
            targetPlaceholder: "訳文…",
            noRows: "一致する項目がありません",
            noEditable: "編集可能な対象言語がありません（en がソース言語です）。",
            sourceTag: "ソース",
            auto: "システムに従う",
        },
    };

    const UI_LANG_LABELS = { zh: "简体中文", en: "English", ja: "日本語" };

    /* --------------------------------------------------------------------- */
    /* Icons                                                                 */
    /* --------------------------------------------------------------------- */

    const ICONS = {
        folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-7.5l-1.7-2.1A2 2 0 0 0 9.2 4H4Z"/></svg>',
        globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 6 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-6-3.5-9s1-6.5 3.5-9Z"/></svg>',
        github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.5 2.87 8.32 6.84 9.67.5.09.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.63.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.34 9.34 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.79-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.480-.01 2.81 0 .27.18.59.69.49A10.02 10.02 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z"/></svg>',
        search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
        chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
        check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
        grip: '<svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
        folderSmall: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-7.5l-1.7-2.1A2 2 0 0 0 9.2 4H4Z"/></svg>',
        up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>',
        copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
        paste: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1Z"/><path d="M8 6H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2"/></svg>',
    };

    /* --------------------------------------------------------------------- */
    /* State                                                                 */
    /* --------------------------------------------------------------------- */

    const LS = {
        get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
        set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
    };

    const state = {
        uiLang: "en",
        uiLangOverride: LS.get("nl_ui_lang", ""),      // "" = auto
        systemLocale: "en",
        project: null,               // load result
        locale: null,                // current target locale code
        values: {},                  // { ns: { key: value } }
        saved: {},                   // snapshot for dirty detection
        dirty: new Set(),            // "ns key" of changed leaves
        nsTotals: {},                // ns -> total source leaves
        namespace: null,             // current namespace name
        search: "",
        untranslatedOnly: false,
        columns: LS.get("nl_columns", ["path", "source", "target"]),
        widths: LS.get("nl_widths", { path: 210, source: 300, target: 380 }),
    };

    const T = () => STRINGS[state.uiLang] || STRINGS.en;
    const KEYSEP = " ";

    /* --------------------------------------------------------------------- */
    /* DOM helpers                                                           */
    /* --------------------------------------------------------------------- */

    function el(tag, props, children) {
        const node = document.createElement(tag);
        if (props) {
            for (const [k, v] of Object.entries(props)) {
                if (k === "class") node.className = v;
                else if (k === "html") node.innerHTML = v;
                else if (k === "text") node.textContent = v;
                else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
                else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
                else if (v != null && v !== false) node.setAttribute(k, v === true ? "" : v);
            }
        }
        if (children != null) {
            for (const c of [].concat(children)) {
                if (c == null || c === false) continue;
                node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
            }
        }
        return node;
    }

    const root = document.getElementById("app");
    function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

    /* --------------------------------------------------------------------- */
    /* API                                                                   */
    /* --------------------------------------------------------------------- */

    async function api(path, body) {
        const res = await fetch(path, {
            method: body ? "POST" : "GET",
            headers: body ? { "Content-Type": "application/json" } : undefined,
            body: body ? JSON.stringify(body) : undefined,
        });
        return res.json();
    }

    /* --------------------------------------------------------------------- */
    /* Language detection                                                    */
    /* --------------------------------------------------------------------- */

    function pickUiLang() {
        const cand = state.uiLangOverride || state.systemLocale || navigator.language || "en";
        const low = String(cand).toLowerCase();
        if (low.startsWith("zh")) return "zh";
        if (low.startsWith("ja")) return "ja";
        if (low.startsWith("en")) return "en";
        // fall back to browser language if system gave something else
        const nav = (navigator.language || "en").toLowerCase();
        if (nav.startsWith("zh")) return "zh";
        if (nav.startsWith("ja")) return "ja";
        return "en";
    }

    /* --------------------------------------------------------------------- */
    /* Welcome screen                                                        */
    /* --------------------------------------------------------------------- */

    function renderWelcome(error) {
        clear(root);
        const t = T();
        const pathInput = el("input", { type: "text", placeholder: t.pathPlaceholder, spellcheck: "false" });
        pathInput.addEventListener("keydown", (e) => { if (e.key === "Enter") loadProject(pathInput.value.trim()); });

        const errBox = el("div", { class: "welcome-error" + (error ? "" : " hidden") });
        if (error) {
            errBox.appendChild(el("div", { text: error.text }));
            if (error.path) errBox.appendChild(el("div", { class: "path", text: error.path }));
        }

        const card = el("div", { class: "welcome-card" }, [
            el("h1", { text: "NarraLeaf-Studio-i18n-tool" }),
            el("p", { class: "sub", text: t.welcomeSub }),
            el("button", { class: "btn-primary", onclick: selectFolderNative }, [
                el("span", { html: ICONS.folderSmall, style: { width: "18px", height: "18px", display: "inline-flex" } }),
                t.selectFolder,
            ]),
            el("div", { class: "welcome-or", text: "—" }),
            el("div", { class: "welcome-path" }, [
                pathInput,
                el("button", { onclick: () => openBrowseModal(pathInput.value.trim()) }, t.browse),
                el("button", { onclick: () => loadProject(pathInput.value.trim()) }, t.open),
            ]),
            errBox,
            el("p", { class: "welcome-hint", html: t.hint }),
        ]);

        // Globe (interface language) available on the welcome screen too.
        const langWrap = el("div", { style: { position: "absolute", top: "18px", right: "20px" } });
        const langBtn = el("button", { class: "icon-btn", title: t.interfaceLang, html: ICONS.globe });
        const menu = buildLangMenu();
        langBtn.addEventListener("click", (e) => { e.stopPropagation(); menu.classList.toggle("hidden"); });
        langWrap.appendChild(langBtn);
        langWrap.appendChild(menu);

        const wrap = el("div", { class: "welcome" }, [card]);
        wrap.style.position = "relative";
        wrap.appendChild(langWrap);
        root.appendChild(wrap);
    }

    /* --------------------------------------------------------------------- */
    /* Folder selection                                                      */
    /* --------------------------------------------------------------------- */

    async function selectFolderNative() {
        try {
            const res = await api("/api/select-folder", {});
            if (res && !res.canceled && res.path) loadProject(res.path);
        } catch (err) {
            toast(String(err), true);
        }
    }

    async function loadProject(path) {
        if (!path) return;
        const res = await api("/api/load-project", { path });
        if (!res || !res.ok) {
            const t = T();
            let text;
            if (res && res.reason === "not-narraleaf") text = t.errNotNarraleaf;
            else if (res && res.reason === "no-locales") text = t.errNoLocales;
            else text = t.errReadError + ((res && res.message) || "unknown");
            renderWelcome({ text, path: (res && res.path) || path });
            return;
        }
        setupProject(res);
    }

    function setupProject(data) {
        state.project = data;
        // Remember this folder so we can reopen it automatically next time.
        LS.set("nl_last_project", data.projectPath);
        // Precompute per-namespace totals.
        state.nsTotals = {};
        for (const ns of data.namespaces) state.nsTotals[ns.name] = ns.leaves.length;

        // Pick a default editable (non-source) locale.
        const editable = data.locales.filter((l) => !l.source);
        state.locale = editable.length ? editable[0].code : null;
        state.namespace = data.namespaces.length ? data.namespaces[0].name : null;
        loadLocaleValues();
        renderApp();
    }

    function loadLocaleValues() {
        // Deep-copy the stored translations for the current locale into the
        // working set, seeding an empty object per known namespace.
        state.values = {};
        state.saved = {};
        state.dirty = new Set();
        if (!state.locale) return;
        const stored = (state.project.translations && state.project.translations[state.locale]) || {};
        for (const ns of state.project.namespaces) {
            const src = stored[ns.name] || {};
            const vals = {};
            for (const leaf of ns.leaves) {
                vals[leaf.key] = src[leaf.key] != null ? src[leaf.key] : "";
            }
            state.values[ns.name] = vals;
            state.saved[ns.name] = Object.assign({}, vals);
        }
    }

    /* --------------------------------------------------------------------- */
    /* Main app render                                                       */
    /* --------------------------------------------------------------------- */

    function renderApp() {
        clear(root);
        const editable = state.project.locales.filter((l) => !l.source);

        const main = el("div", { class: "main" }, [
            buildTopBar(editable),
            buildSubBar(),
            el("div", { class: "body" }, [
                el("div", { class: "sidebar", id: "sidebar" }),
                el("div", { class: "table-area", id: "tableArea" }, [
                    el("div", { class: "table-scroll", id: "tableScroll" }),
                ]),
            ]),
        ]);
        root.appendChild(main);

        applyGridTemplate();
        renderSidebar();
        renderTable();
        updateProgress();

        document.addEventListener("click", closeMenus);
    }

    function buildTopBar(editable) {
        const t = T();

        /* locale dropdown */
        const localeWrap = el("div", { class: "locale-select" });
        const cur = state.project.locales.find((l) => l.code === state.locale);
        const localeBtn = el("button", { class: "locale-btn" }, [
            el("span", { text: cur ? cur.label : (T().noEditable) }),
            el("span", { class: "chev", html: ICONS.chevron, style: { width: "16px", height: "16px", display: "inline-flex" } }),
        ]);
        const dd = el("div", { class: "dropdown hidden" });
        for (const l of state.project.locales) {
            if (l.source) {
                dd.appendChild(el("div", { class: "dropdown-item source" }, [
                    el("span", { text: l.label }),
                    el("span", { class: "tag", text: t.sourceTag }),
                ]));
            } else {
                const item = el("div", { class: "dropdown-item" + (l.code === state.locale ? " active" : "") }, [
                    el("span", { text: l.label }),
                    l.code === state.locale ? el("span", { class: "check", html: ICONS.check, style: { width: "16px", height: "16px", display: "inline-flex" } }) : null,
                ]);
                item.addEventListener("click", () => { switchLocale(l.code); dd.classList.add("hidden"); });
                dd.appendChild(item);
            }
        }
        localeBtn.addEventListener("click", (e) => { e.stopPropagation(); closeMenus(); dd.classList.toggle("hidden"); });
        localeWrap.appendChild(localeBtn);
        localeWrap.appendChild(dd);

        /* progress */
        const progress = el("span", { class: "progress-text", id: "progressText" });

        /* icons */
        const folderBtn = el("button", { class: "icon-btn", title: t.reselectFolder, html: ICONS.folder, onclick: selectFolderNative });

        const langWrap = el("div", { style: { position: "relative" } });
        const langBtn = el("button", { class: "icon-btn", title: t.interfaceLang, html: ICONS.globe });
        const langMenu = buildLangMenu();
        langBtn.addEventListener("click", (e) => { e.stopPropagation(); closeMenus(); langMenu.classList.toggle("hidden"); });
        langWrap.appendChild(langBtn);
        langWrap.appendChild(langMenu);

        const ghBtn = el("button", { class: "icon-btn", title: t.github, html: ICONS.github, onclick: () => window.open(GITHUB_URL, "_blank", "noopener") });

        /* search */
        const searchInput = el("input", { type: "text", placeholder: t.searchPlaceholder, value: state.search, spellcheck: "false" });
        searchInput.addEventListener("input", () => { state.search = searchInput.value; renderTable(); });
        const search = el("div", { class: "search" }, [el("span", { html: ICONS.search }), searchInput]);

        /* untranslated toggle */
        const toggle = el("button", {
            class: "toggle-btn" + (state.untranslatedOnly ? " active" : ""),
            text: t.untranslatedOnly,
            onclick: (e) => {
                state.untranslatedOnly = !state.untranslatedOnly;
                e.currentTarget.classList.toggle("active", state.untranslatedOnly);
                renderTable();
            },
        });

        /* save */
        const saveBtn = el("button", { class: "save-btn", id: "saveBtn", text: t.save, disabled: true, onclick: save });

        return el("div", { class: "topbar" }, [
            localeWrap, progress,
            el("span", { class: "topbar-spacer" }),
            folderBtn, langWrap, ghBtn,
            search, toggle, saveBtn,
        ]);
    }

    function buildLangMenu() {
        const t = T();
        const menu = el("div", { class: "menu hidden" });
        const opts = [["", t.auto], ["zh", UI_LANG_LABELS.zh], ["en", UI_LANG_LABELS.en], ["ja", UI_LANG_LABELS.ja]];
        for (const [code, label] of opts) {
            const active = state.uiLangOverride === code;
            const item = el("div", { class: "menu-item" + (active ? " active" : "") }, [
                el("span", { text: label }),
                active ? el("span", { class: "check", html: ICONS.check, style: { width: "15px", height: "15px", display: "inline-flex" } }) : null,
            ]);
            item.addEventListener("click", () => setUiLang(code));
            menu.appendChild(item);
        }
        return menu;
    }

    function buildSubBar() {
        const t = T();
        return el("div", { class: "subbar" }, [
            el("span", { class: "proj-path", text: state.project.projectPath, title: state.project.projectPath }),
            el("span", { text: t.nsCount(state.project.namespaces.length) }),
            el("span", { class: "dirty-flag hidden", id: "dirtyFlag", text: t.unsaved }),
        ]);
    }

    function closeMenus() {
        document.querySelectorAll(".dropdown, .menu").forEach((n) => n.classList.add("hidden"));
    }

    /* --------------------------------------------------------------------- */
    /* Sidebar                                                               */
    /* --------------------------------------------------------------------- */

    function renderSidebar() {
        const sidebar = document.getElementById("sidebar");
        if (!sidebar) return;
        clear(sidebar);
        for (const ns of state.project.namespaces) {
            const total = state.nsTotals[ns.name];
            const done = nsDone(ns.name);
            const item = el("div", {
                class: "ns-item" + (ns.name === state.namespace ? " active" : ""),
                onclick: () => selectNamespace(ns.name),
            }, [
                el("span", { text: ns.name }),
                el("span", { class: "badge " + badgeClass(done, total), id: "badge-" + cssId(ns.name), text: done + "/" + total }),
            ]);
            sidebar.appendChild(item);
        }
    }

    function badgeClass(done, total) {
        if (total > 0 && done >= total) return "done";
        if (done > 0) return "partial";
        return "empty";
    }

    function nsDone(ns) {
        const vals = state.values[ns] || {};
        let n = 0;
        for (const k in vals) if (vals[k] && vals[k].length) n++;
        return n;
    }

    function selectNamespace(ns) {
        if (state.namespace === ns) return;
        state.namespace = ns;
        document.querySelectorAll(".ns-item").forEach((n) => {
            n.classList.toggle("active", n.firstChild && n.firstChild.textContent === ns);
        });
        renderTable();
    }

    /* --------------------------------------------------------------------- */
    /* Table                                                                 */
    /* --------------------------------------------------------------------- */

    const COL_LABEL = () => ({ path: T().colPath, source: T().colSource, target: T().colTarget });

    function applyGridTemplate() {
        const area = document.getElementById("tableArea");
        if (!area) return;
        const cols = state.columns;
        const parts = cols.map((c, i) => {
            const w = state.widths[c] || 200;
            return i === cols.length - 1 ? `minmax(${w}px, 1fr)` : `${w}px`;
        });
        area.style.setProperty("--grid-cols", parts.join(" "));
    }

    function currentLeaves() {
        const ns = state.project.namespaces.find((n) => n.name === state.namespace);
        return ns ? ns.leaves : [];
    }

    function filteredLeaves() {
        const q = state.search.trim().toLowerCase();
        const vals = state.values[state.namespace] || {};
        return currentLeaves().filter((leaf) => {
            if (state.untranslatedOnly && vals[leaf.key] && vals[leaf.key].length) return false;
            if (!q) return true;
            const tgt = vals[leaf.key] || "";
            return leaf.key.toLowerCase().includes(q) ||
                (leaf.source || "").toLowerCase().includes(q) ||
                tgt.toLowerCase().includes(q);
        });
    }

    function renderTable() {
        const scroll = document.getElementById("tableScroll");
        if (!scroll) return;
        clear(scroll);
        applyGridTemplate();

        scroll.appendChild(buildThead());

        const leaves = filteredLeaves();
        if (!leaves.length) {
            scroll.appendChild(el("div", { class: "empty-state", text: T().noRows }));
            return;
        }
        const vals = state.values[state.namespace] || {};
        const frag = document.createDocumentFragment();
        for (const leaf of leaves) {
            frag.appendChild(buildRow(leaf, vals));
        }
        scroll.appendChild(frag);
        // Autosize existing translations so nothing is clipped.
        requestAnimationFrame(() => {
            scroll.querySelectorAll(".tr-textarea").forEach(autosize);
        });
    }

    function buildThead() {
        const labels = COL_LABEL();
        const thead = el("div", { class: "thead" });
        state.columns.forEach((col, index) => {
            const th = el("div", { class: "th", draggable: "true", "data-col": col }, [
                el("span", { class: "grip", html: ICONS.grip, style: { display: "inline-flex" } }),
                el("span", { text: labels[col] }),
            ]);
            attachColumnDrag(th, index);
            // resizer (not on the last, which flexes)
            if (index < state.columns.length - 1) {
                const rz = el("div", { class: "col-resizer", "data-col": col });
                attachColumnResize(rz, col);
                th.appendChild(rz);
            }
            thead.appendChild(th);
        });
        return thead;
    }

    function buildRow(leaf, vals) {
        const t = T();
        const cells = {
            path: () => el("div", { class: "td path", text: leaf.key }),
            source: () => {
                const copyBtn = el("button", { class: "cell-btn copy-btn", title: t.copy, html: ICONS.copy });
                copyBtn.addEventListener("mousedown", (e) => e.preventDefault());
                copyBtn.addEventListener("click", (e) => { e.stopPropagation(); copyText(leaf.source, copyBtn); });
                return el("div", { class: "td source" }, [
                    el("span", { class: "source-text", text: leaf.source }),
                    copyBtn,
                ]);
            },
            target: () => {
                const ta = el("textarea", {
                    class: "tr-textarea" + (vals[leaf.key] ? " filled" : ""),
                    placeholder: t.targetPlaceholder,
                    spellcheck: "false",
                    rows: "1",
                });
                ta.value = vals[leaf.key] || "";
                ta.addEventListener("input", () => onEdit(leaf.key, ta));
                const pasteBtn = el("button", { class: "cell-btn paste-btn", title: t.paste, html: ICONS.paste });
                // Keep the textarea's caret/selection when clicking paste.
                pasteBtn.addEventListener("mousedown", (e) => e.preventDefault());
                pasteBtn.addEventListener("click", (e) => { e.stopPropagation(); pasteInto(ta, leaf.key, pasteBtn); });
                return el("div", { class: "td target" }, [ta, pasteBtn]);
            },
        };
        const row = el("div", { class: "trow" });
        for (const col of state.columns) row.appendChild(cells[col]());
        return row;
    }

    function autosize(ta) {
        ta.style.height = "auto";
        const h = Math.max(30, Math.min(ta.scrollHeight + 2, 400));
        ta.style.height = h + "px";
    }

    async function copyText(text, btn) {
        let ok = false;
        try {
            await navigator.clipboard.writeText(text);
            ok = true;
        } catch {
            const tmp = document.createElement("textarea");
            tmp.value = text;
            tmp.style.position = "fixed";
            tmp.style.opacity = "0";
            document.body.appendChild(tmp);
            tmp.select();
            try { ok = document.execCommand("copy"); } catch { ok = false; }
            document.body.removeChild(tmp);
        }
        if (ok) { flashBtn(btn); toast(T().copied); }
    }

    async function pasteInto(ta, key, btn) {
        let text = "";
        try {
            text = await navigator.clipboard.readText();
        } catch {
            ta.focus();
            return;
        }
        if (text == null) return;
        // Replace the entire translation with the clipboard content.
        ta.value = text;
        ta.focus();
        const pos = text.length;
        try { ta.setSelectionRange(pos, pos); } catch { /* ignore */ }
        onEdit(key, ta);
        flashBtn(btn);
    }

    function flashBtn(btn) {
        btn.classList.add("flash");
        setTimeout(() => btn.classList.remove("flash"), 550);
    }

    function onEdit(key, ta) {
        const ns = state.namespace;
        const val = ta.value;
        state.values[ns][key] = val;
        ta.classList.toggle("filled", !!val);
        autosize(ta);

        const dkey = ns + KEYSEP + key;
        if ((state.saved[ns][key] || "") !== (val || "")) state.dirty.add(dkey);
        else state.dirty.delete(dkey);

        updateProgress();
        updateNsBadge(ns);
    }

    /* --------------------------------------------------------------------- */
    /* Column reorder + resize                                               */
    /* --------------------------------------------------------------------- */

    let dragCol = null;

    function attachColumnDrag(th, index) {
        th.addEventListener("dragstart", (e) => {
            dragCol = index;
            th.classList.add("dragging");
            e.dataTransfer.effectAllowed = "move";
            try { e.dataTransfer.setData("text/plain", String(index)); } catch { /* ignore */ }
        });
        th.addEventListener("dragend", () => {
            th.classList.remove("dragging");
            document.querySelectorAll(".th").forEach((n) => n.classList.remove("drag-over"));
            dragCol = null;
        });
        th.addEventListener("dragover", (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; th.classList.add("drag-over"); });
        th.addEventListener("dragleave", () => th.classList.remove("drag-over"));
        th.addEventListener("drop", (e) => {
            e.preventDefault();
            th.classList.remove("drag-over");
            if (dragCol == null || dragCol === index) return;
            const cols = state.columns.slice();
            const [moved] = cols.splice(dragCol, 1);
            cols.splice(index, 0, moved);
            state.columns = cols;
            LS.set("nl_columns", cols);
            renderTable();
        });
    }

    function attachColumnResize(handle, col) {
        handle.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            e.stopPropagation();
            handle.classList.add("active");
            const startX = e.clientX;
            const startW = state.widths[col] || 200;
            try { handle.setPointerCapture(e.pointerId); } catch { /* ignore */ }
            const onMove = (ev) => {
                const w = Math.max(120, Math.min(900, startW + (ev.clientX - startX)));
                state.widths[col] = w;
                applyGridTemplate();
            };
            const onUp = () => {
                handle.classList.remove("active");
                handle.removeEventListener("pointermove", onMove);
                handle.removeEventListener("pointerup", onUp);
                LS.set("nl_widths", state.widths);
            };
            handle.addEventListener("pointermove", onMove);
            handle.addEventListener("pointerup", onUp);
        });
        // Prevent drag from starting when grabbing the resizer.
        handle.addEventListener("dragstart", (e) => { e.preventDefault(); e.stopPropagation(); });
    }

    /* --------------------------------------------------------------------- */
    /* Progress + dirty                                                      */
    /* --------------------------------------------------------------------- */

    function updateProgress() {
        let done = 0, total = 0;
        for (const ns of state.project.namespaces) {
            total += state.nsTotals[ns.name];
            done += nsDone(ns.name);
        }
        const pct = total ? Math.round((done / total) * 100) : 0;
        const pt = document.getElementById("progressText");
        if (pt) pt.textContent = T().progress(done, total, pct);

        const dirty = state.dirty.size > 0;
        const saveBtn = document.getElementById("saveBtn");
        if (saveBtn) { saveBtn.classList.toggle("dirty", dirty); saveBtn.disabled = !dirty; }
        const flag = document.getElementById("dirtyFlag");
        if (flag) flag.classList.toggle("hidden", !dirty);
    }

    function updateNsBadge(ns) {
        const badge = document.getElementById("badge-" + cssId(ns));
        if (!badge) return;
        const total = state.nsTotals[ns];
        const done = nsDone(ns);
        badge.textContent = done + "/" + total;
        badge.className = "badge " + badgeClass(done, total);
    }

    function cssId(name) { return name.replace(/[^A-Za-z0-9_-]/g, "_"); }

    /* --------------------------------------------------------------------- */
    /* Locale switching + UI language                                        */
    /* --------------------------------------------------------------------- */

    function switchLocale(code) {
        if (code === state.locale) return;
        if (state.dirty.size > 0) {
            const t = T();
            if (!window.confirm(t.unsaved + " — " + t.save + "?")) {
                // Discard silently and switch.
            }
        }
        state.locale = code;
        loadLocaleValues();
        renderApp();
    }

    function setUiLang(code) {
        state.uiLangOverride = code;
        LS.set("nl_ui_lang", code);
        state.uiLang = pickUiLang();
        closeMenus();
        if (state.project) renderApp();
        else renderWelcome();
    }

    /* --------------------------------------------------------------------- */
    /* Save                                                                  */
    /* --------------------------------------------------------------------- */

    async function save() {
        if (state.dirty.size === 0) return;
        const t = T();
        const saveBtn = document.getElementById("saveBtn");
        if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = t.saving; }

        // Send only non-empty values (backend removes empties anyway).
        const payload = {};
        for (const ns in state.values) {
            const out = {};
            for (const k in state.values[ns]) {
                if (state.values[ns][k]) out[k] = state.values[ns][k];
            }
            payload[ns] = out;
        }

        const res = await api("/api/save", { path: state.project.projectPath, locale: state.locale, values: payload });
        if (saveBtn) saveBtn.textContent = t.save;
        if (res && res.ok) {
            // Commit snapshot.
            for (const ns in state.values) state.saved[ns] = Object.assign({}, state.values[ns]);
            state.dirty = new Set();
            // Reflect into the loaded project translations so re-switching keeps them.
            state.project.translations[state.locale] = deepCopyValues(payload);
            updateProgress();
            toast(t.saved);
        } else {
            toast((res && res.error) ? t.saveFailed + ": " + res.error : t.saveFailed, true);
            updateProgress();
        }
    }

    function deepCopyValues(v) {
        const out = {};
        for (const ns in v) out[ns] = Object.assign({}, v[ns]);
        return out;
    }

    /* --------------------------------------------------------------------- */
    /* Directory browser modal                                               */
    /* --------------------------------------------------------------------- */

    async function openBrowseModal(startPath) {
        const overlay = el("div", { class: "modal-overlay" });
        const listEl = el("div", { class: "modal-list" });
        const curEl = el("div", { class: "modal-cur" });
        let currentPath = startPath || "";

        const t = T();
        const chooseBtn = el("button", { class: "btn-primary" }, t.open);
        chooseBtn.addEventListener("click", () => { document.body.removeChild(overlay); loadProject(currentPath); });

        async function go(p) {
            const res = await api("/api/browse?path=" + encodeURIComponent(p || ""));
            if (!res || !res.ok) { curEl.textContent = (res && res.error) || "error"; return; }
            currentPath = res.path;
            curEl.textContent = res.path + (res.isProject ? "  ✓" : "");
            clear(listEl);
            if (res.parent) {
                const up = el("div", { class: "modal-row up", onclick: () => go(res.parent) }, [
                    el("span", { html: ICONS.up }), el("span", { text: ".." }),
                ]);
                listEl.appendChild(up);
            }
            for (const d of res.dirs) {
                const row = el("div", { class: "modal-row", onclick: () => go(d.path) }, [
                    el("span", { html: ICONS.folderSmall }),
                    el("span", { text: d.name }),
                ]);
                listEl.appendChild(row);
            }
        }

        const modal = el("div", { class: "modal" }, [
            el("div", { class: "modal-head" }, [
                el("h3", { text: t.selectFolder }),
                el("button", { class: "btn-ghost", text: "✕", onclick: () => document.body.removeChild(overlay) }),
            ]),
            curEl, listEl,
            el("div", { class: "modal-foot" }, [chooseBtn]),
        ]);
        overlay.appendChild(modal);
        overlay.addEventListener("click", (e) => { if (e.target === overlay) document.body.removeChild(overlay); });
        document.body.appendChild(overlay);
        go(currentPath);
    }

    /* --------------------------------------------------------------------- */
    /* Toast                                                                 */
    /* --------------------------------------------------------------------- */

    let toastTimer = null;
    function toast(msg, isError) {
        let node = document.getElementById("toast");
        if (!node) { node = el("div", { class: "toast", id: "toast" }); document.body.appendChild(node); }
        node.textContent = msg;
        node.className = "toast show" + (isError ? " error" : "");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { node.className = "toast" + (isError ? " error" : ""); }, 2600);
    }

    /* --------------------------------------------------------------------- */
    /* Keyboard: Cmd/Ctrl+S to save                                          */
    /* --------------------------------------------------------------------- */

    document.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
            e.preventDefault();
            if (state.project && state.dirty.size > 0) save();
        }
    });

    /* --------------------------------------------------------------------- */
    /* Warn before leaving with unsaved changes                              */
    /* --------------------------------------------------------------------- */

    window.addEventListener("beforeunload", (e) => {
        if (state.project && state.dirty.size > 0) {
            e.preventDefault();
            e.returnValue = "";   // triggers the browser's native confirm dialog
            return "";
        }
    });

    /* --------------------------------------------------------------------- */
    /* Boot                                                                  */
    /* --------------------------------------------------------------------- */

    async function boot() {
        try {
            const res = await api("/api/system-locale");
            state.systemLocale = (res && res.locale) || navigator.language || "en";
        } catch {
            state.systemLocale = navigator.language || "en";
        }
        state.uiLang = pickUiLang();
        document.documentElement.lang = state.uiLang;
        await reopenLastOrWelcome();
    }

    // Reopen the last-used project automatically; only fall back to the folder
    // picker if that folder can no longer be read.
    async function reopenLastOrWelcome() {
        const last = LS.get("nl_last_project", "");
        if (!last) { renderWelcome(); return; }
        let res = null;
        try {
            res = await api("/api/load-project", { path: last });
        } catch { /* network/parse error → treated as unreadable below */ }
        if (res && res.ok) {
            setupProject(res);
        } else {
            renderWelcome({ text: T().lastUnreadable, path: last });
        }
    }

    boot();
})();

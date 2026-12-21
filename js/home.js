/* ==========================================================================
   beStudio Pro: Project Home Screen, Recent Library, Import/Export &
   AI Brief Markdown Spec Generator + Direct AI JSON Loader
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});

  const BRIEF_STARTERS = [
    {
      id: "brief-studio",
      label: "Creative studio",
      brief: "Build a calm, minimalist website for Studio Kova, an architectural and industrial design practice in Tokyo. Include a navigation bar, editorial hero, a 2-section side-by-side row pairing studio philosophy with selected visual image cards, a bento grid showcasing disciplines and metrics, an FAQ accordion, and a clean footer."
    },
    {
      id: "brief-saas",
      label: "SaaS product",
      brief: "Create a crisp product launch website for Lattice, a local-first database sync tool for engineering teams. Include a sticky navbar, hero with dual CTAs, a bento grid highlighting latency and architecture, a 3-tier monthly/yearly pricing table, FAQ accordion, and footer."
    },
    {
      id: "brief-editorial",
      label: "Editorial journal",
      brief: "Design an independent monograph and essay publication called Northline Journal. Focus on calm typography, a featured hero article, a 3-card image gallery of recent issues, a long-form reading essay with pull quote, and a minimalist newsletter footer."
    },
    {
      id: "brief-hardware",
      label: "Hardware launch",
      brief: "Build a studio-grade showcase page for Mono 01, a machined aluminum desktop acoustic monitor. Include a hero stage, adjustable 3-column technical specs, a bento grid with media frames ready for product photos, a before/after acoustic room comparison, and a preorder CTA."
    }
  ];

  let activeHomeTab = "recent"; // recent | templates | markdown
  let activeMdPane = "spec"; // spec | load-json
  let userBrief = BRIEF_STARTERS[0].brief;
  let styleTarget = "current"; // "current" or a BS.LOOKS id
  let mdCustomEdited = false;
  let mdDraft = "";
  let jsonPasteDraft = "";
  const aiOpts = {
    multiColRows: true,
    bentoAndCols: true,
    mediaPlaceholders: true,
    interactiveBlocks: true
  };

  function getTargetThemeSpec() {
    const p = BS.state.project || {};
    if (styleTarget === "current") {
      return {
        label: `Current Studio Theme (${p.look || "monochrome-dark"})`,
        look: p.look || "monochrome-dark",
        canvasTheme: p.canvasTheme || "dark",
        tokens: { ...(p.tokens || BS.LOOKS[0].tokens) },
        masterGuide: {
          displayFont: p.masterGuide?.displayFont || "Plus Jakarta Sans",
          bodyFont: p.masterGuide?.bodyFont || "Inter",
          monoFont: p.masterGuide?.monoFont || "JetBrains Mono",
          baseSize: p.masterGuide?.baseSize || 16,
          lineHeight: p.masterGuide?.lineHeight || 1.6,
          sectionPadY: p.masterGuide?.sectionPadY ?? 64,
          containerWidth: p.masterGuide?.containerWidth || 1080
        },
        customPalette: Array.isArray(p.customPalette) ? p.customPalette : [],
        googleFonts: Array.isArray(p.googleFonts) && p.googleFonts.length ? p.googleFonts : ["Inter", "Plus Jakarta Sans", "JetBrains Mono"]
      };
    }
    const lookObj = BS.LOOKS.find((l) => l.id === styleTarget) || BS.LOOKS[0];
    return {
      label: `${lookObj.name} (${lookObj.theme})`,
      look: lookObj.id,
      canvasTheme: lookObj.theme,
      tokens: { ...lookObj.tokens },
      masterGuide: {
        displayFont: p.masterGuide?.displayFont || "Plus Jakarta Sans",
        bodyFont: p.masterGuide?.bodyFont || "Inter",
        monoFont: p.masterGuide?.monoFont || "JetBrains Mono",
        baseSize: p.masterGuide?.baseSize || 16,
        lineHeight: p.masterGuide?.lineHeight || 1.6,
        sectionPadY: p.masterGuide?.sectionPadY ?? 64,
        containerWidth: p.masterGuide?.containerWidth || 1080
      },
      customPalette: [],
      googleFonts: ["Inter", "Plus Jakarta Sans", "JetBrains Mono"]
    };
  }

  function buildAIMarkdownSpec() {
    const theme = getTargetThemeSpec();
    const looksList = (BS.LOOKS || []).map((l) => `- \`${l.id}\` (${l.name}, ${l.theme}): bg \`${l.tokens["--c-bg"]}\`, surface \`${l.tokens["--c-surface"]}\`, text \`${l.tokens["--c-text"]}\`, accent \`${l.tokens["--c-primary"]}\``).join("\n");
    const toolsCatalog = (BS.TOOL_CATEGORIES || []).map((cat) => {
      const items = cat.items.map((it) => `  - \`${it.id}\` (${it.name}): ${it.desc}`).join("\n");
      return `- **${cat.name}**\n${items}`;
    }).join("\n");

    const customSwatches = theme.customPalette.length
      ? `\n### Custom Brand Swatches\n${theme.customPalette.map((s) => `- \`${s.token}\` (${s.name}): \`${s.value}\``).join("\n")}\n`
      : "";

    const sampleJson = JSON.stringify({
      title: "Studio Kova",
      templateId: "ai-generated",
      canvasTheme: theme.canvasTheme,
      look: theme.look,
      tokens: theme.tokens,
      customPalette: theme.customPalette,
      masterGuide: theme.masterGuide,
      googleFonts: theme.googleFonts,
      cursor: { mode: "none", lerp: 0.18 },
      customCSS: "",
      customJS: "",
      html: `<header class="bs-section bs-nav" data-sec-id="sec_nav" data-sec-type="navbar" data-sec-label="Navigation bar" data-col-span="12"><div class="bs-inner bs-nav-row"><a href="#top" class="bs-brand" contenteditable="true">Studio Kova</a><div class="bs-nav-links"><a href="#work" contenteditable="true">Work</a><a href="#studio" contenteditable="true">Studio</a><a href="#contact" class="bs-btn bs-btn-primary" contenteditable="true">Start project</a></div></div></header>\n<section class="bs-section" data-sec-id="sec_hero" data-sec-type="hero" data-sec-label="Hero stage" data-col-span="12"><div class="bs-inner w-900"><h1 contenteditable="true">Quiet architecture for enduring spaces</h1><p contenteditable="true">Spatial design and tactile objects crafted in Tokyo.</p><div class="bs-actions"><a href="#work" class="bs-btn bs-btn-primary" contenteditable="true">Selected works</a></div></div></section>\n<section class="bs-section is-surface" data-sec-id="sec_left" data-sec-type="container" data-sec-label="Studio note" data-col-span="6"><div class="bs-inner"><h2 contenteditable="true">Material honesty</h2><p contenteditable="true">Half-row section (6/12 cols) placed side-by-side with the adjacent media section.</p></div></section>\n<section class="bs-section" data-sec-id="sec_right" data-sec-type="figure" data-sec-label="Featured media" data-col-span="6"><div class="bs-inner"><div class="bs-media-box"><svg viewBox="0 0 800 450" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Studio facade photo placeholder"><rect width="800" height="450" fill="currentColor" fill-opacity="0.05"/></svg></div></div></section>`
    }, null, 2);

    const layoutGoals = [
      aiOpts.multiColRows ? "- Use the 12-column page grid (`data-col-span=\"6\"` for 2 sections in one row, or `data-col-span=\"4\"` for 3 sections in one row) where side-by-side composition strengthens the layout." : "- Keep sections full-width (`data-col-span=\"12\"`) for a single-column vertical flow.",
      aiOpts.bentoAndCols ? "- Use `.bs-bento-grid` (12-column bento cells with `.bs-bento-span-4/5/6/7/8/12`) and `.bs-cols-adjustable` (`data-adjustable-cols=\"true\"`) for modular showcases." : "",
      aiOpts.mediaPlaceholders ? "- Include `.bs-media-box` and `.bs-image-cards` media slots (with clean inline SVG placeholders or crisp data-URI visuals) so the user can click or drag-and-drop their own photos directly onto the page inside beStudio Pro." : "",
      aiOpts.interactiveBlocks ? "- Include interactive native components where appropriate: FAQ (`data-interactive=\"faq\"` with `<details class=\"bs-faq-item\">`), Monthly/Yearly Pricing (`data-interactive=\"pricing\"`), Tabs (`data-interactive=\"tabs\"`), or Before/After (`data-interactive=\"compare\"`)." : ""
    ].filter(Boolean).join("\n");

    return `# beStudio Pro: AI Website JSON Generation Brief

You are generating a production-ready **beStudio Pro project file (\`.json\`)** based on the user's short brief below.
The user will import your JSON directly into **beStudio Pro** via **Home -> Open file (.json)** or **Home -> Template markdown -> Load AI JSON**.

## 1. User Project Brief

${(userBrief || "Describe your website goals, brand name, audience, and key sections here.").trim()}

## 2. Output Contract (IMPORTANT)

1. Output **ONE single valid JSON object** (saved as \`project.json\` or inside a single \`\`\`json code block).
2. Do **NOT** use Tailwind CSS classes, Bootstrap, React/JSX, or external JS libraries. Use **only** beStudio Pro's built-in vanilla CSS classes and semantic HTML inside the \`"html"\` string.
3. Every editable text node (\`h1\`, \`h2\`, \`h3\`, \`p\`, \`a\`, \`figcaption\`, \`li\`, \`summary\`, \`span\` labels) MUST include \`contenteditable="true"\` so the user can edit directly on the canvas with zero code.
4. Escape all double quotes inside \`"html"\`, \`"customCSS"\`, and \`"customJS"\` properly so \`JSON.parse()\` succeeds cleanly.

## 3. Target Studio Style & Master Theme

Active style profile: **${theme.label}**

- **Canvas mode**: \`"${theme.canvasTheme}"\`
- **Preset look ID**: \`"${theme.look}"\`
- **Typography (Master Guide)**:
  - \`displayFont\`: \`"${theme.masterGuide.displayFont}"\`
  - \`bodyFont\`: \`"${theme.masterGuide.bodyFont}"\`
  - \`monoFont\`: \`"${theme.masterGuide.monoFont}"\`
  - \`baseSize\`: \`${theme.masterGuide.baseSize}\` px, \`lineHeight\`: \`${theme.masterGuide.lineHeight}\`, \`sectionPadY\`: \`${theme.masterGuide.sectionPadY}\` px, \`containerWidth\`: \`${theme.masterGuide.containerWidth}\` px
- **Google Fonts to load**: \`${JSON.stringify(theme.googleFonts)}\` (you may add any valid Google Font family name to \`googleFonts\` and reference it in \`masterGuide\`).
- **Master Color Tokens (\`tokens\`)**:
\`\`\`json
${JSON.stringify(theme.tokens, null, 2)}
\`\`\`
${customSwatches}
### Visual Aesthetic Rules (beStudio Pro Studio Style)
- Calm monochrome / architectural restraint inspired by modern developer & design studios (clean 1px hairlines \`var(--c-border)\`, generous whitespace, crisp typographic hierarchy).
- Avoid harsh AI-slop styling: no neon purple gradients, no excessive drop shadows, no all-caps micro-label clutter, and keep text contrast >= 4.5:1 (WCAG AA).
- Maintain valid heading order (\`h1\` -> \`h2\` -> \`h3\`) and meaningful \`alt\` text on every image.

### Available Built-In Studio Preset Looks (\`look\`)
${looksList}

## 4. Layout System, Tools & CSS Classes to Use

### Requested Composition Preferences
${layoutGoals}

### 12-Column Responsive Sandbox Page Grid
The canvas root (\`.site-root\`) is a 12-column CSS Grid. Every top-level section in \`"html"\` MUST follow this wrapper signature:
\`\`\`html
<section class="bs-section [is-surface | is-surface-alt | is-inverted]" data-sec-id="sec_unique" data-sec-type="hero" data-sec-label="Readable Name" data-col-span="12">
  <div class="bs-inner [w-680 | w-900 | w-1280 | w-full]">
    ...
  </div>
</section>
\`\`\`
- \`data-col-span\`: \`"12"\` (full row), \`"9"\` (75%), \`"8"\` (66%), \`"6"\` (half row, 2 sections side-by-side), \`"4"\` (one-third, 3 sections side-by-side), \`"3"\` (quarter).
- Header navbar uses \`<header class="bs-section bs-nav" data-sec-id="sec_nav" data-sec-type="navbar" data-sec-label="Navigation bar" data-col-span="12">\`.
- Footer uses \`<footer class="bs-section bs-footer" data-sec-id="sec_footer" data-sec-type="footer" data-sec-label="Footer" data-col-span="12">\`.

### Core Component Classes & Patterns
- **Navigation**: \`.bs-nav-row\`, \`.bs-brand\`, \`.bs-nav-links\`
- **Buttons & Pills**: \`.bs-actions\`, \`.bs-btn\`, \`.bs-btn.bs-btn-primary\`, \`.bs-btn.bs-btn-inverted\`, \`.bs-pill\` + \`.bs-pill-dot\`, optional \`data-magnetic="0.2"\`
- **Cards & Grids**: \`.bs-card\`, \`.bs-frame\`, \`.bs-grid-2\`, \`.bs-grid-3\`, \`.bs-split\` (\`.bs-split-60-40\`, \`.bs-split-40-60\`)
- **Adjustable Columns**: \`<div class="bs-cols-adjustable" data-adjustable-cols="true" data-col-count="3" style="--cols-template: repeat(3, minmax(0, 1fr));">\` with \`.bs-card\` children
- **Bento Grid**: \`<div class="bs-bento-grid">\` with children using \`.bs-card.bs-bento-span-8\`, \`.bs-bento-span-4\`, \`.bs-bento-span-5\`, \`.bs-bento-span-7\`, \`.bs-bento-span-6\`, \`.bs-bento-span-12\`
- **Multiple Image Cards**: \`<div class="bs-image-cards">\` containing \`<article class="bs-img-card"><div class="bs-img-card-media"><img ...></div><div class="bs-img-card-body">...</div></article>\`
- **Direct-Upload Media Placeholders**: Wrap images or placeholder SVGs in \`<div class="bs-media-box">\` (16:9) or \`<div class="bs-img-card-media">\` (4:3) so the user can click or drag-and-drop photos directly onto them in beStudio Pro! For video, use \`<video controls muted playsinline style="width:100%;border-radius:10px;background:var(--c-surface-alt);aspect-ratio:16/9;"><source src="" type="video/mp4"></video>\`.
- **Editorial & Data**: \`.bs-essay\` (65ch reading column), \`.bs-quote-block\` + \`.bs-quote-text\`, \`.bs-metric-val\`, \`.bs-index-num\`, \`.bs-timeline\` + \`.bs-timeline-row\` + \`.bs-timeline-date\`, \`.bs-check-list\`
- **Interactive Modules** (auto-wired by beStudio Pro runtime):
  - FAQ: \`<div class="bs-faq-list" data-interactive="faq"><details class="bs-faq-item" open><summary contenteditable="true">Question?</summary><div class="bs-faq-body" contenteditable="true">Answer.</div></details></div>\`
  - Pricing toggle: container \`data-interactive="pricing"\`, buttons \`data-billing="monthly"|"yearly"\`, price spans \`data-price-monthly="$19" data-price-yearly="$15"\`
  - Tabs: container \`data-interactive="tabs"\`, buttons \`data-tab-target="t1"\`, panels \`data-tab-panel="t1"\`
  - Form: \`<form data-interactive="form">...<div class="bs-form-status" hidden>Received.</div></form>\`
- **Multi-Page Support**: You may include \`"pages": [{ "id": "page_home", "name": "Home", "slug": "index", "html": "..." }, { "id": "page_about", "name": "About", "slug": "about", "html": "..." }]\` and \`"activePageId": "page_home"\`. Link between pages with \`<a href="about.html" data-page-link="about">About</a>\`.
- **EvilCharts Data Visualizations**: Embed \`<div class="ec-card" data-evil-chart="area|bar|line|composed|pie|radar|radial|sankey|heatmap" data-chart-config='{"variant":"hatched","accent1":"#34d399","data":[{"label":"Jan","v1":180,"v2":95}]}'><div class="ec-stage"></div></div>\`.
- **beUI Animated Components**: Use native beUI blocks: \`data-beui="tabs"\`, \`data-beui="cmd"\`, \`data-beui="island"\`, \`data-beui="tilt"\`, \`data-beui="flip"\`, \`data-beui="deck"\`, \`data-beui="buttons"\`, \`data-beui="overlays"\`, \`data-beui="chat"\`, \`data-beui="upload"\`, \`data-beui="auth"\`, \`data-beui="micro"\`, \`data-beui="actionbar"\`, \`data-beui="wallet"\`, and \`data-beui="mines"\`.

### Full Studio Component Library Reference
${toolsCatalog}

## 5. Exact Valid JSON Schema Example

\`\`\`json
${sampleJson}
\`\`\`

Now generate the complete, valid beStudio Pro \`.json\` project fulfilling Section 1 ("User Project Brief") above.
`;
  }

  BS.importProjectJSON = async function (rawText, fallbackTitle = "AI Generated Site") {
    let cleaned = String(rawText || "").trim();
    // Automatically strip ```json ... ``` markdown fences if pasted directly from an AI chat!
    const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch) cleaned = fenceMatch[1].trim();
    if (!cleaned) throw new Error("Empty JSON input");

    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== "object") throw new Error("JSON must be an object");
    if (typeof parsed.html !== "string" && !parsed.title) {
      throw new Error("Missing project html or title field");
    }

    const projData = {
      ...parsed,
      id: BS.uid("proj"),
      title: parsed.title || fallbackTitle,
      html: typeof parsed.html === "string" ? parsed.html : "",
      versions: Array.isArray(parsed.versions) ? parsed.versions : [],
      updatedAt: Date.now()
    };

    const activated = await BS.activateProject(projData, { saveToVfs: true, reason: "import-json" });
    return activated;
  };

  BS.home = {
    open(tab = "recent") {
      activeHomeTab = tab;
      const el = document.getElementById("home-screen");
      if (!el) return;
      el.hidden = false;
      if (!mdCustomEdited) mdDraft = buildAIMarkdownSpec();
      this.render();
    },

    close() {
      const el = document.getElementById("home-screen");
      if (el) el.hidden = true;
    },

    render() {
      const el = document.getElementById("home-screen");
      if (!el) return;

      const projects = BS.state.projectsIndex || [];
      el.innerHTML = `
        <header class="home-topbar">
          <div class="home-brand">
            <svg class="icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="5" height="5" rx="1.4" stroke="currentColor" stroke-width="1.3"/>
              <rect x="9" y="2" width="5" height="5" rx="1.4" stroke="currentColor" stroke-width="1.3"/>
              <rect x="2" y="9" width="5" height="5" rx="1.4" stroke="currentColor" stroke-width="1.3"/>
              <rect x="9" y="9" width="5" height="5" rx="1.4" stroke="currentColor" stroke-width="1.3"/>
            </svg>
            <span>beStudio Pro</span>
            <span class="layer-tag">Workspace home</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="pill-btn" id="home-export-json">Backup project (.json)</button>
            <button type="button" class="pill-btn pill-btn-primary" id="home-return-editor">Back to editor</button>
          </div>
        </header>

        <div class="home-body">
          <div class="home-inner">
            <!-- Quick Project Actions -->
            <div class="home-actions-row">
              <button type="button" class="home-action-card" id="home-act-new">
                <span class="home-action-icon">
                  <svg class="icon" viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>
                </span>
                <span>
                  <div class="home-action-title">New project</div>
                  <div class="home-action-sub">Start a fresh blank canvas</div>
                </span>
              </button>

              <button type="button" class="home-action-card" id="home-act-open">
                <span class="home-action-icon">
                  <svg class="icon" viewBox="0 0 16 16" fill="none"><path d="M2.5 4.5A1.5 1.5 0 0 1 4 3h2.6l1.4 1.5H12A1.5 1.5 0 0 1 13.5 6v6A1.5 1.5 0 0 1 12 13.5H4A1.5 1.5 0 0 1 2.5 12V4.5z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>
                </span>
                <span>
                  <div class="home-action-title">Open file</div>
                  <div class="home-action-sub">Load .json, .html, or .md</div>
                </span>
              </button>

              <button type="button" class="home-action-card" id="home-act-import">
                <span class="home-action-icon">
                  <svg class="icon" viewBox="0 0 16 16" fill="none"><path d="M8 10.5V3M5 6l3-3 3 3M3 12.5h10" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
                <span>
                  <div class="home-action-title">Import AI JSON</div>
                  <div class="home-action-sub">Paste or open AI JSON</div>
                </span>
              </button>

              <button type="button" class="home-action-card" id="home-act-export">
                <span class="home-action-icon">
                  <svg class="icon" viewBox="0 0 16 16" fill="none"><path d="M8 2.5v7.5M5 7l3 3 3-3M3 12.5h10" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
                <span>
                  <div class="home-action-title">Export active site</div>
                  <div class="home-action-sub">Download ZIP bundle</div>
                </span>
              </button>
            </div>

            <!-- Section Tabs -->
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
              <div class="segmented" role="tablist">
                <button type="button" class="segmented-btn ${activeHomeTab === "recent" ? "is-active" : ""}" data-home-tab="recent">Recent projects (${projects.length})</button>
                <button type="button" class="segmented-btn ${activeHomeTab === "templates" ? "is-active" : ""}" data-home-tab="templates">Website templates (${BS.TEMPLATES.length})</button>
                <button type="button" class="segmented-btn ${activeHomeTab === "markdown" ? "is-active" : ""}" data-home-tab="markdown">Template markdown (AI)</button>
              </div>
            </div>

            <div id="home-tab-content"></div>
          </div>
        </div>
      `;

      el.querySelector("#home-return-editor").addEventListener("click", () => this.close());
      el.querySelector("#home-export-json").addEventListener("click", () => BS.exporter.downloadProjectJSON());
      el.querySelector("#home-act-new").addEventListener("click", async () => {
        await BS.app.loadTemplate("blank-canvas", true);
        this.close();
      });
      el.querySelector("#home-act-open").addEventListener("click", () => document.getElementById("project-import-input")?.click());
      el.querySelector("#home-act-import").addEventListener("click", () => {
        activeHomeTab = "markdown";
        activeMdPane = "load-json";
        this.render();
      });
      el.querySelector("#home-act-export").addEventListener("click", () => BS.exporter.downloadZIP());

      el.querySelectorAll("[data-home-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeHomeTab = btn.dataset.homeTab;
          if (activeHomeTab === "markdown" && !mdCustomEdited) mdDraft = buildAIMarkdownSpec();
          this.render();
        });
      });

      const content = el.querySelector("#home-tab-content");
      if (activeHomeTab === "recent") renderRecentLibrary(content, projects);
      else if (activeHomeTab === "templates") renderTemplatesLibrary(content);
      else renderAIMarkdownStudio(content);
    },

    async importFile(file) {
      const ext = file.name.split(".").pop().toLowerCase();
      const text = await file.text();

      if (ext === "json") {
        try {
          const proj = await BS.importProjectJSON(text, file.name.replace(/\.json$/i, ""));
          this.close();
          BS.toast(`Opened project "${proj.title}"`);
        } catch (err) {
          BS.toast(`Invalid JSON project: ${err.message}`);
        }
        return;
      }

      if (ext === "md") {
        await createProjectFromMarkdown(file.name.replace(/\.md$/i, ""), text);
        this.close();
        return;
      }

      if (ext === "html" || ext === "htm") {
        const bodyMatch = text.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
        const bodyHtml = bodyMatch ? bodyMatch[1].trim() : text.trim();
        const proj = await BS.activateProject({
          ...BS.state.project,
          id: BS.uid("proj"),
          title: file.name.replace(/\.html?$/i, ""),
          html: bodyHtml,
          versions: [],
          updatedAt: Date.now()
        }, { saveToVfs: true, reason: "import-html" });
        this.close();
        BS.toast(`Imported HTML into "${proj.title}"`);
      }
    }
  };

  function renderRecentLibrary(container, projects) {
    if (projects.length === 0) {
      container.innerHTML = `<div class="empty-state-box"><p class="panel-muted">No saved projects yet. Start a new project or pick a template.</p></div>`;
      return;
    }

    container.innerHTML = `<div class="home-projects-grid" id="home-proj-grid"></div>`;
    const grid = container.querySelector("#home-proj-grid");

    projects.forEach((proj) => {
      const isCur = proj.id === BS.state.project.id;
      const card = document.createElement("div");
      card.className = "home-proj-card";
      const bg = proj.tokens?.["--c-bg"] || "#111113";
      const fg = proj.tokens?.["--c-text"] || "#dedee2";
      const prim = proj.tokens?.["--c-primary"] || "#dedee2";

      card.innerHTML = `
        <div class="template-preview" style="border-radius:10px;background:${bg};color:${fg};height:92px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:12px;font-weight:500;">${BS.esc(proj.title || "Untitled")}</span>
            <span style="font-size:10px;opacity:0.7;">${proj.canvasTheme || "dark"}</span>
          </div>
          <div style="display:flex;gap:5px;align-items:center;">
            <span class="look-swatch" style="background:${bg};"></span>
            <span class="look-swatch" style="background:${proj.tokens?.["--c-surface"] || "#18181b"};"></span>
            <span class="look-swatch" style="background:${prim};"></span>
            <span style="font-size:10.5px;opacity:0.65;margin-left:auto;">${new Date(proj.updatedAt || Date.now()).toLocaleDateString()}</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <span style="font-size:12.5px;font-weight:500;color:var(--text);">${BS.esc(proj.title || "Untitled")}${isCur ? " (active)" : ""}</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" data-hp="open">Open</button>
          <button type="button" class="pill-btn pill-btn-sm" data-hp="dup">Duplicate</button>
          ${!isCur ? `<button type="button" class="pill-btn pill-btn-danger pill-btn-sm" data-hp="del">Delete</button>` : ""}
        </div>
      `;

      card.querySelector('[data-hp="open"]').addEventListener("click", async () => {
        await BS.activateProject(proj, { saveToVfs: false, reason: "open-recent" });
        BS.home.close();
        BS.toast(`Opened "${proj.title}"`);
      });

      card.querySelector('[data-hp="dup"]').addEventListener("click", async () => {
        const copy = BS.normalizeProject({ ...proj, id: BS.uid("proj"), title: `${proj.title || "Project"} copy`, updatedAt: Date.now() });
        await BS.vfs.put("projects", copy);
        const all = await BS.vfs.getAll("projects");
        BS.state.projectsIndex = all.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        BS.home.render();
        BS.toast(`Duplicated "${proj.title}"`);
      });

      card.querySelector('[data-hp="del"]')?.addEventListener("click", async () => {
        await BS.vfs.del("projects", proj.id);
        BS.state.projectsIndex = BS.state.projectsIndex.filter((p) => p.id !== proj.id);
        BS.home.render();
        BS.toast("Deleted project");
      });

      grid.appendChild(card);
    });
  }

  function renderTemplatesLibrary(container) {
    container.innerHTML = `<div class="templates-grid" id="home-tpl-grid"></div>`;
    const grid = container.querySelector("#home-tpl-grid");
    BS.TEMPLATES.forEach((tpl) => {
      const card = document.createElement("div");
      card.className = "template-card";
      card.innerHTML = `
        <div class="template-preview ${tpl.theme === "light" ? "is-light" : "is-dark"}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:11.5px;font-weight:500;">${BS.esc(tpl.name)}</span>
            <span style="font-size:10px;opacity:0.65;">${tpl.theme}</span>
          </div>
          <div class="template-mini-lines">
            <div class="template-mini-bar" style="width:72%;"></div>
            <div class="template-mini-bar" style="width:48%;"></div>
            <div class="template-mini-bar" style="width:86%;"></div>
          </div>
        </div>
        <div class="template-body">
          <h3 class="template-name">${BS.esc(tpl.name)}</h3>
          <p class="template-desc">${BS.esc(tpl.desc)}</p>
          <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" data-htpl="${tpl.id}">Create from template</button>
        </div>
      `;
      card.querySelector("[data-htpl]").addEventListener("click", async () => {
        await BS.app.loadTemplate(tpl.id, true);
        BS.home.close();
      });
      grid.appendChild(card);
    });
  }

  function renderAIMarkdownStudio(container) {
    if (!mdDraft) mdDraft = buildAIMarkdownSpec();

    container.innerHTML = `
      <div class="ai-md-studio-grid">
        <!-- Left: User Brief & Studio Style Instructions -->
        <div class="master-card" style="display:flex;flex-direction:column;gap:12px;">
          <div>
            <div class="panel-heading"><span>1. Your short project brief</span></div>
            <p class="panel-muted" style="margin-bottom:8px;">Write a short brief below. The editor generates an AI-ready Markdown blueprint describing your studio style, color tokens, 12-column grid, components, and exact JSON schema so any AI can output a ready-to-open <code>.json</code> site.</p>
            <div class="gfont-chips" style="margin-bottom:8px;">
              ${BRIEF_STARTERS.map((s) => `<button type="button" class="gfont-chip" data-brief-starter="${s.id}">${BS.esc(s.label)}</button>`).join("")}
            </div>
            <textarea id="ai-brief-input" class="field-textarea" style="min-height:112px;" placeholder="Describe the website you want the AI to build...">${BS.esc(userBrief)}</textarea>
          </div>

          <div class="field-row" style="margin-bottom:0;">
            <label class="field-label" for="ai-style-select">2. Target Studio style &amp; Master Theme</label>
            <select id="ai-style-select" class="field-select">
              <option value="current" ${styleTarget === "current" ? "selected" : ""}>Match my current Studio Master Theme (${BS.esc(BS.state.project.look || "active")})</option>
              ${(BS.LOOKS || []).map((l) => `<option value="${l.id}" ${styleTarget === l.id ? "selected" : ""}>Preset: ${BS.esc(l.name)} (${l.theme})</option>`).join("")}
            </select>
          </div>

          <div class="field-row" style="margin-bottom:0;">
            <span class="field-label">3. Studio components &amp; tools to instruct AI</span>
            <div style="display:flex;flex-direction:column;gap:7px;margin-top:6px;">
              <label class="checkbox-row"><input type="checkbox" id="ai-opt-rows" ${aiOpts.multiColRows ? "checked" : ""}><span>12-column multi-section rows (2 or 3 sections per row)</span></label>
              <label class="checkbox-row"><input type="checkbox" id="ai-opt-bento" ${aiOpts.bentoAndCols ? "checked" : ""}><span>Bento grid &amp; Adjustable columns</span></label>
              <label class="checkbox-row"><input type="checkbox" id="ai-opt-media" ${aiOpts.mediaPlaceholders ? "checked" : ""}><span>Image cards &amp; direct-upload media placeholders</span></label>
              <label class="checkbox-row"><input type="checkbox" id="ai-opt-inter" ${aiOpts.interactiveBlocks ? "checked" : ""}><span>Interactive FAQ, Pricing toggle, Tabs &amp; Compare</span></label>
            </div>
          </div>

          <div style="padding-top:10px;border-top:1px solid var(--border);display:flex;flex-wrap:wrap;gap:6px;">
            <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="ai-md-copy">Copy AI brief (.md)</button>
            <button type="button" class="pill-btn pill-btn-sm" id="ai-md-download">Download .md</button>
            <button type="button" class="pill-btn pill-btn-subtle pill-btn-sm" id="ai-md-regen">Sync with studio theme</button>
          </div>
        </div>

        <!-- Right: Generated Markdown Spec OR Load AI JSON -->
        <div class="master-card" style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <div class="segmented" role="tablist">
              <button type="button" class="segmented-btn ${activeMdPane === "spec" ? "is-active" : ""}" data-md-pane="spec">Generated AI spec (.md)</button>
              <button type="button" class="segmented-btn ${activeMdPane === "load-json" ? "is-active" : ""}" data-md-pane="load-json">Load AI JSON</button>
            </div>
            ${activeMdPane === "spec" ? `
              <span class="layer-tag mono-nums" id="ai-md-charcount">${mdDraft.length} chars</span>
            ` : `
              <div style="display:flex;gap:6px;">
                <button type="button" class="pill-btn pill-btn-sm" id="ai-json-open-file">Open .json file</button>
                <button type="button" class="pill-btn pill-btn-primary pill-btn-sm" id="ai-json-load-btn">Load AI JSON into Editor</button>
              </div>
            `}
          </div>

          ${activeMdPane === "spec" ? `
            <textarea id="md-editor-area" class="field-textarea mono-nums" style="min-height:370px;font-family:var(--font-mono);font-size:11.5px;line-height:1.55;" spellcheck="false" aria-label="AI Markdown specification">${BS.esc(mdDraft)}</textarea>
          ` : `
            <p class="panel-muted" style="margin:0;">Paste the JSON generated by your AI below (markdown \`\`\`json fences are stripped automatically), or click <strong>Open .json file</strong>.</p>
            <textarea id="ai-json-paste" class="field-textarea mono-nums" style="min-height:330px;font-family:var(--font-mono);font-size:11.5px;line-height:1.5;" spellcheck="false" placeholder='{ "title": "My Studio", "canvasTheme": "dark", "tokens": { ... }, "html": "<section class=\\"bs-section\\" ...>" }' aria-label="Paste AI generated JSON">${BS.esc(jsonPasteDraft)}</textarea>
          `}
        </div>
      </div>
    `;

    const refreshSpec = () => {
      mdCustomEdited = false;
      mdDraft = buildAIMarkdownSpec();
      const area = container.querySelector("#md-editor-area");
      const cnt = container.querySelector("#ai-md-charcount");
      if (area) area.value = mdDraft;
      if (cnt) cnt.textContent = `${mdDraft.length} chars`;
    };

    container.querySelectorAll("[data-brief-starter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = BRIEF_STARTERS.find((s) => s.id === btn.dataset.briefStarter);
        if (!found) return;
        userBrief = found.brief;
        const inp = container.querySelector("#ai-brief-input");
        if (inp) inp.value = userBrief;
        refreshSpec();
      });
    });

    container.querySelector("#ai-brief-input")?.addEventListener("input", (e) => {
      userBrief = e.target.value;
      refreshSpec();
    });

    container.querySelector("#ai-style-select")?.addEventListener("change", (e) => {
      styleTarget = e.target.value;
      refreshSpec();
    });

    [
      ["#ai-opt-rows", "multiColRows"],
      ["#ai-opt-bento", "bentoAndCols"],
      ["#ai-opt-media", "mediaPlaceholders"],
      ["#ai-opt-inter", "interactiveBlocks"]
    ].forEach(([sel, key]) => {
      container.querySelector(sel)?.addEventListener("change", (e) => {
        aiOpts[key] = e.target.checked;
        refreshSpec();
      });
    });

    container.querySelectorAll("[data-md-pane]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeMdPane = btn.dataset.mdPane;
        renderAIMarkdownStudio(container);
      });
    });

    container.querySelector("#md-editor-area")?.addEventListener("input", (e) => {
      mdDraft = e.target.value;
      mdCustomEdited = true;
      const cnt = container.querySelector("#ai-md-charcount");
      if (cnt) cnt.textContent = `${mdDraft.length} chars`;
    });

    container.querySelector("#ai-md-regen")?.addEventListener("click", () => {
      refreshSpec();
      BS.toast("Synced Markdown spec with active Studio theme");
    });

    container.querySelector("#ai-md-copy")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(mdDraft);
        BS.toast("Copied AI brief & JSON spec (.md)");
      } catch (_) {
        const ta = container.querySelector("#md-editor-area");
        if (ta) { ta.select(); document.execCommand("copy"); BS.toast("Copied AI brief (.md)"); }
      }
    });

    container.querySelector("#ai-md-download")?.addEventListener("click", () => {
      const slug = (BS.state.project.title || "bestudio").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const blob = new Blob([mdDraft], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slug}-ai-brief.md`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      BS.toast("Downloaded AI brief spec (.md)");
    });

    container.querySelector("#ai-json-paste")?.addEventListener("input", (e) => {
      jsonPasteDraft = e.target.value;
    });

    container.querySelector("#ai-json-open-file")?.addEventListener("click", () => {
      document.getElementById("project-import-input")?.click();
    });

    container.querySelector("#ai-json-load-btn")?.addEventListener("click", async () => {
      const raw = container.querySelector("#ai-json-paste")?.value || "";
      try {
        const proj = await BS.importProjectJSON(raw, "AI Generated Site");
        jsonPasteDraft = "";
        BS.home.close();
        BS.toast(`Loaded AI project "${proj.title}"`);
      } catch (err) {
        BS.toast(`Could not load AI JSON: ${err.message}`);
      }
    });
  }

  async function createProjectFromMarkdown(title, mdText) {
    const lines = mdText.replace(/\r\n/g, "\n").split("\n");
    const sections = [];
    let current = [];
    let inList = false;

    const flush = (label, isHero = false) => {
      if (inList) { current.push("</ul>"); inList = false; }
      if (current.length === 0) return;
      sections.push(`<section class="bs-section" data-sec-id="${BS.uid("sec")}" data-sec-type="${isHero ? "hero" : "essay"}" data-sec-label="${BS.esc(label)}" data-col-span="12"><div class="bs-inner ${isHero ? "w-900" : "bs-essay"}">${current.join("\n")}</div></section>`);
      current = [];
    };

    let currentLabel = "Hero";
    let firstSection = true;

    for (const raw of lines) {
      const line = raw.trim();
      if (!line) { if (inList) { current.push("</ul>"); inList = false; } continue; }
      if (line.startsWith("# ")) {
        flush(currentLabel, firstSection);
        firstSection = true;
        currentLabel = line.slice(2);
        current.push(`<h1 contenteditable="true">${BS.esc(line.slice(2))}</h1>`);
      } else if (line.startsWith("## ")) {
        flush(currentLabel, firstSection);
        firstSection = false;
        currentLabel = line.slice(3);
        current.push(`<h2 contenteditable="true">${BS.esc(line.slice(3))}</h2>`);
      } else if (line.startsWith("### ")) {
        current.push(`<h3 contenteditable="true">${BS.esc(line.slice(4))}</h3>`);
      } else if (line.startsWith("> ")) {
        current.push(`<blockquote class="bs-quote-block" style="margin:18px 0;"><p class="bs-quote-text" contenteditable="true">${BS.esc(line.slice(2))}</p></blockquote>`);
      } else if (line.startsWith("- ") || line.startsWith("* ")) {
        if (!inList) { current.push(`<ul class="bs-check-list">`); inList = true; }
        current.push(`<li contenteditable="true">${BS.esc(line.slice(2))}</li>`);
      } else {
        if (inList) { current.push("</ul>"); inList = false; }
        current.push(`<p contenteditable="true">${BS.esc(line).replace(/`([^`]+)`/g, "<code>$1</code>")}</p>`);
      }
    }
    flush(currentLabel, firstSection);

    const navHtml = `<header class="bs-section bs-nav" data-sec-id="${BS.uid("sec")}" data-sec-type="navbar" data-sec-label="Navigation bar" data-col-span="12"><div class="bs-inner bs-nav-row"><a href="#top" class="bs-brand" contenteditable="true">${BS.esc(title)}</a><div class="bs-nav-links"><a href="#top" contenteditable="true">Overview</a><a href="#top" class="bs-btn bs-btn-primary" contenteditable="true">Get started</a></div></div></header>`;

    await BS.activateProject({
      ...BS.state.project,
      id: BS.uid("proj"),
      title,
      html: [navHtml, ...sections].join("\n"),
      versions: [],
      updatedAt: Date.now()
    }, { saveToVfs: true, reason: "markdown-project" });
    BS.toast(`Created "${title}" from Markdown`);
  }
})();

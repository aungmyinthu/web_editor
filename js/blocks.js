/* ==========================================================================
   beStudio Pro: Categorized Authoring Tools Library (6 Categories, 27 Blocks)
   With 16px vector icons and synonym keywords for fast component discovery.
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});

  function secWrap(label, type, inner, extraClass = "", tag = "section") {
    const id = BS.uid("sec");
    const cls = extraClass ? `bs-section ${extraClass}` : "bs-section";
    return `<${tag} class="${cls}" data-sec-id="${id}" data-sec-type="${type}" data-sec-label="${BS.esc(label)}">${inner}</${tag}>`;
  }

  function placeholderSvg(title = "Editorial frame", accent = "#71717a") {
    return `<svg viewBox="0 0 800 450" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${BS.esc(title)}">
      <rect width="800" height="450" fill="currentColor" fill-opacity="0.04"/>
      <path d="M0 320L210 190L390 295L580 140L800 265V450H0V320Z" fill="currentColor" fill-opacity="0.08"/>
      <circle cx="620" cy="115" r="34" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/>
      <rect x="44" y="44" width="160" height="10" rx="5" fill="currentColor" fill-opacity="0.18"/>
      <rect x="44" y="66" width="108" height="8" rx="4" fill="currentColor" fill-opacity="0.1"/>
    </svg>`;
  }

  BS.placeholderSvg = placeholderSvg;

  BS.BLOCK_ICONS = {
    navbar: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="3.5" rx="1" stroke="currentColor" stroke-width="1.25"/><path d="M2 10.5h12M2 13h7" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
    container: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2.25" y="3" width="11.5" height="10" rx="1.5" stroke="currentColor" stroke-width="1.25"/></svg>',
    split: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="5.2" height="10" rx="1.2" stroke="currentColor" stroke-width="1.25"/><rect x="8.8" y="3" width="5.2" height="10" rx="1.2" stroke="currentColor" stroke-width="1.25"/></svg>',
    "adjustable-cols": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="1.75" y="3" width="3.5" height="10" rx="1" stroke="currentColor" stroke-width="1.2"/><rect x="6.25" y="3" width="3.5" height="10" rx="1" stroke="currentColor" stroke-width="1.2"/><rect x="10.75" y="3" width="3.5" height="10" rx="1" stroke="currentColor" stroke-width="1.2"/></svg>',
    "bento-grid": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="2.5" width="7" height="6" rx="1.2" stroke="currentColor" stroke-width="1.2"/><rect x="10.5" y="2.5" width="3.5" height="6" rx="1.2" stroke="currentColor" stroke-width="1.2"/><rect x="2" y="10" width="4.5" height="3.5" rx="1.2" stroke="currentColor" stroke-width="1.2"/><rect x="8" y="10" width="6" height="3.5" rx="1.2" stroke="currentColor" stroke-width="1.2"/></svg>',
    "image-cards": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="1.75" y="3" width="5.5" height="10" rx="1.2" stroke="currentColor" stroke-width="1.2"/><rect x="8.75" y="3" width="5.5" height="10" rx="1.2" stroke="currentColor" stroke-width="1.2"/><path d="M1.75 8.5h5.5M8.75 8.5h5.5" stroke="currentColor" stroke-width="1.1"/></svg>',
    divider: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M2 8h12M6 4.5L8 2.5l2 2M6 11.5L8 13.5l2-2" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    footer: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="9.5" width="12" height="3.5" rx="1" stroke="currentColor" stroke-width="1.25"/><path d="M2 4h12M2 6.5h8" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
    hero: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="2.5" width="12" height="11" rx="1.5" stroke="currentColor" stroke-width="1.25"/><path d="M4.5 6.5h7M6 9.5h4" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
    essay: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M3 4h10M3 7h10M3 10h8M3 13h6" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
    quote: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M3.5 5v6M6.5 5.5h6.5M6.5 8.5h5M6.5 11h3.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    faq: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2.5" y="3" width="11" height="4" rx="1" stroke="currentColor" stroke-width="1.25"/><rect x="2.5" y="9" width="11" height="4" rx="1" stroke="currentColor" stroke-width="1.25"/></svg>',
    timeline: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><circle cx="4" cy="4" r="1.5" stroke="currentColor" stroke-width="1.25"/><circle cx="4" cy="12" r="1.5" stroke="currentColor" stroke-width="1.25"/><path d="M4 5.5v5M7.5 4h6M7.5 12h5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
    figure: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="2.5" width="12" height="9" rx="1.5" stroke="currentColor" stroke-width="1.25"/><path d="M2.5 10l3-3 2.5 2.5 2-2 3.5 3M5 13.5h6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    video: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="1.5" stroke="currentColor" stroke-width="1.25"/><path d="M6.75 6v4l3.5-2-3.5-2z" fill="currentColor"/></svg>',
    compare: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="1.5" stroke="currentColor" stroke-width="1.25"/><path d="M8 2v12" stroke="currentColor" stroke-width="1.3"/></svg>',
    gallery: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="1.75" y="4" width="5" height="8" rx="1" stroke="currentColor" stroke-width="1.25"/><rect x="8.25" y="4" width="6" height="8" rx="1" stroke="currentColor" stroke-width="1.25"/></svg>',
    "svg-block": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5" stroke="currentColor" stroke-width="1.25"/><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.1"/></svg>',
    pricing: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3.5" width="3.5" height="9" rx="1" stroke="currentColor" stroke-width="1.2"/><rect x="6.25" y="2.5" width="3.5" height="11" rx="1" stroke="currentColor" stroke-width="1.25"/><rect x="10.5" y="3.5" width="3.5" height="9" rx="1" stroke="currentColor" stroke-width="1.2"/></svg>',
    comparison: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="1.2" stroke="currentColor" stroke-width="1.25"/><path d="M2 6.5h12M6.5 6.5v6.5M10.5 6.5v6.5" stroke="currentColor" stroke-width="1.15"/></svg>',
    cta: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="4" width="12" height="8" rx="4" stroke="currentColor" stroke-width="1.3"/><path d="M5.5 8h5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    form: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2.5" y="3" width="11" height="3.2" rx="1" stroke="currentColor" stroke-width="1.2"/><rect x="2.5" y="8" width="11" height="5" rx="1" stroke="currentColor" stroke-width="1.2"/></svg>',
    tabs: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M2 5.5h3.5V3.5H2v2zM6.5 5.5H10V3.5H6.5v2z" stroke="currentColor" stroke-width="1.2"/><rect x="2" y="5.5" width="12" height="7.5" rx="1.2" stroke="currentColor" stroke-width="1.25"/></svg>',
    metrics: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M3 12V8M7 12V5M11 12V9M14 12V3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    table: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="1.2" stroke="currentColor" stroke-width="1.25"/><path d="M2 6.3h12M2 9.6h12M6.5 3v10" stroke="currentColor" stroke-width="1.15"/></svg>',
    meter: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="6.5" width="12" height="3" rx="1.5" stroke="currentColor" stroke-width="1.25"/><rect x="2.5" y="7" width="7.5" height="2" rx="1" fill="currentColor"/></svg>',
    "code-block": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M5.5 4.5L2.5 8l3 3.5M10.5 4.5l3 3.5-3 3.5M9 3.5l-2 9" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "raw-html": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M5 4.5L2 8l3 3.5M11 4.5L14 8l-3 3.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "scoped-css": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M5.5 3C4 3 4 4.5 4 6c0 1.2-.8 2-1.5 2 .7 0 1.5.8 1.5 2 0 1.5 0 3 1.5 3M10.5 3C12 3 12 4.5 12 6c0 1.2.8 2 1.5 2-.7 0-1.5.8-1.5 2 0 1.5 0 3-1.5 3" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
    markdown: '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3.5" width="12" height="9" rx="1.5" stroke="currentColor" stroke-width="1.25"/><path d="M4.2 10V6l1.8 2 1.8-2v4M11 6v4m0 0l-1.5-1.5M11 10l1.5-1.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    // EvilCharts Icons
    "evil-area": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M2 12.5V9l3-3 3.5 2.5L13.5 4v8.5H2z" fill="currentColor" fill-opacity="0.16"/><path d="M2 9l3-3 3.5 2.5L13.5 4M2 12.5h12" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "evil-bar": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2.5" y="7.5" width="2.5" height="5.5" rx="0.8" stroke="currentColor" stroke-width="1.2"/><rect x="6.75" y="4.5" width="2.5" height="8.5" rx="0.8" stroke="currentColor" stroke-width="1.2"/><rect x="11" y="2.5" width="2.5" height="10.5" rx="0.8" stroke="currentColor" stroke-width="1.2"/></svg>',
    "evil-line": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M2 11.5l3.2-4 3.3 2 5.5-6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="5.2" cy="7.5" r="1.1" fill="currentColor"/><circle cx="8.5" cy="9.5" r="1.1" fill="currentColor"/><circle cx="14" cy="3.5" r="1.1" fill="currentColor"/></svg>',
    "evil-composed": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2.5" y="8" width="2.5" height="5" rx="0.6" stroke="currentColor" stroke-width="1.15"/><rect x="6.75" y="6" width="2.5" height="7" rx="0.6" stroke="currentColor" stroke-width="1.15"/><path d="M2.5 5.5l5.5-2 5.5 3.5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
    "evil-pie": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.25"/><path d="M8 2.5V8l4.5 2.6" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
    "evil-radar": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><polygon points="8,2 13.5,5.5 11.5,12.5 4.5,12.5 2.5,5.5" stroke="currentColor" stroke-width="1.2" fill="currentColor" fill-opacity="0.1"/></svg>',
    "evil-radial": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.3"/><path d="M8 2.5a5.5 5.5 0 1 1-4.8 8.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    "evil-sankey": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M2.5 4h2c3 0 4 8 7 8h2M2.5 12h2c3 0 4-8 7-8h2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    "evil-heatmap": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="3" height="3" rx="0.6" fill="currentColor" fill-opacity="0.35"/><rect x="6.5" y="3" width="3" height="3" rx="0.6" fill="currentColor" fill-opacity="0.75"/><rect x="11" y="3" width="3" height="3" rx="0.6" fill="currentColor"/><rect x="2" y="7.5" width="3" height="3" rx="0.6" fill="currentColor" fill-opacity="0.6"/><rect x="6.5" y="7.5" width="3" height="3" rx="0.6" fill="currentColor"/><rect x="11" y="7.5" width="3" height="3" rx="0.6" fill="currentColor" fill-opacity="0.25"/></svg>',
    // beUI Icons
    "beui-tabs": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="4" rx="2" stroke="currentColor" stroke-width="1.2"/><rect x="2.8" y="3.8" width="4.5" height="2.4" rx="1.2" fill="currentColor"/><rect x="2" y="8.5" width="12" height="4.5" rx="1.2" stroke="currentColor" stroke-width="1.15"/></svg>',
    "beui-cmd": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" stroke-width="1.25"/><path d="M4.5 6h7M4.5 9h5M4.5 11.2h3.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    "beui-island": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2.5" y="5" width="11" height="6" rx="3" stroke="currentColor" stroke-width="1.3"/><circle cx="5.5" cy="8" r="1.2" fill="currentColor"/><path d="M8 8h3.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    "beui-tilt": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M3 4.2l10-1.4v10.4L3 11.8V4.2z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>',
    "beui-stack": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="3" y="5.5" width="10" height="7.5" rx="1.4" stroke="currentColor" stroke-width="1.2"/><path d="M4.5 3.5h7M6 2h4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    "beui-buttons": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="4.5" width="12" height="7" rx="3.5" stroke="currentColor" stroke-width="1.3"/><circle cx="10.5" cy="8" r="1.6" fill="currentColor"/></svg>',
    "beui-modal": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" stroke-width="1.2"/><rect x="4.5" y="5" width="7" height="6" rx="1.2" stroke="currentColor" stroke-width="1.2"/></svg>',
    "beui-chat": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M3 4a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 13 4v5.5a1.5 1.5 0 0 1-1.5 1.5H6.5L3.5 13.5V11A1.5 1.5 0 0 1 3 9.5V4z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>',
    "beui-upload": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="2" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2.5 2"/><path d="M8 10.5V5.5M5.75 7.5L8 5.25 10.25 7.5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "beui-auth": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="3" y="7" width="10" height="6.5" rx="1.5" stroke="currentColor" stroke-width="1.25"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" stroke-width="1.25"/></svg>',
    "beui-micro": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><path d="M8 13s-4.75-3-4.75-6.25A2.75 2.75 0 0 1 8 4.9a2.75 2.75 0 0 1 4.75 1.85C12.75 10 8 13 8 13z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>',
    "beui-actionbar": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="5.5" width="12" height="5" rx="2.5" stroke="currentColor" stroke-width="1.25"/><circle cx="5.2" cy="8" r="0.9" fill="currentColor"/><circle cx="8" cy="8" r="0.9" fill="currentColor"/><circle cx="10.8" cy="8" r="0.9" fill="currentColor"/></svg>',
    "beui-wallet": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2" y="4" width="12" height="8.5" rx="1.8" stroke="currentColor" stroke-width="1.25"/><path d="M2 7h12" stroke="currentColor" stroke-width="1.2"/></svg>',
    "beui-mines": '<svg class="icon icon-sm" viewBox="0 0 16 16" fill="none"><rect x="2.2" y="2.2" width="4.8" height="4.8" rx="1" stroke="currentColor" stroke-width="1.2"/><rect x="9" y="2.2" width="4.8" height="4.8" rx="1" stroke="currentColor" stroke-width="1.2"/><rect x="2.2" y="9" width="4.8" height="4.8" rx="1" stroke="currentColor" stroke-width="1.2"/><rect x="9" y="9" width="4.8" height="4.8" rx="1" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.2"/></svg>'
  };

  BS.TOOL_CATEGORIES = [
    {
      id: "layout",
      name: "Layout & structure",
      short: "Layout",
      items: [
        {
          id: "navbar",
          name: "Navigation bar",
          desc: "Sticky header with brand, links, and primary pill",
          tags: "header menu topbar nav links",
          create: () => secWrap("Navigation bar", "navbar", `
            <div class="bs-inner bs-nav-row">
              <a href="#top" class="bs-brand" contenteditable="true">Meridian</a>
              <div class="bs-nav-links">
                <a href="#features" contenteditable="true">Product</a>
                <a href="#pricing" contenteditable="true">Pricing</a>
                <a href="#faq" contenteditable="true">Questions</a>
                <a href="#contact" class="bs-btn bs-btn-primary" contenteditable="true" data-magnetic="0.2">Start free</a>
              </div>
            </div>
          `, "bs-nav", "header")
        },
        {
          id: "container",
          name: "Container",
          desc: "Configurable max-width section band with clean rhythm",
          tags: "section box wrapper div band",
          create: () => secWrap("Container section", "container", `
            <div class="bs-inner w-900">
              <h2 contenteditable="true">Focused section container</h2>
              <p contenteditable="true">Adjust max-width, spacing box model, and background surface role in the Design inspector to match your layout cadence.</p>
            </div>
          `)
        },
        {
          id: "split",
          name: "Column split",
          desc: "Asymmetric 60/40 or 50/50 editorial column split",
          tags: "columns grid two-column side-by-side",
          create: () => secWrap("Multi-column split", "split", `
            <div class="bs-inner bs-split bs-split-60-40">
              <div>
                <h2 contenteditable="true">Structured rhythm without clutter</h2>
                <p contenteditable="true">Use balanced two-column splits to pair narrative explanation with visual clarity, code examples, or technical specifications.</p>
                <div class="bs-actions">
                  <a href="#learn" class="bs-btn" contenteditable="true">Explore architecture</a>
                </div>
              </div>
              <div class="bs-media-box">${placeholderSvg("Split column visual")}</div>
            </div>
          `)
        },
        {
          id: "adjustable-cols",
          name: "Adjustable columns",
          desc: "Flexible 1 to 4 column grid with ratio controls",
          tags: "columns flexible ratio grid layout multi-column",
          create: () => secWrap("Adjustable columns", "adjustable-cols", `
            <div class="bs-inner">
              <div class="bs-cols-adjustable" data-adjustable-cols="true" data-col-count="3" style="--cols-template: repeat(3, minmax(0, 1fr));">
                <div class="bs-card">
                  <h3 contenteditable="true">Column 01</h3>
                  <p contenteditable="true">Adjust column count (1 to 4) or column ratio presets inside the Design inspector.</p>
                </div>
                <div class="bs-card">
                  <h3 contenteditable="true">Column 02</h3>
                  <p contenteditable="true">Drag the right edge of any section to place two or three sections side-by-side on the page grid.</p>
                </div>
                <div class="bs-card">
                  <h3 contenteditable="true">Column 03</h3>
                  <p contenteditable="true">Automatically adapts cleanly across desktop, tablet, and mobile breakpoints.</p>
                </div>
              </div>
            </div>
          `)
        },
        {
          id: "bento-grid",
          name: "Bento grid",
          desc: "Asymmetric 12-column showcase grid with feature & media cells",
          tags: "bento grid cards showcase modular layout",
          create: () => {
            const imgA = BS.IMAGE_LIBRARY?.[2]?.url || "";
            const imgB = BS.IMAGE_LIBRARY?.[5]?.url || "";
            return secWrap("Bento grid", "bento-grid", `
              <div class="bs-inner">
                <div style="margin-bottom:24px;">
                  <h2 contenteditable="true">Modular overview</h2>
                  <p contenteditable="true">Balanced asymmetric bento layout with editable copy, live metrics, and swappable imagery.</p>
                </div>
                <div class="bs-bento-grid">
                  <div class="bs-card bs-bento-span-8">
                    <h3 contenteditable="true">Unified workspace canvas</h3>
                    <p contenteditable="true">Compose full-bleed bands or multi-section rows using the 12-column sandbox grid.</p>
                    <div class="bs-media-box" style="margin-top:14px;"><img src="${imgA}" alt="Workspace interface overview"></div>
                  </div>
                  <div class="bs-card bs-bento-span-4" style="display:flex;flex-direction:column;justify-content:space-between;">
                    <div>
                      <span class="bs-index-num">Performance</span>
                      <div class="bs-metric-val" style="margin-top:8px;" contenteditable="true">14ms</div>
                      <p contenteditable="true">Zero-runtime vanilla CSS and HTML exported cleanly.</p>
                    </div>
                    <a href="#top" class="bs-btn" contenteditable="true">View benchmarks</a>
                  </div>
                  <div class="bs-card bs-bento-span-5">
                    <h3 contenteditable="true">Master theme library</h3>
                    <p contenteditable="true">Switch across twelve curated color palettes or tune semantic tokens with the custom color picker.</p>
                  </div>
                  <div class="bs-card bs-bento-span-7" style="padding:0;overflow:hidden;display:flex;flex-direction:column;">
                    <div style="aspect-ratio:21/9;overflow:hidden;"><img src="${imgB}" alt="Nordic landscape ridge" style="width:100%;height:100%;object-fit:cover;"></div>
                    <div style="padding:18px 20px;">
                      <h3 style="margin-bottom:4px;" contenteditable="true">Responsive by default</h3>
                      <p style="margin:0;" contenteditable="true">Every cell reflows smoothly at tablet and mobile viewports.</p>
                    </div>
                  </div>
                </div>
              </div>
            `);
          }
        },
        {
          id: "divider",
          name: "Spacer & rule",
          desc: "Explicit vertical rhythm spacer with subtle 1px hairline",
          tags: "hr line separator gap space",
          create: () => secWrap("Spacer & divider", "divider", `
            <div class="bs-inner" style="padding: 12px 0;">
              <hr style="border:none;border-top:1px solid var(--c-border);margin:0;">
            </div>
          `, "", "div")
        },
        {
          id: "footer",
          name: "Footer",
          desc: "Multi-column sitemap, colophon, and links",
          tags: "bottom sitemap links copyright",
          create: () => secWrap("Footer", "footer", `
            <div class="bs-inner bs-footer-grid">
              <div>
                <div class="bs-brand" contenteditable="true">Meridian</div>
                <p style="margin-top:10px;font-size:14px;" contenteditable="true">Crafted systems for teams that value calm, durable software.</p>
              </div>
              <div>
                <h3 style="font-size:14px;margin-bottom:10px;" contenteditable="true">Product</h3>
                <ul class="bs-footer-links">
                  <li><a href="#features" contenteditable="true">Overview</a></li>
                  <li><a href="#pricing" contenteditable="true">Pricing</a></li>
                  <li><a href="#changelog" contenteditable="true">Changelog</a></li>
                </ul>
              </div>
              <div>
                <h3 style="font-size:14px;margin-bottom:10px;" contenteditable="true">Company</h3>
                <ul class="bs-footer-links">
                  <li><a href="#about" contenteditable="true">Journal</a></li>
                  <li><a href="#studio" contenteditable="true">Studio</a></li>
                  <li><a href="#contact" contenteditable="true">Contact</a></li>
                </ul>
              </div>
              <div>
                <h3 style="font-size:14px;margin-bottom:10px;" contenteditable="true">Legal</h3>
                <ul class="bs-footer-links">
                  <li><a href="#privacy" contenteditable="true">Privacy</a></li>
                  <li><a href="#terms" contenteditable="true">Terms</a></li>
                </ul>
              </div>
            </div>
          `, "bs-footer", "footer")
        }
      ]
    },
    {
      id: "editorial",
      name: "Content & editorial",
      short: "Editorial",
      items: [
        {
          id: "hero",
          name: "Hero stage",
          desc: "Editorial headline, subtitle, dual actions, and badge",
          tags: "banner intro headline above-the-fold",
          create: () => secWrap("Hero stage", "hero", `
            <div class="bs-inner w-900" style="text-align:center;">
              <div class="bs-pill"><span class="bs-pill-dot"></span><span contenteditable="true">Release 3.2 now available</span></div>
              <h1 contenteditable="true">Software shaped with quiet precision</h1>
              <p style="max-width:56ch;margin:0 auto;" contenteditable="true">Design, inspect, and publish standalone sites using semantic HTML and clean CSS tokens with zero framework overhead.</p>
              <div class="bs-actions" style="justify-content:center;">
                <a href="#start" class="bs-btn bs-btn-primary" contenteditable="true" data-magnetic="0.22">Start building</a>
                <a href="#docs" class="bs-btn" contenteditable="true">Read documentation</a>
              </div>
            </div>
          `)
        },
        {
          id: "essay",
          name: "Rich essay",
          desc: "Long-form 65ch reading column with semantic structure",
          tags: "article blog prose text paragraph",
          create: () => secWrap("Editorial essay", "essay", `
            <div class="bs-inner bs-essay">
              <h2 contenteditable="true">Notes on durable interface craft</h2>
              <p contenteditable="true">Good typography does the heavy lifting before a single decorative element enters the frame. When line length sits between 55 and 68 characters, readers move effortlessly from paragraph to paragraph.</p>
              <p contenteditable="true">Select any text inside this essay to open the floating formatting toolbar. Convert blocks, add links, insert inline code, or refine measure and OpenType numerals in the format panel.</p>
            </div>
          `, "", "article")
        },
        {
          id: "quote",
          name: "Pull quote",
          desc: "Display testimonial quote with attribution and role",
          tags: "testimonial blockquote review",
          create: () => secWrap("Pull quote", "quote", `
            <div class="bs-inner w-900">
              <blockquote class="bs-quote-block" style="margin:0;">
                <p class="bs-quote-text" contenteditable="true">"Moving our marketing pages to semantic HTML cut load time in half and gave designers direct ownership of spacing and typography."</p>
                <footer style="font-size:14px;color:var(--c-text-muted);" contenteditable="true">Hannah Sato, Principal Designer at Northline</footer>
              </blockquote>
            </div>
          `)
        },
        {
          id: "faq",
          name: "FAQ accordion",
          desc: "Accessible expandable details list",
          tags: "questions collapse disclosure details",
          create: () => secWrap("Accordion FAQ", "faq", `
            <div class="bs-inner w-900">
              <h2 contenteditable="true">Frequently asked questions</h2>
              <div class="bs-faq-list" data-interactive="faq">
                <details class="bs-faq-item" open>
                  <summary contenteditable="true">Does the exported site require a build step?</summary>
                  <div class="bs-faq-body" contenteditable="true">No. Both standalone HTML and structured ZIP exports ship pure HTML, CSS, and vanilla JavaScript ready for any static host.</div>
                </details>
                <details class="bs-faq-item">
                  <summary contenteditable="true">Can I customize design tokens after export?</summary>
                  <div class="bs-faq-body" contenteditable="true">Yes. Every color, radius, and font family lives in semantic CSS custom properties inside tokens.css.</div>
                </details>
                <details class="bs-faq-item">
                  <summary contenteditable="true">Are animations safe for reduced-motion preferences?</summary>
                  <div class="bs-faq-body" contenteditable="true">Every transition, scroll reveal, and custom cursor automatically disables when prefers-reduced-motion is active.</div>
                </details>
              </div>
            </div>
          `)
        },
        {
          id: "timeline",
          name: "Timeline",
          desc: "Chronological changelog or milestone list with tabular dates",
          tags: "changelog history roadmap dates",
          create: () => secWrap("Timeline changelog", "timeline", `
            <div class="bs-inner w-900">
              <h2 contenteditable="true">Release timeline</h2>
              <div class="bs-timeline">
                <div class="bs-timeline-row">
                  <div class="bs-timeline-date" contenteditable="true">2026.11.14</div>
                  <div>
                    <h3 contenteditable="true">Version 3.2: Dockable workspace &amp; live HTML sync</h3>
                    <p contenteditable="true">Added two-way code editing, edge-snapping floating windows, and client-side ZIP bundling.</p>
                  </div>
                </div>
                <div class="bs-timeline-row">
                  <div class="bs-timeline-date" contenteditable="true">2026.08.02</div>
                  <div>
                    <h3 contenteditable="true">Version 3.0: Token studio &amp; WCAG auditor</h3>
                    <p contenteditable="true">Introduced independent canvas themes, five curated looks, and live contrast diagnostics.</p>
                  </div>
                </div>
              </div>
            </div>
          `)
        }
      ]
    },
    {
      id: "media",
      name: "Media & visuals",
      short: "Media",
      items: [
        {
          id: "figure",
          name: "Image figure",
          desc: "Responsive aspect-locked image figure with caption",
          tags: "photo picture visual graphic",
          create: () => {
            const img = BS.IMAGE_LIBRARY?.[0]?.url || "";
            return secWrap("Responsive figure", "figure", `
              <div class="bs-inner w-900">
                <figure style="margin:0;">
                  <div class="bs-media-box" data-cursor="Inspect"><img src="${img}" alt="Concrete Pavilion architectural study"></div>
                  <figcaption style="margin-top:10px;font-size:13.5px;color:var(--c-text-muted);" contenteditable="true">Figure 01. Click or drop a photo directly on the image to replace, resize, or reposition.</figcaption>
                </figure>
              </div>
            `);
          }
        },
        {
          id: "image-cards",
          name: "Image cards",
          desc: "Multi-card responsive image grid with swappable visuals",
          tags: "gallery multiple image cards photos grid portfolio",
          create: () => {
            const i0 = BS.IMAGE_LIBRARY?.[0]?.url || "";
            const i1 = BS.IMAGE_LIBRARY?.[4]?.url || "";
            const i2 = BS.IMAGE_LIBRARY?.[5]?.url || "";
            return secWrap("Image cards", "image-cards", `
              <div class="bs-inner">
                <div style="margin-bottom:24px;">
                  <h2 contenteditable="true">Selected visual studies</h2>
                  <p contenteditable="true">Click or drag-and-drop photos directly onto any card to replace them on the page.</p>
                </div>
                <div class="bs-image-cards">
                  <article class="bs-img-card">
                    <div class="bs-img-card-media"><img src="${i0}" alt="Concrete Pavilion"></div>
                    <div class="bs-img-card-body">
                      <span class="bs-index-num" contenteditable="true">01 · Architecture</span>
                      <h3 style="margin:2px 0;" contenteditable="true">Concrete Pavilion</h3>
                      <p style="font-size:14px;" contenteditable="true">Daylight study exploring clean planar elevations.</p>
                    </div>
                  </article>
                  <article class="bs-img-card">
                    <div class="bs-img-card-media"><img src="${i1}" alt="Stoneware Vessels"></div>
                    <div class="bs-img-card-body">
                      <span class="bs-index-num" contenteditable="true">02 · Objects</span>
                      <h3 style="margin:2px 0;" contenteditable="true">Stoneware Vessels</h3>
                      <p style="font-size:14px;" contenteditable="true">Small-batch matte ceramic forms shaped by hand.</p>
                    </div>
                  </article>
                  <article class="bs-img-card">
                    <div class="bs-img-card-media"><img src="${i2}" alt="Nordic Ridge"></div>
                    <div class="bs-img-card-body">
                      <span class="bs-index-num" contenteditable="true">03 · Landscape</span>
                      <h3 style="margin:2px 0;" contenteditable="true">Nordic Ridge</h3>
                      <p style="font-size:14px;" contenteditable="true">Atmospheric horizon tones captured at dusk.</p>
                    </div>
                  </article>
                </div>
              </div>
            `);
          }
        },
        {
          id: "video",
          name: "Video player",
          desc: "Clean HTML5 video or audio frame with minimal controls",
          tags: "movie reel audio mp4 stream",
          create: () => secWrap("Media player", "video", `
            <div class="bs-inner w-900">
              <div class="bs-frame" style="padding:20px;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                  <h3 style="margin:0;" contenteditable="true">Product walkthrough reel</h3>
                  <span style="font-family:var(--c-font-mono);font-size:12px;color:var(--c-text-muted);" contenteditable="true">01:42 HD</span>
                </div>
                <video controls muted playsinline style="width:100%;border-radius:10px;background:var(--c-surface-alt);aspect-ratio:16/9;">
                  <source src="" type="video/mp4">
                  Click or drop an .mp4 or .webm file directly onto this player to upload video.
                </video>
              </div>
            </div>
          `)
        },
        {
          id: "compare",
          name: "Before / after",
          desc: "Accessible drag and keyboard image comparison slider",
          tags: "slider diff split visual",
          create: () => secWrap("Before / after compare", "compare", `
            <div class="bs-inner w-900">
              <h2 contenteditable="true">Before and after refinement</h2>
              <p contenteditable="true">Drag the divider or use arrow keys to compare two visual states.</p>
              <div class="bs-compare" data-interactive="compare" style="--compare-pos:50%;">
                <div class="bs-compare-layer" style="background:linear-gradient(135deg,#1d1d22,#2e2e36);display:flex;align-items:center;justify-content:center;color:#c4c4ce;">
                  <span style="font-family:var(--c-font-mono);font-size:14px;">Before state (Draft)</span>
                </div>
                <div class="bs-compare-layer bs-compare-after" style="background:linear-gradient(135deg,#11181c,#1e3038);display:flex;align-items:center;justify-content:center;color:#f4f4f6;">
                  <span style="font-family:var(--c-font-mono);font-size:14px;">After state (Calibrated)</span>
                </div>
                <div class="bs-compare-divider"></div>
                <input type="range" class="bs-compare-range" min="0" max="100" value="50" aria-label="Comparison slider position">
              </div>
            </div>
          `)
        },
        {
          id: "gallery",
          name: "Media strip",
          desc: "Snap-scrolling horizontal gallery showcase",
          tags: "carousel showcase images strip",
          create: () => secWrap("Media gallery strip", "gallery", `
            <div class="bs-inner">
              <h2 contenteditable="true">Selected frames</h2>
              <div class="bs-media-strip">
                <div class="bs-media-strip-item"><div class="bs-media-box">${placeholderSvg("Frame 01")}</div><p style="margin-top:8px;font-size:13.5px;" contenteditable="true">01. Spatial study</p></div>
                <div class="bs-media-strip-item"><div class="bs-media-box">${placeholderSvg("Frame 02")}</div><p style="margin-top:8px;font-size:13.5px;" contenteditable="true">02. Light diffusion</p></div>
                <div class="bs-media-strip-item"><div class="bs-media-box">${placeholderSvg("Frame 03")}</div><p style="margin-top:8px;font-size:13.5px;" contenteditable="true">03. Tactile materials</p></div>
                <div class="bs-media-strip-item"><div class="bs-media-box">${placeholderSvg("Frame 04")}</div><p style="margin-top:8px;font-size:13.5px;" contenteditable="true">04. Interior elevation</p></div>
              </div>
            </div>
          `)
        },
        {
          id: "svg-block",
          name: "Vector SVG",
          desc: "Editable inline SVG emblem inheriting currentColor",
          tags: "icon vector illustration logo",
          create: () => secWrap("Inline SVG block", "svg", `
            <div class="bs-inner w-680" style="text-align:center;">
              <div class="bs-card" style="display:inline-flex;flex-direction:column;align-items:center;gap:12px;">
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-label="Geometric emblem">
                  <rect x="6" y="6" width="52" height="52" rx="14" stroke="currentColor" stroke-width="1.5"/>
                  <circle cx="32" cy="32" r="14" stroke="currentColor" stroke-width="1.5"/>
                  <path d="M32 6v52M6 32h52" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.25"/>
                </svg>
                <p style="margin:0;font-size:14px;" contenteditable="true">Inline vector inheriting active theme color</p>
              </div>
            </div>
          `)
        }
      ]
    },
    {
      id: "conversion",
      name: "Conversion & interactive",
      short: "Interactive",
      items: [
        {
          id: "pricing",
          name: "Pricing tiers",
          desc: "Monthly/yearly billing toggle with 3-tier comparison",
          tags: "plans billing tiers cards subscription",
          create: () => secWrap("Pricing table", "pricing", `
            <div class="bs-inner" data-interactive="pricing">
              <div style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:28px;">
                <div>
                  <h2 contenteditable="true">Clear, predictable pricing</h2>
                  <p contenteditable="true">Switch billing cadence to compare annual savings.</p>
                </div>
                <div class="bs-billing-bar" role="group" aria-label="Billing interval">
                  <button type="button" class="bs-billing-btn is-active" data-billing="monthly">Monthly</button>
                  <button type="button" class="bs-billing-btn" data-billing="yearly">Yearly (save 20%)</button>
                </div>
              </div>
              <div class="bs-grid-3">
                <div class="bs-card">
                  <h3 contenteditable="true">Starter</h3>
                  <p contenteditable="true">For solo builders shipping clean sites.</p>
                  <div class="bs-price-val"><span data-price-monthly="$19" data-price-yearly="$15">$19</span> <span class="bs-price-unit">/mo</span></div>
                  <ul class="bs-check-list">
                    <li contenteditable="true">Unlimited static exports</li>
                    <li contenteditable="true">Custom domain ready</li>
                    <li contenteditable="true">Token studio access</li>
                  </ul>
                  <a href="#start" class="bs-btn" style="width:100%;" contenteditable="true">Choose Starter</a>
                </div>
                <div class="bs-card" style="border-color:var(--c-primary);">
                  <h3 contenteditable="true">Studio</h3>
                  <p contenteditable="true">For design teams shipping client work.</p>
                  <div class="bs-price-val"><span data-price-monthly="$49" data-price-yearly="$39">$49</span> <span class="bs-price-unit">/mo</span></div>
                  <ul class="bs-check-list">
                    <li contenteditable="true">Everything in Starter</li>
                    <li contenteditable="true">Version branching &amp; sync</li>
                    <li contenteditable="true">Extension Forge plugins</li>
                  </ul>
                  <a href="#studio" class="bs-btn bs-btn-primary" style="width:100%;" contenteditable="true" data-magnetic="0.2">Choose Studio</a>
                </div>
                <div class="bs-card">
                  <h3 contenteditable="true">Enterprise</h3>
                  <p contenteditable="true">Dedicated architecture and SLA support.</p>
                  <div class="bs-price-val"><span data-price-monthly="$149" data-price-yearly="$119">$149</span> <span class="bs-price-unit">/mo</span></div>
                  <ul class="bs-check-list">
                    <li contenteditable="true">Shared design systems</li>
                    <li contenteditable="true">Audit compliance exports</li>
                    <li contenteditable="true">Direct engineering line</li>
                  </ul>
                  <a href="#contact" class="bs-btn" style="width:100%;" contenteditable="true">Contact sales</a>
                </div>
              </div>
            </div>
          `)
        },
        {
          id: "comparison",
          name: "Feature matrix",
          desc: "Bordered comparison table with horizontal scroll wrapper",
          tags: "compare matrix checklist table",
          create: () => secWrap("Feature comparison", "comparison", `
            <div class="bs-inner">
              <h2 contenteditable="true">Plan comparison</h2>
              <div class="table-scroll">
                <table class="bs-table">
                  <thead>
                    <tr><th>Capability</th><th>Starter</th><th>Studio</th><th>Enterprise</th></tr>
                  </thead>
                  <tbody>
                    <tr><td>Standalone HTML &amp; ZIP export</td><td>Included</td><td>Included</td><td>Included</td></tr>
                    <tr><td>Local folder sync</td><td>No</td><td>Included</td><td>Included</td></tr>
                    <tr><td>Custom Extension Forge</td><td>No</td><td>Up to 10</td><td>Unlimited</td></tr>
                    <tr><td>Dedicated onboarding</td><td>No</td><td>No</td><td>Included</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          `)
        },
        {
          id: "cta",
          name: "CTA banner",
          desc: "High-contrast inverted conversion band",
          tags: "call to action signup button conversion",
          create: () => secWrap("Call-to-action banner", "cta", `
            <div class="bs-inner w-900" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:20px;">
              <div>
                <h2 style="margin-bottom:6px;" contenteditable="true">Ready to publish without bloat?</h2>
                <p style="margin:0;" contenteditable="true">Export clean, dependency-free production code in one click.</p>
              </div>
              <a href="#start" class="bs-btn bs-btn-inverted" contenteditable="true" data-magnetic="0.22">Start your project</a>
            </div>
          `, "is-inverted")
        },
        {
          id: "form",
          name: "Contact form",
          desc: "Accessible contact or newsletter form with confirmation",
          tags: "email input newsletter subscribe message",
          create: () => secWrap("Contact form", "form", `
            <div class="bs-inner bs-split">
              <div>
                <h2 contenteditable="true">Start a conversation</h2>
                <p contenteditable="true">Tell us about your project timeline, scope, and technical goals. We reply within one business day.</p>
              </div>
              <form class="bs-form" data-interactive="form">
                <input type="text" class="bs-input" name="name" placeholder="Your name" required aria-label="Your name">
                <input type="email" class="bs-input" name="email" placeholder="Work email" required aria-label="Work email">
                <textarea class="bs-textarea" name="message" placeholder="Project details..." required aria-label="Project details"></textarea>
                <div>
                  <button type="submit" class="bs-btn bs-btn-primary">Send message</button>
                </div>
                <div class="bs-form-status" hidden>Message received. We will respond shortly.</div>
              </form>
            </div>
          `)
        },
        {
          id: "tabs",
          name: "Tabs switcher",
          desc: "Peer panel switcher with segmented controls",
          tags: "segmented panels switch view",
          create: () => secWrap("Interactive tabs", "tabs", `
            <div class="bs-inner w-900" data-interactive="tabs">
              <h2 contenteditable="true">Workflow stages</h2>
              <div class="bs-tabs-bar" role="tablist">
                <button type="button" class="bs-tab-btn is-active" role="tab" aria-selected="true" data-tab-target="tab-1">Author</button>
                <button type="button" class="bs-tab-btn" role="tab" aria-selected="false" data-tab-target="tab-2">Refine</button>
                <button type="button" class="bs-tab-btn" role="tab" aria-selected="false" data-tab-target="tab-3">Ship</button>
              </div>
              <div class="bs-card bs-tab-panel" data-tab-panel="tab-1">
                <h3 contenteditable="true">Compose visually or directly in HTML</h3>
                <p contenteditable="true">Drag categorized blocks onto the fluid stage and fine-tune semantic markup simultaneously in split-view code mode.</p>
              </div>
              <div class="bs-card bs-tab-panel" data-tab-panel="tab-2" hidden>
                <h3 contenteditable="true">Calibrate typography and contrast</h3>
                <p contenteditable="true">Verify WCAG contrast ratios, switch looks presets, and audit responsive breakpoints before shipping.</p>
              </div>
              <div class="bs-card bs-tab-panel" data-tab-panel="tab-3" hidden>
                <h3 contenteditable="true">Export zero-dependency assets</h3>
                <p contenteditable="true">Download a single self-contained HTML file or a structured ZIP bundle with tree-shaken vanilla scripts.</p>
              </div>
            </div>
          `)
        }
      ]
    },
    {
      id: "data",
      name: "Data & metrics",
      short: "Data",
      items: [
        {
          id: "metrics",
          name: "KPI metrics",
          desc: "Horizontal row of tabular figures with counters",
          tags: "stats numbers kpi counter figures",
          create: () => secWrap("KPI metric strip", "metrics", `
            <div class="bs-inner bs-metrics-row" data-interactive="counters">
              <div class="bs-card"><div class="bs-metric-val" data-counter="99.98" data-suffix="%">99.98%</div><div class="bs-metric-label" contenteditable="true">Uptime reliability</div></div>
              <div class="bs-card"><div class="bs-metric-val" data-counter="14" data-suffix="ms">14ms</div><div class="bs-metric-label" contenteditable="true">Median response</div></div>
              <div class="bs-card"><div class="bs-metric-val" data-counter="0" data-suffix="kb">0kb</div><div class="bs-metric-label" contenteditable="true">Framework runtime</div></div>
              <div class="bs-card"><div class="bs-metric-val" data-counter="42" data-suffix="+">42+</div><div class="bs-metric-label" contenteditable="true">Global edge regions</div></div>
            </div>
          `)
        },
        {
          id: "table",
          name: "Data table",
          desc: "Sortable bordered table with horizontal scroll wrapper",
          tags: "spreadsheet rows grid sort benchmarks",
          create: () => secWrap("Sortable data table", "table", `
            <div class="bs-inner">
              <h2 contenteditable="true">Performance benchmarks</h2>
              <div class="table-scroll">
                <table class="bs-table" data-interactive="sortable-table">
                  <thead>
                    <tr><th data-sort-col="0">Engine</th><th data-sort-col="1">Bundle (KB)</th><th data-sort-col="2">LCP (ms)</th><th data-sort-col="3">Score</th></tr>
                  </thead>
                  <tbody>
                    <tr><td>Meridian Static</td><td>12</td><td>180</td><td>100</td></tr>
                    <tr><td>Legacy SPA</td><td>284</td><td>1120</td><td>74</td></tr>
                    <tr><td>Hybrid SSR</td><td>96</td><td>460</td><td>91</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          `)
        },
        {
          id: "meter",
          name: "Progress bar",
          desc: "Accessible linear progress or usage meter",
          tags: "usage bar status indicator",
          create: () => secWrap("Progress meter", "meter", `
            <div class="bs-inner w-680">
              <div class="bs-card">
                <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:14px;">
                  <span contenteditable="true">Quarterly delivery progress</span>
                  <span style="font-family:var(--c-font-mono);font-variant-numeric:tabular-nums;" contenteditable="true">78%</span>
                </div>
                <div class="bs-meter-track" role="progressbar" aria-valuenow="78" aria-valuemin="0" aria-valuemax="100">
                  <div class="bs-meter-fill" style="width:78%;"></div>
                </div>
              </div>
            </div>
          `)
        },
        {
          id: "code-block",
          name: "Code block",
          desc: "Monospace code or JSON block with one-click copy",
          tags: "snippet pre json syntax copy",
          create: () => secWrap("Code snippet", "code-block", `
            <div class="bs-inner w-900">
              <div class="bs-code-card" data-interactive="copy-code">
                <div class="bs-code-head">
                  <span contenteditable="true">tokens.css</span>
                  <button type="button" class="bs-btn" style="height:28px;padding:0 12px;font-size:12px;" data-copy-trigger>Copy code</button>
                </div>
                <pre class="bs-code-pre"><code contenteditable="true">:root {
  --c-bg: #0c0c0e;
  --c-surface: #141417;
  --c-text: #f4f4f6;
  --c-radius: 16px;
}</code></pre>
              </div>
            </div>
          `)
        }
      ]
    },
    {
      id: "code",
      name: "Code & system",
      short: "Code",
      items: [
        {
          id: "raw-html",
          name: "Raw HTML",
          desc: "Direct inline HTML or SVG snippet container",
          tags: "embed custom markup html",
          create: () => secWrap("Raw HTML embed", "raw-html", `
            <div class="bs-inner w-900">
              <div class="bs-card">
                <p style="font-family:var(--c-font-mono);font-size:13px;margin:0;" contenteditable="true">Select this block and open the HTML panel to author custom markup directly.</p>
              </div>
            </div>
          `)
        },
        {
          id: "scoped-css",
          name: "Scoped CSS",
          desc: "Section-scoped style rules tied to data-sec-id",
          tags: "style stylesheet custom css",
          create: () => {
            const id = BS.uid("sec");
            return `<section class="bs-section" data-sec-id="${id}" data-sec-type="scoped-css" data-sec-label="Scoped CSS block">
              <style>[data-sec-id="${id}"] .scoped-demo { border: 1px solid var(--c-primary); padding: 24px; border-radius: var(--c-radius); }</style>
              <div class="bs-inner w-900">
                <div class="scoped-demo">
                  <h3 contenteditable="true">Scoped stylesheet active</h3>
                  <p contenteditable="true">Rules inside this section target [data-sec-id="${id}"] without leaking globally.</p>
                </div>
              </div>
            </section>`;
          }
        },
        {
          id: "markdown",
          name: "Markdown",
          desc: "Compile Markdown prose into clean semantic HTML",
          tags: "md docs documentation write",
          create: () => secWrap("Markdown block", "markdown", `
            <div class="bs-inner bs-essay">
              <h2 contenteditable="true">Markdown ready document</h2>
              <p contenteditable="true">Drop any <code>.md</code> file directly onto the canvas to compile headings, lists, code fences, and blockquotes into semantic HTML automatically.</p>
            </div>
          `, "", "article")
        }
      ]
    },
    {
      id: "charts",
      name: "Charts (EvilCharts)",
      short: "Charts",
      items: [
        {
          id: "evil-area",
          name: "Area chart",
          desc: "EvilCharts hatched gradient area chart with live tooltip",
          tags: "evilcharts chart graph area analytics trend",
          create: () => secWrap("Area chart", "evil-chart", `
            <div class="bs-inner w-900">
              <div class="ec-card" data-evil-chart="area">
                <div class="ec-header">
                  <div>
                    <h3 style="margin:0 0 4px;" contenteditable="true">Active traffic overview</h3>
                    <p style="margin:0;font-size:13.5px;" contenteditable="true">Hatched gradient area comparison across desktop and mobile sessions.</p>
                  </div>
                  <span class="ec-badge mono-nums" contenteditable="true">+18.4%</span>
                </div>
                <div class="ec-stage"></div>
              </div>
            </div>
          `)
        },
        {
          id: "evil-bar",
          name: "Bar chart",
          desc: "EvilCharts duotone hatched bar chart with peak hover trace",
          tags: "evilcharts chart bar columns comparison analytics",
          create: () => secWrap("Bar chart", "evil-chart", `
            <div class="bs-inner w-900">
              <div class="ec-card" data-evil-chart="bar">
                <div class="ec-header">
                  <div>
                    <h3 style="margin:0 0 4px;" contenteditable="true">Monthly deployment volume</h3>
                    <p style="margin:0;font-size:13.5px;" contenteditable="true">Grouped duotone columns with hatched accent pattern and hover tooltips.</p>
                  </div>
                  <span class="ec-badge mono-nums" contenteditable="true">Peak 590</span>
                </div>
                <div class="ec-stage"></div>
              </div>
            </div>
          `)
        },
        {
          id: "evil-line",
          name: "Line chart",
          desc: "EvilCharts glowing multi-series line trajectory chart",
          tags: "evilcharts chart line revenue payouts glow",
          create: () => secWrap("Line chart", "evil-chart", `
            <div class="bs-inner w-900">
              <div class="ec-card" data-evil-chart="line">
                <div class="ec-header">
                  <div>
                    <h3 style="margin:0 0 4px;" contenteditable="true">Revenue &amp; payouts trajectory</h3>
                    <p style="margin:0;font-size:13.5px;" contenteditable="true">Glowing spline curves with interactive point markers and readout.</p>
                  </div>
                  <span class="ec-badge mono-nums" contenteditable="true">104k</span>
                </div>
                <div class="ec-stage"></div>
              </div>
            </div>
          `)
        },
        {
          id: "evil-composed",
          name: "Composed chart",
          desc: "EvilCharts combined bars and glowing trend line",
          tags: "evilcharts chart composed combo mixed bar line",
          create: () => secWrap("Composed chart", "evil-chart", `
            <div class="bs-inner w-900">
              <div class="ec-card" data-evil-chart="composed">
                <div class="ec-header">
                  <div>
                    <h3 style="margin:0 0 4px;" contenteditable="true">Requests vs conversion rate</h3>
                    <p style="margin:0;font-size:13.5px;" contenteditable="true">Unified bar volume layered with a live glowing trend line.</p>
                  </div>
                  <span class="ec-badge mono-nums" contenteditable="true">Q1 - Q6</span>
                </div>
                <div class="ec-stage"></div>
              </div>
            </div>
          `)
        },
        {
          id: "evil-pie",
          name: "Pie / Donut chart",
          desc: "EvilCharts padded donut breakdown with KPI center total",
          tags: "evilcharts chart pie donut share distribution",
          create: () => secWrap("Pie & Donut chart", "evil-chart", `
            <div class="bs-inner w-900">
              <div class="ec-card" data-evil-chart="pie">
                <div class="ec-header">
                  <div>
                    <h3 style="margin:0 0 4px;" contenteditable="true">Acquisition mix</h3>
                    <p style="margin:0;font-size:13.5px;" contenteditable="true">Click this chart to edit slices, percentages, and colors in the Inspector.</p>
                  </div>
                  <span class="ec-badge mono-nums" contenteditable="true">4 channels</span>
                </div>
                <div class="ec-stage"></div>
              </div>
            </div>
          `)
        },
        {
          id: "evil-radar",
          name: "Radar chart",
          desc: "EvilCharts circular polar web multi-axis radar comparison",
          tags: "evilcharts chart radar spider polar multi-axis",
          create: () => secWrap("Radar chart", "evil-chart", `
            <div class="bs-inner w-900">
              <div class="ec-card" data-evil-chart="radar">
                <div class="ec-header">
                  <div>
                    <h3 style="margin:0 0 4px;" contenteditable="true">System capability profile</h3>
                    <p style="margin:0;font-size:13.5px;" contenteditable="true">Circular polar radar comparing current benchmark against target baseline.</p>
                  </div>
                  <span class="ec-badge mono-nums" contenteditable="true">6 axes</span>
                </div>
                <div class="ec-stage"></div>
              </div>
            </div>
          `)
        },
        {
          id: "evil-radial",
          name: "Radial gauge",
          desc: "EvilCharts multi-ring circular utilization & cache-tier gauge",
          tags: "evilcharts chart radial gauge progress ring",
          create: () => secWrap("Radial gauge", "evil-chart", `
            <div class="bs-inner w-900">
              <div class="ec-card" data-evil-chart="radial">
                <div class="ec-header">
                  <div>
                    <h3 style="margin:0 0 4px;" contenteditable="true">Cache-tier utilization</h3>
                    <p style="margin:0;font-size:13.5px;" contenteditable="true">Multi-ring radial progress breakdown across storage tiers.</p>
                  </div>
                  <span class="ec-badge mono-nums" contenteditable="true">Live</span>
                </div>
                <div class="ec-stage"></div>
              </div>
            </div>
          `)
        },
        {
          id: "evil-sankey",
          name: "Sankey flow",
          desc: "EvilCharts proportional flow ribbons connecting funnel stages",
          tags: "evilcharts chart sankey flow funnel allocation",
          create: () => secWrap("Sankey flow chart", "evil-chart", `
            <div class="bs-inner w-900">
              <div class="ec-card" data-evil-chart="sankey">
                <div class="ec-header">
                  <div>
                    <h3 style="margin:0 0 4px;" contenteditable="true">User conversion flow</h3>
                    <p style="margin:0;font-size:13.5px;" contenteditable="true">Hover any flow ribbon to inspect volume moving between funnel stages.</p>
                  </div>
                  <span class="ec-badge mono-nums" contenteditable="true">5 paths</span>
                </div>
                <div class="ec-stage"></div>
              </div>
            </div>
          `)
        },
        {
          id: "evil-heatmap",
          name: "Activity heatmap",
          desc: "EvilCharts GitHub-style contributions streak heatmap grid",
          tags: "evilcharts chart heatmap calendar streak contributions",
          create: () => secWrap("Activity heatmap", "evil-chart", `
            <div class="bs-inner w-900">
              <div class="ec-card" data-evil-chart="heatmap">
                <div class="ec-header">
                  <div>
                    <h3 style="margin:0 0 4px;" contenteditable="true">Shipping cadence &amp; streak</h3>
                    <p style="margin:0;font-size:13.5px;" contenteditable="true">24-week contribution activity heatmap with interactive daily hover counts.</p>
                  </div>
                  <span class="ec-badge mono-nums" contenteditable="true">21d streak</span>
                </div>
                <div class="ec-stage"></div>
              </div>
            </div>
          `)
        }
      ]
    },
    {
      id: "beui",
      name: "beUI Motion & UI",
      short: "beUI",
      items: [
        {
          id: "beui-tabs",
          name: "Animated tabs",
          desc: "beUI tabs with smoothly gliding spring background pill",
          tags: "beui motion tabs animated indicator pill navigation",
          create: () => secWrap("beUI Animated tabs", "beui-tabs", `
            <div class="bs-inner w-900">
              <div class="beui-tabs-shell" data-beui="tabs">
                <div class="beui-tabs-bar" role="tablist">
                  <div class="beui-tabs-pill" aria-hidden="true"></div>
                  <button type="button" class="beui-tab-btn is-active" data-beui-tab="t1" role="tab" aria-selected="true" contenteditable="true">Motion</button>
                  <button type="button" class="beui-tab-btn" data-beui-tab="t2" role="tab" aria-selected="false" contenteditable="true">Primitives</button>
                  <button type="button" class="beui-tab-btn" data-beui-tab="t3" role="tab" aria-selected="false" contenteditable="true">Sound kit</button>
                </div>
                <div class="beui-tab-panel" data-beui-panel="t1">
                  <h3 contenteditable="true">Spring-driven layout transitions</h3>
                  <p contenteditable="true">The active background indicator glides smoothly across tabs using measured geometry and spring easing.</p>
                </div>
                <div class="beui-tab-panel" data-beui-panel="t2" hidden>
                  <h3 contenteditable="true">Accessible primitives</h3>
                  <p contenteditable="true">Full WAI-ARIA roles, keyboard focus visibility, and calm contrast across dark and light themes.</p>
                </div>
                <div class="beui-tab-panel" data-beui-panel="t3" hidden>
                  <h3 contenteditable="true">Tactile Web Audio feedback</h3>
                  <p contenteditable="true">Subtle micro-interaction cues paired with zero external framework overhead.</p>
                </div>
              </div>
            </div>
          `)
        },
        {
          id: "beui-cmd",
          name: "Command palette",
          desc: "beUI Cmd+K launcher widget with live fuzzy filtering",
          tags: "beui command palette search kbd launcher menu",
          create: () => secWrap("beUI Command palette", "beui-cmd", `
            <div class="bs-inner w-680">
              <div class="beui-cmd-card" data-beui="cmd">
                <div class="beui-cmd-top">
                  <input type="search" class="beui-cmd-input" placeholder="Type a command or search actions..." aria-label="Search commands">
                  <span class="beui-kbd">Ctrl K</span>
                </div>
                <div class="beui-cmd-list">
                  <button type="button" class="beui-cmd-row is-active" data-cmd-text="Create new deployment release"><span contenteditable="true">Create new deployment release</span><span class="beui-kbd">D</span></button>
                  <button type="button" class="beui-cmd-row" data-cmd-text="Switch theme palette dark light"><span contenteditable="true">Switch theme palette</span><span class="beui-kbd">T</span></button>
                  <button type="button" class="beui-cmd-row" data-cmd-text="Invite team member permissions"><span contenteditable="true">Invite team member</span><span class="beui-kbd">I</span></button>
                  <button type="button" class="beui-cmd-row" data-cmd-text="Export production bundle zip json"><span contenteditable="true">Export production bundle</span><span class="beui-kbd">E</span></button>
                </div>
              </div>
            </div>
          `)
        },
        {
          id: "beui-island",
          name: "Dynamic Island",
          desc: "beUI morphing Dynamic Island pill & animated toast stack",
          tags: "beui dynamic island notification toast stack morph",
          create: () => secWrap("beUI Dynamic Island", "beui-island", `
            <div class="bs-inner w-900">
              <div class="bs-card" style="display:flex;flex-direction:column;align-items:center;gap:20px;padding:36px 24px;" data-beui="island">
                <div class="beui-island" data-island-state="idle">
                  <div class="beui-island-head">
                    <span class="beui-island-dot"></span>
                    <span class="beui-island-title" contenteditable="true">Meridian Sync · Ready</span>
                    <span class="beui-island-meta mono-nums">14ms</span>
                  </div>
                  <div class="beui-island-extra">
                    <p style="margin:8px 0 0;font-size:13px;" contenteditable="true">3 edge nodes synchronized cleanly with zero cache misses.</p>
                  </div>
                </div>
                <div class="bs-actions" style="margin-top:0;justify-content:center;">
                  <button type="button" class="bs-btn" data-island-set="idle">Idle</button>
                  <button type="button" class="bs-btn" data-island-set="active">Live pulse</button>
                  <button type="button" class="bs-btn bs-btn-primary" data-island-set="expanded">Expand island</button>
                  <button type="button" class="bs-btn" data-island-toast>Push toast</button>
                </div>
                <div class="beui-toast-stack" aria-live="polite"></div>
              </div>
            </div>
          `)
        },
        {
          id: "beui-tilt",
          name: "3D Tilt & Flip cards",
          desc: "beUI perspective mouse-tilt cards & click-to-flip card",
          tags: "beui cards 3d tilt flip perspective hover motion",
          create: () => secWrap("beUI 3D Tilt & Flip cards", "beui-tilt", `
            <div class="bs-inner">
              <div class="bs-grid-2">
                <div class="beui-tilt-card" data-beui="tilt">
                  <span class="bs-index-num" contenteditable="true">01 · Perspective Tilt</span>
                  <h3 style="margin-top:8px;" contenteditable="true">Cursor-tracked 3D surface</h3>
                  <p contenteditable="true">Move your cursor across this card to feel subtle real-time perspective rotation and specular sheen.</p>
                </div>
                <div class="beui-flip-wrap" data-beui="flip">
                  <div class="beui-flip-inner">
                    <div class="beui-flip-face beui-flip-front">
                      <span class="bs-index-num" contenteditable="true">02 · Click to flip</span>
                      <h3 style="margin-top:8px;" contenteditable="true">Interactive flip card</h3>
                      <p contenteditable="true">Click anywhere on this card to flip smoothly and reveal technical details on the back face.</p>
                    </div>
                    <div class="beui-flip-face beui-flip-back">
                      <span class="bs-index-num" contenteditable="true">Back specifications</span>
                      <h3 style="margin-top:8px;" contenteditable="true">Zero-runtime 3D CSS</h3>
                      <p contenteditable="true">Hardware-accelerated backface visibility with crisp hairline borders. Click again to return.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `)
        },
        {
          id: "beui-stack",
          name: "Card stack deck",
          desc: "beUI Card Dealer / Folder fanned deck that cycles on click",
          tags: "beui card stack dealer folder deck fan swipe",
          create: () => secWrap("beUI Card stack", "beui-stack", `
            <div class="bs-inner w-680" style="text-align:center;">
              <h2 contenteditable="true">Interactive card stack</h2>
              <p contenteditable="true">Hover to fan the stack open, or click the top card to cycle through the deck.</p>
              <div class="beui-deck" data-beui="deck">
                <div class="beui-deck-card" data-deck-idx="0"><span class="bs-index-num">01 / 03</span><h3 contenteditable="true">Architectural precision</h3><p contenteditable="true">Subtle layered depth without loud shadows.</p></div>
                <div class="beui-deck-card" data-deck-idx="1"><span class="bs-index-num">02 / 03</span><h3 contenteditable="true">Tactile deck cycling</h3><p contenteditable="true">Click to send the front card cleanly to the back.</p></div>
                <div class="beui-deck-card" data-deck-idx="2"><span class="bs-index-num">03 / 03</span><h3 contenteditable="true">Direct editable copy</h3><p contenteditable="true">Every heading and sentence stays inline editable.</p></div>
              </div>
            </div>
          `)
        },
        {
          id: "beui-buttons",
          name: "Motion buttons",
          desc: "beUI spring-press, metallic sheen, magnetic & stateful stepper buttons",
          tags: "beui buttons spring metallic magnetic stepper swap",
          create: () => secWrap("beUI Motion buttons", "beui-buttons", `
            <div class="bs-inner w-900">
              <div class="bs-card" data-beui="buttons">
                <h3 contenteditable="true">Stateful &amp; tactile buttons</h3>
                <p contenteditable="true">Click each control to test spring press, metallic sheen, copy confirmation, and add-to-bag stepper morph.</p>
                <div class="bs-actions">
                  <button type="button" class="beui-btn beui-btn-spring" contenteditable="true">Spring press</button>
                  <button type="button" class="beui-btn beui-btn-metallic" contenteditable="true">Metallic sheen</button>
                  <button type="button" class="beui-btn" data-magnetic="0.24" contenteditable="true">Magnetic pull</button>
                  <button type="button" class="beui-btn" data-beui-swap="Copied to clipboard">Copy link</button>
                  <div class="beui-stepper" data-beui-stepper>
                    <button type="button" class="beui-btn bs-btn-primary" data-step-init>Add to bag</button>
                    <div class="beui-stepper-live" hidden>
                      <button type="button" class="beui-step-op" data-step-delta="-1" aria-label="Decrease">-</button>
                      <span class="mono-nums" data-step-val>1</span>
                      <button type="button" class="beui-step-op" data-step-delta="1" aria-label="Increase">+</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `)
        },
        {
          id: "beui-modal",
          name: "Morph modal & drawer",
          desc: "beUI Center Morph Modal and blurred Side Drawer triggers",
          tags: "beui modal dialog drawer sheet overlay morph",
          create: () => secWrap("beUI Modal & Drawer", "beui-modal", `
            <div class="bs-inner w-900">
              <div class="bs-card" data-beui="overlays">
                <h3 contenteditable="true">Morphing dialog &amp; side drawer</h3>
                <p contenteditable="true">Trigger a center-unfolding modal or a slide-in blurred side drawer directly inside the page.</p>
                <div class="bs-actions">
                  <button type="button" class="bs-btn bs-btn-primary" data-open-beui="modal" contenteditable="true">Open Center Modal</button>
                  <button type="button" class="bs-btn" data-open-beui="drawer" contenteditable="true">Open Side Drawer</button>
                </div>
                <div class="beui-overlay-backdrop" data-beui-overlay="modal" hidden>
                  <div class="beui-morph-modal">
                    <h3 contenteditable="true">Center Morph Dialog</h3>
                    <p contenteditable="true">Unfolds smoothly from the viewport center with keyboard and backdrop dismissal.</p>
                    <div class="bs-actions" style="justify-content:flex-end;">
                      <button type="button" class="bs-btn" data-close-beui>Close</button>
                      <button type="button" class="bs-btn bs-btn-primary" data-close-beui>Confirm</button>
                    </div>
                  </div>
                </div>
                <div class="beui-overlay-backdrop is-drawer" data-beui-overlay="drawer" hidden>
                  <div class="beui-side-drawer">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
                      <h3 style="margin:0;" contenteditable="true">Inspector Drawer</h3>
                      <button type="button" class="bs-btn" style="height:30px;padding:0 12px;" data-close-beui>Close</button>
                    </div>
                    <p contenteditable="true">Slide-in side panel with subtle backdrop blur for secondary workflows, filters, or cart details.</p>
                  </div>
                </div>
              </div>
            </div>
          `)
        },
        {
          id: "beui-chat",
          name: "AI Agent chat",
          desc: "beUI conversational AI bubbles, tool approval card & live prompt input",
          tags: "beui ai agent chat prompt bubbles approval tool",
          create: () => secWrap("beUI AI Agent chat", "beui-chat", `
            <div class="bs-inner w-680">
              <div class="beui-chat-shell" data-beui="chat">
                <div class="beui-chat-log">
                  <div class="beui-msg is-user"><span contenteditable="true">Generate a calm dark landing layout with a 3-column bento showcase.</span></div>
                  <div class="beui-msg is-agent">
                    <span contenteditable="true">Prepared semantic layout tokens and 12-column grid sections. Ready to apply to canvas?</span>
                    <div class="beui-approval">
                      <span class="mono-nums" style="font-size:12px;">tool: apply_layout_grid</span>
                      <div style="display:flex;gap:6px;">
                        <button type="button" class="bs-btn" style="height:28px;padding:0 10px;font-size:12px;" data-chat-approve="Denied">Deny</button>
                        <button type="button" class="bs-btn bs-btn-primary" style="height:28px;padding:0 12px;font-size:12px;" data-chat-approve="Approved">Approve</button>
                      </div>
                    </div>
                  </div>
                </div>
                <form class="beui-chat-form">
                  <input type="text" class="beui-chat-input" placeholder="Send a message to the AI agent..." aria-label="Prompt message">
                  <button type="submit" class="bs-btn bs-btn-primary" style="height:36px;padding:0 16px;">Send</button>
                </form>
              </div>
            </div>
          `)
        },
        {
          id: "beui-upload",
          name: "File upload dropzone",
          desc: "beUI animated file upload widget with live queue & remove",
          tags: "beui file upload dropzone drag drop form",
          create: () => secWrap("beUI File upload", "beui-upload", `
            <div class="bs-inner w-680">
              <div class="beui-upload-card" data-beui="upload">
                <label class="beui-upload-zone">
                  <input type="file" multiple hidden>
                  <span style="font-weight:500;color:var(--c-text);" contenteditable="true">Drop files here or click to browse</span>
                  <span style="font-size:13px;color:var(--c-text-muted);" contenteditable="true">Supports PNG, JPG, PDF, SVG, and JSON up to 25 MB</span>
                </label>
                <div class="beui-upload-list">
                  <div class="beui-upload-item"><span>brand-guidelines.pdf</span><span class="mono-nums" style="font-size:12px;color:var(--c-text-muted);">1.4 MB · Ready</span></div>
                </div>
              </div>
            </div>
          `)
        },
        {
          id: "beui-auth",
          name: "Auth sign-up card",
          desc: "beUI smooth switching Sign-In / Create Account authentication card",
          tags: "beui auth login signup form password card",
          create: () => secWrap("beUI Auth card", "beui-auth", `
            <div class="bs-inner w-680">
              <div class="bs-card beui-auth-card" data-beui="auth">
                <div class="beui-tabs-bar" style="margin-bottom:18px;">
                  <button type="button" class="beui-tab-btn is-active" data-auth-mode="signin">Sign in</button>
                  <button type="button" class="beui-tab-btn" data-auth-mode="signup">Create account</button>
                </div>
                <form class="beui-auth-form">
                  <div data-auth-name hidden style="margin-bottom:12px;">
                    <label style="display:block;font-size:13px;margin-bottom:5px;color:var(--c-text-muted);">Full name</label>
                    <input type="text" class="bs-input" placeholder="Alex Rivera">
                  </div>
                  <div style="margin-bottom:12px;">
                    <label style="display:block;font-size:13px;margin-bottom:5px;color:var(--c-text-muted);">Work email</label>
                    <input type="email" class="bs-input" required placeholder="alex@studio.com">
                  </div>
                  <div style="margin-bottom:16px;">
                    <label style="display:block;font-size:13px;margin-bottom:5px;color:var(--c-text-muted);">Password</label>
                    <input type="password" class="bs-input" required placeholder="••••••••">
                  </div>
                  <button type="submit" class="bs-btn bs-btn-primary" style="width:100%;" data-auth-submit>Continue to workspace</button>
                  <p class="beui-auth-status" style="margin:10px 0 0;font-size:13px;" hidden>Authenticated cleanly (demo preview).</p>
                </form>
              </div>
            </div>
          `)
        },
        {
          id: "beui-micro",
          name: "Micro-interactions",
          desc: "beUI Like counter, Bookmark, Follow toggle & 5-Star rating bar",
          tags: "beui micro interactions like bookmark follow star rating",
          create: () => secWrap("beUI Micro-interactions", "beui-micro", `
            <div class="bs-inner w-900">
              <div class="bs-card" data-beui="micro">
                <h3 contenteditable="true">Interactive feedback primitives</h3>
                <div class="beui-micro-row">
                  <button type="button" class="beui-micro-pill" data-micro-like="128"><span>♥</span> <span class="mono-nums" data-like-count>128</span></button>
                  <button type="button" class="beui-micro-pill" data-micro-toggle="Saved">Bookmark</button>
                  <button type="button" class="beui-micro-pill" data-micro-toggle="Following">Follow</button>
                  <div class="beui-stars" data-micro-stars="4" role="radiogroup" aria-label="Rating">
                    ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="beui-star ${n <= 4 ? "is-on" : ""}" data-star="${n}" aria-label="${n} stars">★</button>`).join("")}
                  </div>
                </div>
              </div>
            </div>
          `)
        },
        {
          id: "beui-actionbar",
          name: "Expandable action bar",
          desc: "beUI animated breadcrumbs & morphing expandable action bar",
          tags: "beui breadcrumbs expandable toolbar action bar navigation",
          create: () => secWrap("beUI Expandable bar", "beui-actionbar", `
            <div class="bs-inner w-900">
              <div class="bs-card" style="display:flex;flex-direction:column;gap:16px;" data-beui="actionbar">
                <nav class="beui-crumbs" aria-label="Breadcrumb">
                  <span contenteditable="true">Workspace</span><span>/</span>
                  <span contenteditable="true">Design System</span><span>/</span>
                  <span style="color:var(--c-text);" contenteditable="true">Motion Kit</span>
                </nav>
                <div class="beui-expand-bar">
                  <button type="button" class="beui-expand-item is-open" data-exp-item><span class="beui-exp-dot"></span><span class="beui-exp-lbl" contenteditable="true">Overview</span></button>
                  <button type="button" class="beui-expand-item" data-exp-item><span class="beui-exp-dot"></span><span class="beui-exp-lbl" contenteditable="true">Analytics</span></button>
                  <button type="button" class="beui-expand-item" data-exp-item><span class="beui-exp-dot"></span><span class="beui-exp-lbl" contenteditable="true">Settings</span></button>
                  <button type="button" class="beui-expand-item" data-exp-item><span class="beui-exp-dot"></span><span class="beui-exp-lbl" contenteditable="true">Deploy</span></button>
                </div>
              </div>
            </div>
          `)
        },
        {
          id: "beui-wallet",
          name: "Wallet pass cards",
          desc: "beUI layered membership & pass cards that fan open on click",
          tags: "beui wallet pass cards credit membership stack",
          create: () => secWrap("beUI Wallet passes", "beui-wallet", `
            <div class="bs-inner w-680">
              <div class="beui-wallet" data-beui="wallet">
                <div class="beui-pass" style="background:linear-gradient(135deg,#1f2025,#121316);color:#e4e4e7;">
                  <div style="display:flex;justify-content:space-between;"><span contenteditable="true">Studio Pass</span><span class="mono-nums">01</span></div>
                  <div style="margin-top:34px;font-family:var(--c-font-mono);font-size:13px;" contenteditable="true">MEMBER · 4820 9104</div>
                </div>
                <div class="beui-pass" style="background:linear-gradient(135deg,#252d2a,#151c19);color:#dce7df;">
                  <div style="display:flex;justify-content:space-between;"><span contenteditable="true">Archive Access</span><span class="mono-nums">02</span></div>
                  <div style="margin-top:34px;font-family:var(--c-font-mono);font-size:13px;" contenteditable="true">KEY · 9012 3381</div>
                </div>
                <div class="beui-pass" style="background:linear-gradient(135deg,#282420,#171411);color:#e8e2d8;">
                  <div style="display:flex;justify-content:space-between;"><span contenteditable="true">Gallery VIP</span><span class="mono-nums">03</span></div>
                  <div style="margin-top:34px;font-family:var(--c-font-mono);font-size:13px;" contenteditable="true">TIER · FOUNDING</div>
                </div>
              </div>
            </div>
          `)
        },
        {
          id: "beui-mines",
          name: "Interactive Mines grid",
          desc: "beUI playable 5x5 tile-reveal micro-game widget",
          tags: "beui game mines interactive grid widget casino",
          create: () => secWrap("beUI Mines widget", "beui-mines", `
            <div class="bs-inner w-680">
              <div class="bs-card" data-beui="mines" style="max-width:360px;margin:0 auto;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
                  <div><h3 style="margin:0;" contenteditable="true">Tile Reveal</h3><span class="mono-nums" style="font-size:12px;color:var(--c-text-muted);" data-mines-score>Safe: 0</span></div>
                  <button type="button" class="bs-btn" style="height:30px;padding:0 12px;font-size:12px;" data-mines-reset>Reset</button>
                </div>
                <div class="beui-mines-grid">
                  ${Array.from({ length: 16 }, (_, i) => `<button type="button" class="beui-mine-tile" data-tile="${i}" aria-label="Tile ${i + 1}"></button>`).join("")}
                </div>
              </div>
            </div>
          `)
        }
      ]
    }
  ];

  BS.findBlockById = function (id) {
    for (const cat of BS.TOOL_CATEGORIES) {
      const found = cat.items.find((i) => i.id === id);
      if (found) return found;
    }
    return null;
  };
})();

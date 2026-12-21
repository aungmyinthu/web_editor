/* ==========================================================================
   beStudio Pro: 8 Curated Creative & Normal Website Templates (Non-Bento)
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});

  function sec(label, type, html, extraClass = "", tag = "section") {
    const id = BS.uid("sec");
    const cls = extraClass ? `bs-section ${extraClass}` : "bs-section";
    return `<${tag} class="${cls}" data-sec-id="${id}" data-sec-type="${type}" data-sec-label="${BS.esc(label)}">${html}</${tag}>`;
  }

  function svgProductUi() {
    return `<svg viewBox="0 0 960 540" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Meridian product workspace overview">
      <rect width="960" height="540" fill="#111114"/>
      <rect x="24" y="24" width="912" height="492" rx="16" stroke="#2a2a32" stroke-width="1.5" fill="#16161b"/>
      <rect x="24" y="24" width="912" height="44" rx="16" fill="#1b1b22"/>
      <circle cx="50" cy="46" r="5" fill="#3a3a45"/>
      <circle cx="68" cy="46" r="5" fill="#3a3a45"/>
      <circle cx="86" cy="46" r="5" fill="#3a3a45"/>
      <rect x="380" y="38" width="200" height="16" rx="8" fill="#25252e"/>
      <rect x="44" y="88" width="180" height="408" rx="12" fill="#121216" stroke="#24242c"/>
      <rect x="60" y="110" width="110" height="10" rx="5" fill="#f4f4f6" fill-opacity="0.65"/>
      <rect x="60" y="136" width="142" height="28" rx="8" fill="#23232c"/>
      <rect x="60" y="174" width="124" height="10" rx="5" fill="#9b9ba6" fill-opacity="0.35"/>
      <rect x="60" y="198" width="134" height="10" rx="5" fill="#9b9ba6" fill-opacity="0.35"/>
      <rect x="60" y="222" width="100" height="10" rx="5" fill="#9b9ba6" fill-opacity="0.35"/>
      <rect x="244" y="88" width="672" height="184" rx="12" fill="#121216" stroke="#24242c"/>
      <path d="M272 232 C340 165, 420 210, 496 154 C570 100, 660 180, 740 132 C810 92, 855 128, 888 112" stroke="#f4f4f6" stroke-width="2" fill="none"/>
      <path d="M272 232 C340 165, 420 210, 496 154 C570 100, 660 180, 740 132 C810 92, 855 128, 888 112 V252 H272 Z" fill="#f4f4f6" fill-opacity="0.06"/>
      <rect x="244" y="292" width="326" height="204" rx="12" fill="#121216" stroke="#24242c"/>
      <rect x="590" y="292" width="326" height="204" rx="12" fill="#121216" stroke="#24242c"/>
      <rect x="268" y="320" width="120" height="12" rx="6" fill="#f4f4f6" fill-opacity="0.7"/>
      <rect x="268" y="348" width="260" height="8" rx="4" fill="#9b9ba6" fill-opacity="0.3"/>
      <rect x="268" y="368" width="220" height="8" rx="4" fill="#9b9ba6" fill-opacity="0.3"/>
      <rect x="268" y="424" width="110" height="32" rx="16" fill="#f4f4f6"/>
      <rect x="614" y="320" width="140" height="12" rx="6" fill="#f4f4f6" fill-opacity="0.7"/>
      <rect x="614" y="352" width="278" height="12" rx="6" fill="#25252e"/>
      <rect x="614" y="352" width="210" height="12" rx="6" fill="#f4f4f6" fill-opacity="0.55"/>
      <rect x="614" y="384" width="278" height="12" rx="6" fill="#25252e"/>
      <rect x="614" y="384" width="154" height="12" rx="6" fill="#f4f4f6" fill-opacity="0.35"/>
      <rect x="614" y="416" width="278" height="12" rx="6" fill="#25252e"/>
      <rect x="614" y="416" width="242" height="12" rx="6" fill="#f4f4f6" fill-opacity="0.45"/>
    </svg>`;
  }

  function svgArchitecture(title, tone = "#e5e3dc") {
    return `<svg viewBox="0 0 800 500" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${BS.esc(title)}">
      <rect width="800" height="500" fill="${tone}"/>
      <rect x="88" y="96" width="380" height="310" fill="#1a1a1c" fill-opacity="0.08" stroke="#1a1a1c" stroke-opacity="0.22"/>
      <rect x="330" y="148" width="382" height="258" fill="#ffffff" fill-opacity="0.6" stroke="#1a1a1c" stroke-opacity="0.24"/>
      <line x1="88" y1="406" x2="712" y2="406" stroke="#1a1a1c" stroke-opacity="0.4" stroke-width="1.5"/>
      <line x1="468" y1="96" x2="468" y2="406" stroke="#1a1a1c" stroke-opacity="0.2"/>
      <circle cx="628" cy="112" r="24" stroke="#1a1a1c" stroke-opacity="0.3"/>
    </svg>`;
  }

  function svgHardware() {
    return `<svg viewBox="0 0 800 450" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kinetic acoustic monitor">
      <rect width="800" height="450" fill="#101114"/>
      <rect x="140" y="64" width="520" height="322" rx="28" fill="#181a1f" stroke="#2f323b" stroke-width="1.5"/>
      <circle cx="310" cy="225" r="96" fill="#121317" stroke="#3c404b" stroke-width="1.5"/>
      <circle cx="310" cy="225" r="44" fill="#1e2027" stroke="#5a5f6f"/>
      <circle cx="536" cy="176" r="42" fill="#121317" stroke="#3c404b"/>
      <rect x="494" y="254" width="86" height="10" rx="5" fill="#f4f4f6" fill-opacity="0.7"/>
      <rect x="494" y="278" width="58" height="8" rx="4" fill="#9b9ba6" fill-opacity="0.35"/>
    </svg>`;
  }

  BS.TEMPLATES = [
    {
      id: "saas-landing",
      name: "SaaS landing page",
      theme: "dark",
      look: "monochrome-dark",
      desc: "Sticky navbar, centered hero with 16:9 product frame, 3-column features, workflow split, pricing with billing toggle, FAQ, inverted CTA, and footer.",
      build: () => [
        sec("Navigation bar", "navbar", `
          <div class="bs-inner bs-nav-row">
            <a href="#top" class="bs-brand" contenteditable="true">Meridian Cloud</a>
            <div class="bs-nav-links">
              <a href="#features" contenteditable="true">Features</a>
              <a href="#workflow" contenteditable="true">Workflow</a>
              <a href="#pricing" contenteditable="true">Pricing</a>
              <a href="#faq" contenteditable="true">Questions</a>
              <a href="#cta" class="bs-btn bs-btn-primary" contenteditable="true" data-magnetic="0.2">Start free trial</a>
            </div>
          </div>
        `, "bs-nav", "header"),

        sec("Hero stage", "hero", `
          <div class="bs-inner w-900" style="text-align:center;">
            <div class="bs-pill"><span class="bs-pill-dot"></span><span contenteditable="true">Meridian 3.4: Sub-20ms global deploys</span></div>
            <h1 contenteditable="true">Calm infrastructure for teams that ship daily</h1>
            <p style="max-width:56ch;margin:0 auto;" contenteditable="true">Monitor builds, inspect telemetry, and promote releases from one unified surface without noisy dashboards or bloated client bundles.</p>
            <div class="bs-actions" style="justify-content:center;">
              <a href="#pricing" class="bs-btn bs-btn-primary" contenteditable="true" data-magnetic="0.22">Deploy your workspace</a>
              <a href="#workflow" class="bs-btn" contenteditable="true">Inspect architecture</a>
            </div>
          </div>
          <div class="bs-inner" style="margin-top:44px;">
            <div class="bs-media-box" data-cursor="Explore">${svgProductUi()}</div>
          </div>
        `),

        sec("Feature row", "features", `
          <div class="bs-inner" id="features">
            <div style="max-width:560px;margin-bottom:32px;">
              <h2 contenteditable="true">Built for clarity under load</h2>
              <p contenteditable="true">Three core pillars replace fragile plugin chains with deterministic tooling.</p>
            </div>
            <div class="bs-grid-3">
              <div class="bs-card">
                <h3 contenteditable="true">Deterministic builds</h3>
                <p contenteditable="true">Content-addressed artifacts guarantee the exact bundle you verify in staging runs in production.</p>
              </div>
              <div class="bs-card">
                <h3 contenteditable="true">Instant rollbacks</h3>
                <p contenteditable="true">Every deployment keeps an immutable pointer so reverting a regression takes under one second.</p>
              </div>
              <div class="bs-card">
                <h3 contenteditable="true">Readable telemetry</h3>
                <p contenteditable="true">Tabular metrics surface latency spikes and error budgets without hunting through nested graphs.</p>
              </div>
            </div>
          </div>
        `, "is-surface"),

        sec("Workflow spotlight", "split", `
          <div class="bs-inner bs-split bs-split-60-40" id="workflow">
            <div>
              <h2 contenteditable="true">Preview every branch at real device widths</h2>
              <p contenteditable="true">Every pull request provisions an isolated preview URL paired with automated contrast checks and Core Web Vitals snapshots.</p>
              <div class="bs-actions">
                <a href="#pricing" class="bs-btn" contenteditable="true">View release notes</a>
              </div>
            </div>
            <div class="bs-code-card" data-interactive="copy-code">
              <div class="bs-code-head">
                <span contenteditable="true">meridian.json</span>
                <button type="button" class="bs-btn" style="height:28px;padding:0 12px;font-size:12px;" data-copy-trigger>Copy code</button>
              </div>
              <pre class="bs-code-pre"><code contenteditable="true">{
  "region": "global-edge",
  "immutable": true,
  "checks": ["wcag-aa", "lcp-budget"]
}</code></pre>
            </div>
          </div>
        `),

        sec("Pricing table", "pricing", `
          <div class="bs-inner" id="pricing" data-interactive="pricing">
            <div style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:28px;">
              <div>
                <h2 contenteditable="true">Straightforward pricing</h2>
                <p contenteditable="true">Start free, then scale seats and edge bandwidth as your team grows.</p>
              </div>
              <div class="bs-billing-bar" role="group" aria-label="Billing interval">
                <button type="button" class="bs-billing-btn is-active" data-billing="monthly">Monthly</button>
                <button type="button" class="bs-billing-btn" data-billing="yearly">Yearly (save 20%)</button>
              </div>
            </div>
            <div class="bs-grid-3">
              <div class="bs-card">
                <h3 contenteditable="true">Solo</h3>
                <p contenteditable="true">Personal sites and side projects.</p>
                <div class="bs-price-val"><span data-price-monthly="$18" data-price-yearly="$14">$18</span> <span class="bs-price-unit">/mo</span></div>
                <ul class="bs-check-list">
                  <li contenteditable="true">Unlimited preview branches</li>
                  <li contenteditable="true">100 GB global edge transfer</li>
                  <li contenteditable="true">Automated SSL certificates</li>
                </ul>
                <a href="#cta" class="bs-btn" style="width:100%;" contenteditable="true">Choose Solo</a>
              </div>
              <div class="bs-card" style="border-color:var(--c-primary);">
                <h3 contenteditable="true">Team</h3>
                <p contenteditable="true">Product engineering teams shipping daily.</p>
                <div class="bs-price-val"><span data-price-monthly="$59" data-price-yearly="$47">$59</span> <span class="bs-price-unit">/mo</span></div>
                <ul class="bs-check-list">
                  <li contenteditable="true">1 TB global edge transfer</li>
                  <li contenteditable="true">Instant branch rollbacks</li>
                  <li contenteditable="true">Live WCAG &amp; performance gates</li>
                </ul>
                <a href="#cta" class="bs-btn bs-btn-primary" style="width:100%;" contenteditable="true" data-magnetic="0.2">Choose Team</a>
              </div>
              <div class="bs-card">
                <h3 contenteditable="true">Enterprise</h3>
                <p contenteditable="true">Custom compliance and dedicated edge nodes.</p>
                <div class="bs-price-val"><span data-price-monthly="$199" data-price-yearly="$159">$199</span> <span class="bs-price-unit">/mo</span></div>
                <ul class="bs-check-list">
                  <li contenteditable="true">SAML SSO &amp; audit logs</li>
                  <li contenteditable="true">99.99% uptime SLA</li>
                  <li contenteditable="true">Dedicated solutions engineer</li>
                </ul>
                <a href="#cta" class="bs-btn" style="width:100%;" contenteditable="true">Contact sales</a>
              </div>
            </div>
          </div>
        `, "is-surface"),

        sec("Accordion FAQ", "faq", `
          <div class="bs-inner w-900" id="faq">
            <h2 contenteditable="true">Common questions</h2>
            <div class="bs-faq-list" data-interactive="faq">
              <details class="bs-faq-item" open>
                <summary contenteditable="true">Can we migrate existing static sites without code changes?</summary>
                <div class="bs-faq-body" contenteditable="true">Yes. Point Meridian at your repository or upload a ZIP bundle and your site is live across 42 edge regions in seconds.</div>
              </details>
              <details class="bs-faq-item">
                <summary contenteditable="true">How are rollbacks handled during incidents?</summary>
                <div class="bs-faq-body" contenteditable="true">Every build is immutable. Clicking restore switches the edge router atomically with zero rebuild wait time.</div>
              </details>
              <details class="bs-faq-item">
                <summary contenteditable="true">Do you lock us into proprietary runtime APIs?</summary>
                <div class="bs-faq-body" contenteditable="true">Never. Everything runs on standard web APIs so you can export or self-host anytime.</div>
              </details>
            </div>
          </div>
        `),

        sec("Call-to-action banner", "cta", `
          <div class="bs-inner w-900" id="cta" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:20px;">
            <div>
              <h2 style="margin-bottom:6px;" contenteditable="true">Ship your next release with Meridian</h2>
              <p style="margin:0;" contenteditable="true">Fourteen-day trial with full team access. No credit card required.</p>
            </div>
            <a href="#top" class="bs-btn bs-btn-inverted" contenteditable="true" data-magnetic="0.22">Create workspace</a>
          </div>
        `, "is-inverted"),

        sec("Footer", "footer", `
          <div class="bs-inner bs-footer-grid">
            <div>
              <div class="bs-brand" contenteditable="true">Meridian Cloud</div>
              <p style="margin-top:10px;font-size:14px;" contenteditable="true">Calm, deterministic infrastructure crafted in Zurich and Seattle.</p>
            </div>
            <div>
              <h3 style="font-size:14px;margin-bottom:10px;" contenteditable="true">Platform</h3>
              <ul class="bs-footer-links">
                <li><a href="#features" contenteditable="true">Edge network</a></li>
                <li><a href="#workflow" contenteditable="true">Previews</a></li>
                <li><a href="#pricing" contenteditable="true">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h3 style="font-size:14px;margin-bottom:10px;" contenteditable="true">Resources</h3>
              <ul class="bs-footer-links">
                <li><a href="#faq" contenteditable="true">Documentation</a></li>
                <li><a href="#faq" contenteditable="true">Changelog</a></li>
                <li><a href="#faq" contenteditable="true">Status</a></li>
              </ul>
            </div>
            <div>
              <h3 style="font-size:14px;margin-bottom:10px;" contenteditable="true">Legal</h3>
              <ul class="bs-footer-links">
                <li><a href="#top" contenteditable="true">Privacy policy</a></li>
                <li><a href="#top" contenteditable="true">Terms of service</a></li>
              </ul>
            </div>
          </div>
        `, "bs-footer", "footer")
      ].join("\n")
    },

    {
      id: "architecture-studio",
      name: "Architecture & spatial studio",
      theme: "light",
      look: "paper-light",
      desc: "Minimal header, asymmetric hero, numbered project index (01-04), 65ch studio philosophy, press & awards table, and colophon footer.",
      build: () => [
        sec("Minimal header", "navbar", `
          <div class="bs-inner bs-nav-row">
            <a href="#top" class="bs-brand" contenteditable="true">Keller &amp; Lind Architects</a>
            <div class="bs-nav-links">
              <a href="#index" contenteditable="true">Selected works</a>
              <a href="#philosophy" contenteditable="true">Practice</a>
              <a href="#awards" contenteditable="true">Recognition</a>
              <a href="#contact" contenteditable="true">Contact</a>
            </div>
          </div>
        `, "bs-nav", "header"),

        sec("Asymmetric hero", "hero", `
          <div class="bs-inner bs-split bs-split-40-60">
            <div>
              <h1 contenteditable="true">Quiet spaces shaped by daylight and timber</h1>
              <p contenteditable="true">An architectural practice in Basel designing cultural pavilions, civic libraries, and adaptive residential structures.</p>
              <div class="bs-actions">
                <a href="#index" class="bs-btn bs-btn-primary" contenteditable="true">View project index</a>
              </div>
            </div>
            <div class="bs-media-box" style="aspect-ratio:4/3;" data-cursor="View">${svgArchitecture("Nordic Pavilion Elevation")}</div>
          </div>
        `),

        sec("Numbered project index", "index", `
          <div class="bs-inner" id="index">
            <h2 contenteditable="true">Selected works (2022 - 2026)</h2>
            <div class="bs-index-row">
              <span class="bs-index-num">01</span>
              <strong style="font-weight:500;" contenteditable="true">Aarau Civic Library</strong>
              <span style="color:var(--c-text-muted);" contenteditable="true">Public &amp; Cultural, Switzerland</span>
              <span class="bs-index-num" contenteditable="true">2026</span>
            </div>
            <div class="bs-index-row">
              <span class="bs-index-num">02</span>
              <strong style="font-weight:500;" contenteditable="true">House by the Limestone Quarry</strong>
              <span style="color:var(--c-text-muted);" contenteditable="true">Private Residence, Austria</span>
              <span class="bs-index-num" contenteditable="true">2025</span>
            </div>
            <div class="bs-index-row">
              <span class="bs-index-num">03</span>
              <strong style="font-weight:500;" contenteditable="true">Botanical Conservatory Annex</strong>
              <span style="color:var(--c-text-muted);" contenteditable="true">Exhibition Timber Hall, Germany</span>
              <span class="bs-index-num" contenteditable="true">2024</span>
            </div>
            <div class="bs-index-row">
              <span class="bs-index-num">04</span>
              <strong style="font-weight:500;" contenteditable="true">Kunsthalle Courtyard Renovation</strong>
              <span style="color:var(--c-text-muted);" contenteditable="true">Adaptive Reuse, Basel</span>
              <span class="bs-index-num" contenteditable="true">2023</span>
            </div>
          </div>
        `, "is-surface"),

        sec("Studio philosophy", "essay", `
          <div class="bs-inner bs-essay" id="philosophy">
            <h2 contenteditable="true">Material honesty and structural calm</h2>
            <p contenteditable="true">We begin every commission by studying the site across four seasons: wind corridors, low winter sun angles, and local stone or timber craft traditions. Buildings should age gracefully without demanding constant mechanical compensation.</p>
            <p contenteditable="true">By keeping load-bearing structures legible and proportions human-scaled, each room invites stillness rather than spectacle.</p>
          </div>
        `, "", "article"),

        sec("Press & awards table", "table", `
          <div class="bs-inner w-900" id="awards">
            <h2 contenteditable="true">Press &amp; recognition</h2>
            <div class="table-scroll">
              <table class="bs-table" data-interactive="sortable-table">
                <thead>
                  <tr><th data-sort-col="0">Year</th><th data-sort-col="1">Award / Publication</th><th data-sort-col="2">Project</th></tr>
                </thead>
                <tbody>
                  <tr><td class="mono-nums">2026</td><td>Swiss Architectural Prize Shortlist</td><td>Aarau Civic Library</td></tr>
                  <tr><td class="mono-nums">2025</td><td>Detail Magazine Monograph</td><td>Limestone Quarry House</td></tr>
                  <tr><td class="mono-nums">2024</td><td>European Timber Structure Award</td><td>Botanical Conservatory Annex</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        `, "is-surface"),

        sec("Colophon footer", "footer", `
          <div class="bs-inner bs-nav-row" id="contact">
            <div>
              <div class="bs-brand" contenteditable="true">Keller &amp; Lind Architects</div>
              <p style="font-size:13.5px;margin-top:4px;" contenteditable="true">St. Alban-Vorstadt 42, 4052 Basel</p>
            </div>
            <div style="font-size:14px;color:var(--c-text-muted);" contenteditable="true">studio@kellerlind.ch</div>
          </div>
        `, "bs-footer", "footer")
      ].join("\n")
    },

    {
      id: "kinetic-launch",
      name: "Kinetic product launch",
      theme: "dark",
      look: "monochrome-dark",
      desc: "Floating pill nav, display hero with release badge and rolling metrics strip, before/after compare, technical specs table, pre-order CTA, and footer.",
      build: () => [
        sec("Floating pill nav", "navbar", `
          <div class="bs-inner bs-nav-row">
            <a href="#top" class="bs-brand" contenteditable="true">Auralis One</a>
            <div class="bs-nav-links">
              <a href="#metrics" contenteditable="true">Acoustics</a>
              <a href="#compare" contenteditable="true">Calibration</a>
              <a href="#specs" contenteditable="true">Specs</a>
              <a href="#order" class="bs-btn bs-btn-primary" contenteditable="true" data-magnetic="0.24">Reserve Batch 02</a>
            </div>
          </div>
        `, "bs-nav", "header"),

        sec("Display hero", "hero", `
          <div class="bs-inner" style="text-align:center;">
            <div class="bs-pill"><span class="bs-pill-dot"></span><span contenteditable="true">Batch 02 shipping October 2026</span></div>
            <h1 contenteditable="true">Reference acoustics, machined from solid aluminum</h1>
            <p style="max-width:54ch;margin:0 auto 32px;" contenteditable="true">A near-field studio monitor engineered with zero internal resonance and real-time room calibration.</p>
            <div class="bs-media-box" style="max-width:860px;margin:0 auto;" data-cursor="Inspect">${svgHardware()}</div>
          </div>
        `),

        sec("Rolling metrics strip", "metrics", `
          <div class="bs-inner bs-metrics-row" id="metrics" data-interactive="counters">
            <div class="bs-card"><div class="bs-metric-val" data-counter="32" data-suffix="Hz">32Hz</div><div class="bs-metric-label" contenteditable="true">Low-end extension</div></div>
            <div class="bs-card"><div class="bs-metric-val" data-counter="0.02" data-suffix="%">0.02%</div><div class="bs-metric-label" contenteditable="true">Harmonic distortion</div></div>
            <div class="bs-card"><div class="bs-metric-val" data-counter="114" data-suffix="dB">114dB</div><div class="bs-metric-label" contenteditable="true">Peak SPL output</div></div>
            <div class="bs-card"><div class="bs-metric-val" data-counter="6.8" data-suffix="kg">6.8kg</div><div class="bs-metric-label" contenteditable="true">Milled enclosure mass</div></div>
          </div>
        `, "is-surface"),

        sec("Before / after compare", "compare", `
          <div class="bs-inner w-900" id="compare">
            <h2 contenteditable="true">Room correction comparison</h2>
            <p contenteditable="true">Drag to compare untreated desk reflection against Auralis adaptive phase alignment.</p>
            <div class="bs-compare" data-interactive="compare" style="--compare-pos:52%;">
              <div class="bs-compare-layer" style="background:linear-gradient(135deg,#18181d,#2b2525);display:flex;align-items:center;justify-content:center;color:#c4c4ce;">
                <span style="font-family:var(--c-font-mono);font-size:14px;">Untreated room (+/- 8.4 dB variance)</span>
              </div>
              <div class="bs-compare-layer bs-compare-after" style="background:linear-gradient(135deg,#111816,#1b302a);display:flex;align-items:center;justify-content:center;color:#f4f4f6;">
                <span style="font-family:var(--c-font-mono);font-size:14px;">Auralis DSP calibrated (+/- 1.1 dB flat)</span>
              </div>
              <div class="bs-compare-divider"></div>
              <input type="range" class="bs-compare-range" min="0" max="100" value="52" aria-label="Compare untreated and calibrated acoustics">
            </div>
          </div>
        `),

        sec("Technical specifications", "table", `
          <div class="bs-inner w-900" id="specs">
            <h2 contenteditable="true">Technical specifications</h2>
            <div class="table-scroll">
              <table class="bs-table">
                <tbody>
                  <tr><td>Enclosure</td><td>CNC-milled 6061 anodized aluminum</td></tr>
                  <tr><td>Amplification</td><td>Dual 180W Class-D bi-amplified stages</td></tr>
                  <tr><td>Inputs</td><td>Balanced XLR, AES/EBU digital, USB-C 32-bit</td></tr>
                  <tr><td>Dimensions</td><td class="mono-nums">284 x 186 x 212 mm</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        `, "is-surface"),

        sec("Pre-order CTA", "cta", `
          <div class="bs-inner w-900" id="order" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:20px;">
            <div>
              <h2 style="margin-bottom:6px;" contenteditable="true">Reserve Auralis One ($1,490 pair)</h2>
              <p style="margin:0;" contenteditable="true">Fully refundable deposit. Five-year hardware warranty included.</p>
            </div>
            <a href="#top" class="bs-btn bs-btn-inverted" contenteditable="true" data-magnetic="0.22">Reserve now</a>
          </div>
        `, "is-inverted"),

        sec("Minimal footer", "footer", `
          <div class="bs-inner bs-nav-row">
            <span class="bs-brand" contenteditable="true">Auralis Acoustics</span>
            <span style="font-size:13.5px;color:var(--c-text-muted);" contenteditable="true">Designed in Copenhagen. Built to endure.</span>
          </div>
        `, "bs-footer", "footer")
      ].join("\n")
    },

    {
      id: "editorial-monograph",
      name: "Editorial monograph / magazine",
      theme: "light",
      look: "warm-editorial",
      desc: "Masthead header, featured essay cover, 2-column reading layout with sticky sidebar, pull quote band, related essays, newsletter dispatch, and footer.",
      build: () => [
        sec("Masthead header", "navbar", `
          <div class="bs-inner bs-nav-row">
            <a href="#top" class="bs-brand" contenteditable="true">The Monograph Review</a>
            <div class="bs-nav-links">
              <a href="#essay" contenteditable="true">Essays</a>
              <a href="#related" contenteditable="true">Archive</a>
              <a href="#dispatch" contenteditable="true">Subscribe</a>
            </div>
          </div>
        `, "bs-nav", "header"),

        sec("Featured cover", "hero", `
          <div class="bs-inner w-900">
            <div class="bs-pill"><span contenteditable="true">Issue 18: Slow Digital Publishing</span></div>
            <h1 contenteditable="true">Why calm reading environments outlast algorithmic feeds</h1>
            <p style="font-size:18px;max-width:60ch;" contenteditable="true">An inquiry into typographic proportion, generous margins, and the quiet resilience of static hypertext on the modern web.</p>
            <div class="bs-media-box" style="margin-top:28px;">${svgArchitecture("Monograph Cover Study", "#ebe4d7")}</div>
          </div>
        `),

        sec("Two-column reading layout", "essay", `
          <div class="bs-inner bs-split bs-split-40-60" id="essay" style="align-items:start;">
            <aside class="bs-card" style="position:sticky;top:24px;">
              <h2 style="font-size:18px;" contenteditable="true">In this issue</h2>
              <p style="font-size:14px;" contenteditable="true">Written by Clara Bergstrom. Estimated reading time: 8 minutes.</p>
              <ul class="bs-footer-links">
                <li><a href="#essay" contenteditable="true">1. Measure and rhythm</a></li>
                <li><a href="#quote" contenteditable="true">2. Designing for attention</a></li>
                <li><a href="#related" contenteditable="true">3. Archival longevity</a></li>
              </ul>
            </aside>
            <article class="bs-essay" style="margin:0;">
              <h2 contenteditable="true">Measure, cadence, and visual rest</h2>
              <p contenteditable="true">Book designers solved the problem of sustained reading centuries ago. Margins frame the text block so the eye knows where to land and where to rest. Line lengths hovering near sixty-five characters prevent readers from losing their place during the return sweep.</p>
              <p contenteditable="true">When web pages abandon those fundamentals in favor of dense widget grids, comprehension drops. Returning to clear hierarchy, restrained font weights, and unhurried whitespace restores reading as a pleasure rather than a chore.</p>
            </article>
          </div>
        `, "is-surface"),

        sec("Pull quote band", "quote", `
          <div class="bs-inner w-900" id="quote">
            <blockquote class="bs-quote-block" style="margin:0;">
              <p class="bs-quote-text" contenteditable="true">"A page that respects a reader's pace communicates authority before the first argument is even complete."</p>
              <footer style="font-size:14px;color:var(--c-text-muted);" contenteditable="true">Clara Bergstrom, Issue 18</footer>
            </blockquote>
          </div>
        `),

        sec("Related essays", "index", `
          <div class="bs-inner w-900" id="related">
            <h2 contenteditable="true">Further reading from the archive</h2>
            <div class="bs-index-row">
              <span class="bs-index-num">No. 17</span>
              <strong style="font-weight:500;" contenteditable="true">Swiss Grid Systems Revisited</strong>
              <span style="color:var(--c-text-muted);" contenteditable="true">Martin Vetter</span>
              <span class="bs-index-num">6 min</span>
            </div>
            <div class="bs-index-row">
              <span class="bs-index-num">No. 16</span>
              <strong style="font-weight:500;" contenteditable="true">Software That Still Opens in Twenty Years</strong>
              <span style="color:var(--c-text-muted);" contenteditable="true">Nadia Okafor</span>
              <span class="bs-index-num">9 min</span>
            </div>
          </div>
        `, "is-surface"),

        sec("Newsletter dispatch", "form", `
          <div class="bs-inner bs-split" id="dispatch">
            <div>
              <h2 contenteditable="true">Monthly editorial dispatch</h2>
              <p contenteditable="true">One long-form essay delivered on the first Sunday of each month. Zero tracking pixels.</p>
            </div>
            <form class="bs-form" data-interactive="form">
              <input type="email" class="bs-input" name="email" placeholder="reader@domain.com" required aria-label="Email address">
              <div><button type="submit" class="bs-btn bs-btn-primary">Subscribe to dispatch</button></div>
              <div class="bs-form-status" hidden>You are subscribed to the next monthly issue.</div>
            </form>
          </div>
        `),

        sec("Footer", "footer", `
          <div class="bs-inner bs-nav-row">
            <span class="bs-brand" contenteditable="true">The Monograph Review</span>
            <span style="font-size:13.5px;color:var(--c-text-muted);" contenteditable="true">Published independently since 2021.</span>
          </div>
        `, "bs-footer", "footer")
      ].join("\n")
    },

    {
      id: "personal-portfolio",
      name: "Personal portfolio & case study",
      theme: "dark",
      look: "monochrome-dark",
      desc: "Minimal nav, left-aligned intro hero with availability pill, alternating case study splits, chronological experience timeline, and direct contact footer.",
      build: () => [
        sec("Minimal nav", "navbar", `
          <div class="bs-inner bs-nav-row">
            <a href="#top" class="bs-brand" contenteditable="true">Devon Park</a>
            <div class="bs-nav-links">
              <a href="#work" contenteditable="true">Case studies</a>
              <a href="#experience" contenteditable="true">Experience</a>
              <a href="#contact" contenteditable="true">Contact</a>
            </div>
          </div>
        `, "bs-nav", "header"),

        sec("Intro hero", "hero", `
          <div class="bs-inner w-900">
            <div class="bs-pill"><span class="bs-pill-dot"></span><span contenteditable="true">Available for Q4 design engineering engagements</span></div>
            <h1 contenteditable="true">Design engineer focused on developer tools and design systems</h1>
            <p style="max-width:58ch;" contenteditable="true">I bridge interface architecture and production frontend code, helping product teams ship tactile, accessible web software.</p>
            <div class="bs-actions">
              <a href="#work" class="bs-btn bs-btn-primary" contenteditable="true" data-magnetic="0.2">Read case studies</a>
              <a href="#contact" class="bs-btn" contenteditable="true">Email directly</a>
            </div>
          </div>
        `),

        sec("Case study 01", "split", `
          <div class="bs-inner bs-split" id="work">
            <div>
              <span class="bs-index-num">Case study 01</span>
              <h2 style="margin-top:8px;" contenteditable="true">Linear-inspired telemetry workbench</h2>
              <p contenteditable="true">Redesigned log filtering, keyboard command palettes, and virtualized trace views, cutting median investigation time by 42%.</p>
              <div class="bs-actions"><a href="#contact" class="bs-btn" contenteditable="true">View architecture notes</a></div>
            </div>
            <div class="bs-media-box" data-cursor="Case 01">${svgProductUi()}</div>
          </div>
        `, "is-surface"),

        sec("Case study 02", "split", `
          <div class="bs-inner bs-split">
            <div class="bs-media-box" data-cursor="Case 02">${svgHardware()}</div>
            <div>
              <span class="bs-index-num">Case study 02</span>
              <h2 style="margin-top:8px;" contenteditable="true">Acoustic calibration web companion</h2>
              <p contenteditable="true">Built a zero-dependency Web Audio and WebUSB desktop companion for studio monitor calibration and firmware updates.</p>
              <div class="bs-actions"><a href="#contact" class="bs-btn" contenteditable="true">Read writeup</a></div>
            </div>
          </div>
        `),

        sec("Experience timeline", "timeline", `
          <div class="bs-inner w-900" id="experience">
            <h2 contenteditable="true">Experience</h2>
            <div class="bs-timeline">
              <div class="bs-timeline-row">
                <div class="bs-timeline-date" contenteditable="true">2024 - Present</div>
                <div>
                  <h3 contenteditable="true">Principal Design Engineer, Independent</h3>
                  <p contenteditable="true">Partnering with seed through Series B infrastructure and creative tool startups.</p>
                </div>
              </div>
              <div class="bs-timeline-row">
                <div class="bs-timeline-date" contenteditable="true">2021 - 2024</div>
                <div>
                  <h3 contenteditable="true">Staff Frontend Engineer, Northline</h3>
                  <p contenteditable="true">Led the core component library, keyboard navigation standards, and performance budgets.</p>
                </div>
              </div>
            </div>
          </div>
        `, "is-surface"),

        sec("Contact footer", "footer", `
          <div class="bs-inner bs-nav-row" id="contact">
            <div>
              <h2 style="font-size:20px;margin-bottom:4px;" contenteditable="true">Let us build something thoughtful</h2>
              <p style="margin:0;font-size:14px;" contenteditable="true">hello@devonpark.studio</p>
            </div>
            <a href="#top" class="bs-btn bs-btn-primary" contenteditable="true">Book intro call</a>
          </div>
        `, "bs-footer", "footer")
      ].join("\n")
    },

    {
      id: "event-conference",
      name: "Event & conference microsite",
      theme: "dark",
      look: "forest-ink",
      desc: "Header with date/location, typographic poster hero, multi-track schedule tabs, speaker roster grid, venue FAQ, ticket tiers, and footer.",
      build: () => [
        sec("Event header", "navbar", `
          <div class="bs-inner bs-nav-row">
            <a href="#top" class="bs-brand" contenteditable="true">Craft &amp; Systems 2026</a>
            <div class="bs-nav-links">
              <span style="font-family:var(--c-font-mono);font-size:12.5px;color:var(--c-text-muted);" contenteditable="true">Nov 12 - 13, Amsterdam</span>
              <a href="#schedule" contenteditable="true">Schedule</a>
              <a href="#speakers" contenteditable="true">Speakers</a>
              <a href="#tickets" class="bs-btn bs-btn-primary" contenteditable="true">Register pass</a>
            </div>
          </div>
        `, "bs-nav", "header"),

        sec("Typographic poster hero", "hero", `
          <div class="bs-inner">
            <div class="bs-pill"><span class="bs-pill-dot"></span><span contenteditable="true">Two days of single-track craft talks</span></div>
            <h1 style="max-width:16ch;" contenteditable="true">Interfaces built for longevity</h1>
            <p style="max-width:56ch;" contenteditable="true">Bringing together 320 designers, typographers, and systems engineers at Muziekgebouw Amsterdam for candid sessions on durable web software.</p>
            <div class="bs-actions">
              <a href="#tickets" class="bs-btn bs-btn-primary" contenteditable="true" data-magnetic="0.22">Reserve conference pass</a>
              <a href="#schedule" class="bs-btn" contenteditable="true">Browse program</a>
            </div>
          </div>
        `),

        sec("Schedule tabs", "tabs", `
          <div class="bs-inner w-900" id="schedule" data-interactive="tabs">
            <h2 contenteditable="true">Program schedule</h2>
            <div class="bs-tabs-bar" role="tablist">
              <button type="button" class="bs-tab-btn is-active" role="tab" aria-selected="true" data-tab-target="day-1">Day 1: Craft &amp; Type</button>
              <button type="button" class="bs-tab-btn" role="tab" aria-selected="false" data-tab-target="day-2">Day 2: Architecture</button>
            </div>
            <div class="bs-card bs-tab-panel" data-tab-panel="day-1">
              <div class="bs-timeline">
                <div class="bs-timeline-row"><div class="bs-timeline-date">09:30</div><div><h3 contenteditable="true">Opening keynote: Quiet software in loud markets</h3><p contenteditable="true">Soren Lindholm</p></div></div>
                <div class="bs-timeline-row"><div class="bs-timeline-date">11:15</div><div><h3 contenteditable="true">Optical balance and concentric radii</h3><p contenteditable="true">Amina Patel</p></div></div>
              </div>
            </div>
            <div class="bs-card bs-tab-panel" data-tab-panel="day-2" hidden>
              <div class="bs-timeline">
                <div class="bs-timeline-row"><div class="bs-timeline-date">10:00</div><div><h3 contenteditable="true">Zero-dependency web editors at 60fps</h3><p contenteditable="true">Lucas Meyer</p></div></div>
                <div class="bs-timeline-row"><div class="bs-timeline-date">14:00</div><div><h3 contenteditable="true">Accessible motion and scroll timelines</h3><p contenteditable="true">Hana Takahashi</p></div></div>
              </div>
            </div>
          </div>
        `, "is-surface"),

        sec("Speaker roster", "speakers", `
          <div class="bs-inner" id="speakers">
            <h2 contenteditable="true">Featured speakers</h2>
            <div class="bs-grid-3">
              <div class="bs-card"><h3 contenteditable="true">Soren Lindholm</h3><p contenteditable="true">Design Director at Nordisk Systems. Author of Calm Interfaces.</p></div>
              <div class="bs-card"><h3 contenteditable="true">Amina Patel</h3><p contenteditable="true">Type Designer &amp; Variable Font Engineer based in London.</p></div>
              <div class="bs-card"><h3 contenteditable="true">Hana Takahashi</h3><p contenteditable="true">Staff Accessibility Engineer leading motion ergonomics standards.</p></div>
            </div>
          </div>
        `),

        sec("Ticket tiers", "pricing", `
          <div class="bs-inner w-900" id="tickets">
            <h2 contenteditable="true">Conference passes</h2>
            <div class="bs-grid-2">
              <div class="bs-card">
                <h3 contenteditable="true">Standard pass</h3>
                <div class="bs-price-val">$390</div>
                <p contenteditable="true">Full two-day access, printed monograph program, coffee &amp; lunches.</p>
                <a href="#top" class="bs-btn bs-btn-primary" style="width:100%;" contenteditable="true">Select standard pass</a>
              </div>
              <div class="bs-card">
                <h3 contenteditable="true">Workshop + pass</h3>
                <div class="bs-price-val">$640</div>
                <p contenteditable="true">Includes full conference pass plus a hands-on full-day design systems workshop.</p>
                <a href="#top" class="bs-btn" style="width:100%;" contenteditable="true">Select workshop pass</a>
              </div>
            </div>
          </div>
        `, "is-surface"),

        sec("Venue FAQ", "faq", `
          <div class="bs-inner w-900">
            <h2 contenteditable="true">Venue &amp; accessibility</h2>
            <div class="bs-faq-list" data-interactive="faq">
              <details class="bs-faq-item" open>
                <summary contenteditable="true">Is the venue step-free with live captioning?</summary>
                <div class="bs-faq-body" contenteditable="true">Yes. All halls are step-free and every talk includes real-time human captioning projected alongside slides.</div>
              </details>
              <details class="bs-faq-item">
                <summary contenteditable="true">Will session recordings be shared with attendees?</summary>
                <div class="bs-faq-body" contenteditable="true">All ticket holders receive high-resolution recordings and speaker notes within 7 days of the event.</div>
              </details>
            </div>
          </div>
        `),

        sec("Footer", "footer", `
          <div class="bs-inner bs-nav-row">
            <span class="bs-brand" contenteditable="true">Craft &amp; Systems 2026</span>
            <span style="font-size:13.5px;color:var(--c-text-muted);" contenteditable="true">Muziekgebouw aan 't IJ, Amsterdam</span>
          </div>
        `, "bs-footer", "footer")
      ].join("\n")
    },

    {
      id: "minimal-lookbook",
      name: "Minimal commerce lookbook",
      theme: "light",
      look: "paper-light",
      desc: "Storefront nav, full-width campaign frame, 2-column product showcase with variant pills, craftsmanship split, shipping accordion, and footer.",
      build: () => [
        sec("Storefront nav", "navbar", `
          <div class="bs-inner bs-nav-row">
            <a href="#top" class="bs-brand" contenteditable="true">Atelier Varo</a>
            <div class="bs-nav-links">
              <a href="#collection" contenteditable="true">Objects</a>
              <a href="#craft" contenteditable="true">Craft</a>
              <a href="#shipping" contenteditable="true">Shipping</a>
              <a href="#collection" class="bs-btn bs-btn-primary" contenteditable="true">Bag (0)</a>
            </div>
          </div>
        `, "bs-nav", "header"),

        sec("Campaign frame", "hero", `
          <div class="bs-inner">
            <div class="bs-media-box" style="aspect-ratio:21/9;margin-bottom:28px;" data-cursor="Shop">${svgArchitecture("Autumn Ceramic & Linen Campaign", "#eae6de")}</div>
            <div style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:16px;">
              <div>
                <h1 style="margin-bottom:6px;" contenteditable="true">Autumn tabletop objects</h1>
                <p style="margin:0;" contenteditable="true">Small-batch stoneware and washed Belgian linen, made in Kyoto and Ghent.</p>
              </div>
              <a href="#collection" class="bs-btn bs-btn-primary" contenteditable="true">Explore collection</a>
            </div>
          </div>
        `),

        sec("Product showcase", "products", `
          <div class="bs-inner" id="collection">
            <h2 style="margin-bottom:20px;" contenteditable="true">Collection objects</h2>
            <div class="bs-grid-2">
              <div class="bs-card">
                <div class="bs-media-box" style="aspect-ratio:4/3;margin-bottom:16px;">${svgArchitecture("Vessel 01 Stoneware", "#e5e1d8")}</div>
                <div style="display:flex;justify-content:space-between;align-items:baseline;">
                  <h3 style="margin:0;" contenteditable="true">Kuro Pour-Over Carafe</h3>
                  <span class="mono-nums" contenteditable="true">$88</span>
                </div>
                <p style="margin-top:6px;font-size:14px;" contenteditable="true">Wheel-thrown matte basalt stoneware, 600ml capacity.</p>
                <div class="bs-actions" style="margin-top:14px;">
                  <button type="button" class="bs-btn bs-btn-primary">Add to bag</button>
                  <span class="bs-pill" style="margin:0;">Matte basalt</span>
                  <span class="bs-pill" style="margin:0;">Raw clay</span>
                </div>
              </div>
              <div class="bs-card">
                <div class="bs-media-box" style="aspect-ratio:4/3;margin-bottom:16px;">${svgArchitecture("Linen Tablecloth Study", "#eceae4")}</div>
                <div style="display:flex;justify-content:space-between;align-items:baseline;">
                  <h3 style="margin:0;" contenteditable="true">Heavyweight Linen Runner</h3>
                  <span class="mono-nums" contenteditable="true">$115</span>
                </div>
                <p style="margin-top:6px;font-size:14px;" contenteditable="true">310gsm stonewashed European flax with mitered hems.</p>
                <div class="bs-actions" style="margin-top:14px;">
                  <button type="button" class="bs-btn bs-btn-primary">Add to bag</button>
                  <span class="bs-pill" style="margin:0;">Oatmeal</span>
                  <span class="bs-pill" style="margin:0;">Slate</span>
                </div>
              </div>
            </div>
          </div>
        `, "is-surface"),

        sec("Craftsmanship split", "split", `
          <div class="bs-inner bs-split" id="craft">
            <div>
              <h2 contenteditable="true">Fired slowly in small kiln runs</h2>
              <p contenteditable="true">Every carafe is shaped by hand without slip-casting molds, giving subtle tactile variations that reward daily use.</p>
            </div>
            <div class="bs-media-box">${svgArchitecture("Kiln studio elevation", "#dfd8cc")}</div>
          </div>
        `),

        sec("Shipping accordion", "faq", `
          <div class="bs-inner w-900" id="shipping">
            <h2 contenteditable="true">Shipping &amp; care</h2>
            <div class="bs-faq-list" data-interactive="faq">
              <details class="bs-faq-item" open>
                <summary contenteditable="true">How are ceramics packed for international transit?</summary>
                <div class="bs-faq-body" contenteditable="true">Orders ship in molded pulp cradles with zero plastic foam and full transit breakage replacement.</div>
              </details>
              <details class="bs-faq-item">
                <summary contenteditable="true">What is your return window?</summary>
                <div class="bs-faq-body" contenteditable="true">Unused pieces may be returned within 30 days of delivery for a full refund or exchange.</div>
              </details>
            </div>
          </div>
        `, "is-surface"),

        sec("Footer", "footer", `
          <div class="bs-inner bs-nav-row">
            <span class="bs-brand" contenteditable="true">Atelier Varo</span>
            <span style="font-size:13.5px;color:var(--c-text-muted);" contenteditable="true">care@ateliervaro.com</span>
          </div>
        `, "bs-footer", "footer")
      ].join("\n")
    },

    {
      id: "blank-canvas",
      name: "Blank canvas",
      theme: "dark",
      look: "monochrome-dark",
      desc: "Clean navigation bar, starter hero, and minimal footer ready for custom drag-and-drop or direct HTML authoring.",
      build: () => [
        sec("Navigation bar", "navbar", `
          <div class="bs-inner bs-nav-row">
            <a href="#top" class="bs-brand" contenteditable="true">Untitled Site</a>
            <div class="bs-nav-links">
              <a href="#section-1" contenteditable="true">Overview</a>
              <a href="#contact" contenteditable="true">Contact</a>
            </div>
          </div>
        `, "bs-nav", "header"),

        sec("Starter hero", "hero", `
          <div class="bs-inner w-900">
            <h1 contenteditable="true">Start shaping your page</h1>
            <p style="max-width:54ch;" contenteditable="true">Drag categorized components from the left library or open the live HTML editor to author semantic markup directly.</p>
            <div class="bs-actions">
              <a href="#section-1" class="bs-btn bs-btn-primary" contenteditable="true">Primary action</a>
            </div>
          </div>
        `),

        sec("Minimal footer", "footer", `
          <div class="bs-inner bs-nav-row" id="contact">
            <span class="bs-brand" contenteditable="true">Untitled Site</span>
            <span style="font-size:13.5px;color:var(--c-text-muted);" contenteditable="true">Built with beStudio Pro</span>
          </div>
        `, "bs-footer", "footer")
      ].join("\n")
    }
  ];

  BS.getTemplate = function (id) {
    return BS.TEMPLATES.find((t) => t.id === id) || BS.TEMPLATES[0];
  };
})();

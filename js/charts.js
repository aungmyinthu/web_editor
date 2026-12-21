/* ==========================================================================
   beStudio Pro: EvilCharts Interactive SVG Visualization Engine
   Zero-dependency implementation of EvilCharts (Area, Bar, Line, Composed,
   Pie/Donut, Radar, Radial Gauge, Sankey Flow, Contributions Heatmap)
   with hatched/gradient/glow variants, live hover tooltips & visual editor.
   ========================================================================== */
(function () {
  "use strict";

  const BS = (window.BeStudio = window.BeStudio || {});

  const DEFAULT_CONFIGS = {
    area: {
      type: "area",
      variant: "hatched",
      accent1: "#34d399",
      accent2: "#60a5fa",
      series1: "Desktop",
      series2: "Mobile",
      unit: "",
      data: [
        { label: "Jan", v1: 186, v2: 92 },
        { label: "Feb", v1: 245, v2: 140 },
        { label: "Mar", v1: 218, v2: 128 },
        { label: "Apr", v1: 312, v2: 196 },
        { label: "May", v1: 294, v2: 184 },
        { label: "Jun", v1: 382, v2: 248 }
      ]
    },
    bar: {
      type: "bar",
      variant: "hatched",
      accent1: "#e4e4e7",
      accent2: "#38bdf8",
      series1: "Primary",
      series2: "Secondary",
      unit: "",
      data: [
        { label: "Jan", v1: 340, v2: 210 },
        { label: "Feb", v1: 420, v2: 260 },
        { label: "Mar", v1: 380, v2: 295 },
        { label: "Apr", v1: 510, v2: 340 },
        { label: "May", v1: 475, v2: 310 },
        { label: "Jun", v1: 590, v2: 410 }
      ]
    },
    line: {
      type: "line",
      variant: "glow",
      accent1: "#34d399",
      accent2: "#f59e0b",
      series1: "Revenue",
      series2: "Payouts",
      unit: "k",
      data: [
        { label: "W1", v1: 42, v2: 28 },
        { label: "W2", v1: 58, v2: 34 },
        { label: "W3", v1: 51, v2: 39 },
        { label: "W4", v1: 74, v2: 46 },
        { label: "W5", v1: 88, v2: 52 },
        { label: "W6", v1: 104, v2: 61 }
      ]
    },
    composed: {
      type: "composed",
      variant: "gradient",
      accent1: "#38bdf8",
      accent2: "#34d399",
      series1: "Requests",
      series2: "Conversion",
      unit: "",
      data: [
        { label: "Q1", v1: 260, v2: 190 },
        { label: "Q2", v1: 340, v2: 270 },
        { label: "Q3", v1: 310, v2: 305 },
        { label: "Q4", v1: 460, v2: 395 },
        { label: "Q5", v1: 425, v2: 440 },
        { label: "Q6", v1: 520, v2: 495 }
      ]
    },
    pie: {
      type: "pie",
      variant: "gradient",
      accent1: "#e4e4e7",
      accent2: "#38bdf8",
      series1: "Share",
      unit: "%",
      data: [
        { label: "Direct", v1: 42, color: "#e4e4e7" },
        { label: "Organic", v1: 27, color: "#34d399" },
        { label: "Referral", v1: 19, color: "#38bdf8" },
        { label: "Partner", v1: 12, color: "#f59e0b" }
      ]
    },
    radar: {
      type: "radar",
      variant: "glow",
      accent1: "#34d399",
      accent2: "#38bdf8",
      series1: "Current",
      series2: "Target",
      unit: "",
      data: [
        { label: "Speed", v1: 92, v2: 78 },
        { label: "Clarity", v1: 88, v2: 82 },
        { label: "A11y", v1: 96, v2: 85 },
        { label: "Motion", v1: 84, v2: 74 },
        { label: "SEO", v1: 90, v2: 80 },
        { label: "Craft", v1: 95, v2: 79 }
      ]
    },
    radial: {
      type: "radial",
      variant: "glow",
      accent1: "#34d399",
      accent2: "#38bdf8",
      series1: "Utilization",
      unit: "%",
      data: [
        { label: "Edge L1 Cache", v1: 86, color: "#34d399" },
        { label: "Region L2 Pool", v1: 68, color: "#38bdf8" },
        { label: "Cold Storage", v1: 44, color: "#f59e0b" }
      ]
    },
    sankey: {
      type: "sankey",
      variant: "gradient",
      accent1: "#34d399",
      accent2: "#38bdf8",
      series1: "Flow",
      unit: "k",
      data: [
        { label: "Landing -> Signup", v1: 48, from: "Landing", to: "Signup" },
        { label: "Landing -> Docs", v1: 32, from: "Landing", to: "Docs" },
        { label: "Docs -> Signup", v1: 24, from: "Docs", to: "Signup" },
        { label: "Signup -> Active", v1: 54, from: "Signup", to: "Active" },
        { label: "Signup -> Team", v1: 18, from: "Signup", to: "Team" }
      ]
    },
    heatmap: {
      type: "heatmap",
      variant: "minimal",
      accent1: "#34d399",
      accent2: "#38bdf8",
      series1: "Commits",
      unit: "",
      data: [
        { label: "Peak week", v1: 34 },
        { label: "Average", v1: 18 },
        { label: "Current streak", v1: 21 }
      ]
    }
  };

  function getConfig(el) {
    const kind = el.getAttribute("data-evil-chart") || "area";
    const def = DEFAULT_CONFIGS[kind] || DEFAULT_CONFIGS.area;
    try {
      const raw = el.getAttribute("data-chart-config");
      if (raw) return { ...def, ...JSON.parse(raw), type: kind };
    } catch (_) {}
    return JSON.parse(JSON.stringify(def));
  }

  function escAttr(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function smoothPath(pts) {
    if (pts.length < 2) return "";
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  function renderChartSVG(cfg, uid) {
    const W = 640;
    const H = 260;
    const padL = 42, padR = 20, padT = 18, padB = 34;
    const cw = W - padL - padR;
    const ch = H - padT - padB;
    const data = Array.isArray(cfg.data) && cfg.data.length ? cfg.data : DEFAULT_CONFIGS.area.data;
    const c1 = cfg.accent1 || "#34d399";
    const c2 = cfg.accent2 || "#38bdf8";
    const unit = cfg.unit || "";

    const defs = `
      <defs>
        <linearGradient id="${uid}_g1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${c1}" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="${c1}" stop-opacity="0.01"/>
        </linearGradient>
        <linearGradient id="${uid}_g2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${c2}" stop-opacity="0.26"/>
          <stop offset="100%" stop-color="${c2}" stop-opacity="0.01"/>
        </linearGradient>
        <pattern id="${uid}_hatch1" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="${c1}" stroke-width="1.6" stroke-opacity="0.32"/>
        </pattern>
        <pattern id="${uid}_hatch2" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="${c2}" stroke-width="1.5" stroke-opacity="0.28"/>
        </pattern>
        <filter id="${uid}_glow" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="3.2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>`;

    if (cfg.type === "area" || cfg.type === "line") {
      const maxVal = Math.max(10, ...data.flatMap((d) => [Number(d.v1) || 0, Number(d.v2) || 0])) * 1.12;
      const stepX = data.length > 1 ? cw / (data.length - 1) : cw;
      const pts1 = data.map((d, i) => ({ x: padL + i * stepX, y: padT + ch - ((Number(d.v1) || 0) / maxVal) * ch, d }));
      const pts2 = data.map((d, i) => ({ x: padL + i * stepX, y: padT + ch - ((Number(d.v2) || 0) / maxVal) * ch, d }));
      const hasS2 = data.some((d) => d.v2 !== undefined && d.v2 !== null && d.v2 !== "");

      const gridLines = [0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = padT + ch - t * ch;
        const val = Math.round(maxVal * t);
        return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-opacity="0.09" stroke-dasharray="3 4"/>
          <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="currentColor" fill-opacity="0.45" font-size="10" font-family="var(--c-font-mono)">${val}${unit}</text>`;
      }).join("");

      const p1 = smoothPath(pts1);
      const p2 = hasS2 ? smoothPath(pts2) : "";
      const baseY = (padT + ch).toFixed(1);
      const areaFill1 = cfg.variant === "hatched" ? `url(#${uid}_hatch1)` : `url(#${uid}_g1)`;
      const areaFill2 = cfg.variant === "hatched" ? `url(#${uid}_hatch2)` : `url(#${uid}_g2)`;
      const strokeFilter = cfg.variant === "glow" ? ` filter="url(#${uid}_glow)"` : "";

      const area1 = cfg.type === "area" ? `<path d="${p1} L ${pts1[pts1.length - 1].x.toFixed(1)} ${baseY} L ${pts1[0].x.toFixed(1)} ${baseY} Z" fill="${areaFill1}"/>` : "";
      const area2 = (cfg.type === "area" && hasS2) ? `<path d="${p2} L ${pts2[pts2.length - 1].x.toFixed(1)} ${baseY} L ${pts2[0].x.toFixed(1)} ${baseY} Z" fill="${areaFill2}"/>` : "";

      const xLabels = pts1.map((p) => `<text x="${p.x.toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="currentColor" fill-opacity="0.52" font-size="10.5" font-family="var(--c-font-mono)">${escAttr(p.d.label)}</text>`).join("");
      const dots = pts1.map((p, idx) => {
        const tip = `${p.d.label}: ${cfg.series1 || "Series 1"} ${p.d.v1}${unit}` + (hasS2 ? ` · ${cfg.series2 || "Series 2"} ${p.d.v2}${unit}` : "");
        const p2Dot = hasS2 ? `<circle cx="${pts2[idx].x.toFixed(1)}" cy="${pts2[idx].y.toFixed(1)}" r="3.5" fill="${c2}" stroke="var(--c-surface)" stroke-width="1.5"/>` : "";
        return `<g class="ec-hit" data-ec-tip="${escAttr(tip)}">
          <line x1="${p.x.toFixed(1)}" y1="${padT}" x2="${p.x.toFixed(1)}" y2="${baseY}" stroke="currentColor" stroke-opacity="0" class="ec-crosshair"/>
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${c1}" stroke="var(--c-surface)" stroke-width="1.6"/>
          ${p2Dot}
          <rect x="${(p.x - Math.max(18, stepX / 2)).toFixed(1)}" y="${padT}" width="${Math.max(36, stepX).toFixed(1)}" height="${ch}" fill="transparent"/>
        </g>`;
      }).join("");

      return `<svg viewBox="0 0 ${W} ${H}" class="ec-svg" role="img" aria-label="${escAttr(cfg.series1 || "Chart")}">
        ${defs}${gridLines}${area2}${area1}
        ${hasS2 ? `<path d="${p2}" fill="none" stroke="${c2}" stroke-width="2" stroke-linecap="round"${strokeFilter}/>` : ""}
        <path d="${p1}" fill="none" stroke="${c1}" stroke-width="2.2" stroke-linecap="round"${strokeFilter}/>
        ${xLabels}${dots}
      </svg>`;
    }

    if (cfg.type === "bar" || cfg.type === "composed") {
      const maxVal = Math.max(10, ...data.flatMap((d) => [Number(d.v1) || 0, Number(d.v2) || 0])) * 1.14;
      const slotW = cw / data.length;
      const hasS2 = data.some((d) => d.v2 !== undefined && d.v2 !== null && d.v2 !== "");

      const gridLines = [0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = padT + ch - t * ch;
        return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-opacity="0.09" stroke-dasharray="3 4"/>
          <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="currentColor" fill-opacity="0.45" font-size="10" font-family="var(--c-font-mono)">${Math.round(maxVal * t)}${unit}</text>`;
      }).join("");

      const linePts = [];
      const bars = data.map((d, i) => {
        const cx = padL + i * slotW + slotW / 2;
        const h1 = ((Number(d.v1) || 0) / maxVal) * ch;
        const h2 = ((Number(d.v2) || 0) / maxVal) * ch;
        const y1 = padT + ch - h1;
        const y2 = padT + ch - h2;
        linePts.push({ x: cx, y: y2, d });
        const tip = `${d.label}: ${cfg.series1 || "A"} ${d.v1}${unit}` + (hasS2 ? ` · ${cfg.series2 || "B"} ${d.v2}${unit}` : "");
        const bw = cfg.type === "composed" ? Math.min(34, slotW * 0.44) : Math.min(26, slotW * (hasS2 ? 0.34 : 0.48));
        const fill1 = cfg.variant === "hatched" ? `url(#${uid}_hatch1)` : c1;
        const bar2 = (cfg.type === "bar" && hasS2)
          ? `<rect x="${(cx + 2).toFixed(1)}" y="${y2.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2, h2).toFixed(1)}" rx="5" fill="${c2}" fill-opacity="0.86" class="ec-bar"/>`
          : "";
        const x1 = (cfg.type === "bar" && hasS2) ? cx - bw - 2 : cx - bw / 2;

        return `<g class="ec-hit" data-ec-tip="${escAttr(tip)}">
          <rect x="${(padL + i * slotW + 2).toFixed(1)}" y="${padT}" width="${(slotW - 4).toFixed(1)}" height="${ch}" rx="6" fill="currentColor" fill-opacity="0" class="ec-bar-bg"/>
          <rect x="${x1.toFixed(1)}" y="${y1.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2, h1).toFixed(1)}" rx="5" fill="${fill1}" stroke="${c1}" stroke-opacity="0.65" stroke-width="1" class="ec-bar"/>
          ${bar2}
          <text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="currentColor" fill-opacity="0.52" font-size="10.5" font-family="var(--c-font-mono)">${escAttr(d.label)}</text>
        </g>`;
      }).join("");

      const compLine = cfg.type === "composed" && hasS2
        ? `<path d="${smoothPath(linePts)}" fill="none" stroke="${c2}" stroke-width="2.4" stroke-linecap="round" filter="url(#${uid}_glow)"/>` +
          linePts.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.8" fill="${c2}" stroke="var(--c-surface)" stroke-width="1.5"/>`).join("")
        : "";

      return `<svg viewBox="0 0 ${W} ${H}" class="ec-svg" role="img" aria-label="${escAttr(cfg.series1 || "Bar chart")}">
        ${defs}${gridLines}${bars}${compLine}
      </svg>`;
    }

    if (cfg.type === "pie") {
      const cx = 190, cy = 130, rOuter = 94, rInner = 58;
      const palette = [c1, c2, "#f59e0b", "#a1a1aa", "#fb7185", "#2dd4bf"];
      const total = Math.max(1, data.reduce((s, d) => s + (Number(d.v1) || 0), 0));
      let angle = -Math.PI / 2;

      const slices = data.map((d, i) => {
        const val = Math.max(0, Number(d.v1) || 0);
        const sweep = (val / total) * Math.PI * 2;
        const a0 = angle + 0.02;
        const a1 = angle + Math.max(0.04, sweep - 0.02);
        angle += sweep;
        const large = (a1 - a0) > Math.PI ? 1 : 0;
        const x0 = cx + rOuter * Math.cos(a0), y0 = cy + rOuter * Math.sin(a0);
        const x1 = cx + rOuter * Math.cos(a1), y1 = cy + rOuter * Math.sin(a1);
        const x2 = cx + rInner * Math.cos(a1), y2 = cy + rInner * Math.sin(a1);
        const x3 = cx + rInner * Math.cos(a0), y3 = cy + rInner * Math.sin(a0);
        const col = d.color || palette[i % palette.length];
        const pct = Math.round((val / total) * 100);
        const path = `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${x3.toFixed(1)} ${y3.toFixed(1)} Z`;
        return `<path d="${path}" fill="${col}" class="ec-hit ec-slice" data-ec-tip="${escAttr(`${d.label}: ${val}${unit} (${pct}%)`)}"/>`;
      }).join("");

      const legend = data.map((d, i) => {
        const col = d.color || palette[i % palette.length];
        const y = 58 + i * 34;
        return `<g class="ec-hit" data-ec-tip="${escAttr(`${d.label}: ${d.v1}${unit}`)}">
          <rect x="348" y="${y - 9}" width="10" height="10" rx="3" fill="${col}"/>
          <text x="368" y="${y}" fill="currentColor" font-size="13" font-family="var(--c-font-body)">${escAttr(d.label)}</text>
          <text x="580" y="${y}" text-anchor="end" fill="currentColor" fill-opacity="0.65" font-size="12.5" font-family="var(--c-font-mono)">${escAttr(d.v1)}${unit}</text>
        </g>`;
      }).join("");

      return `<svg viewBox="0 0 ${W} ${H}" class="ec-svg" role="img" aria-label="Donut chart">
        ${defs}${slices}
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="currentColor" font-size="24" font-family="var(--c-font-mono)" font-weight="500">${total}${unit}</text>
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="currentColor" fill-opacity="0.52" font-size="11" font-family="var(--c-font-body)">Total</text>
        ${legend}
      </svg>`;
    }

    if (cfg.type === "radar") {
      const cx = 320, cy = 132, R = 94;
      const n = Math.max(3, data.length);
      const maxVal = 100;
      const rings = [0.25, 0.5, 0.75, 1].map((t) =>
        `<circle cx="${cx}" cy="${cy}" r="${(R * t).toFixed(1)}" fill="none" stroke="currentColor" stroke-opacity="0.1"/>`
      ).join("");
      const axes = data.map((d, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
        const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        const lx = cx + (R + 22) * Math.cos(a), ly = cy + (R + 18) * Math.sin(a) + 4;
        return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-opacity="0.1"/>
          <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" fill="currentColor" fill-opacity="0.62" font-size="11" font-family="var(--c-font-mono)">${escAttr(d.label)}</text>`;
      }).join("");

      const poly = (key) => data.map((d, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
        const r = (Math.min(maxVal, Math.max(0, Number(d[key]) || 0)) / maxVal) * R;
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      }).join(" ");

      const dots = data.map((d, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
        const r1 = (Math.min(maxVal, Math.max(0, Number(d.v1) || 0)) / maxVal) * R;
        const tip = `${d.label}: ${cfg.series1 || "A"} ${d.v1} · ${cfg.series2 || "B"} ${d.v2 ?? ""}`;
        return `<circle cx="${(cx + r1 * Math.cos(a)).toFixed(1)}" cy="${(cy + r1 * Math.sin(a)).toFixed(1)}" r="4.2" fill="${c1}" stroke="var(--c-surface)" stroke-width="1.5" class="ec-hit" data-ec-tip="${escAttr(tip)}"/>`;
      }).join("");

      return `<svg viewBox="0 0 ${W} ${H}" class="ec-svg" role="img" aria-label="Radar chart">
        ${defs}${rings}${axes}
        <polygon points="${poly("v2")}" fill="${c2}" fill-opacity="0.14" stroke="${c2}" stroke-width="1.75"/>
        <polygon points="${poly("v1")}" fill="${c1}" fill-opacity="0.22" stroke="${c1}" stroke-width="2.1"/>
        ${dots}
      </svg>`;
    }

    if (cfg.type === "radial") {
      const cx = 195, cy = 132;
      const palette = [c1, c2, "#f59e0b", "#a1a1aa"];
      const rings = data.slice(0, 4).map((d, i) => {
        const r = 92 - i * 20;
        const circ = 2 * Math.PI * r;
        const pct = Math.min(100, Math.max(0, Number(d.v1) || 0));
        const dash = (pct / 100) * circ;
        const col = d.color || palette[i % palette.length];
        return `<g class="ec-hit" data-ec-tip="${escAttr(`${d.label}: ${pct}%`)}">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-opacity="0.1" stroke-width="11"/>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="11" stroke-linecap="round"
            stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>
        </g>`;
      }).join("");

      const topVal = Math.round(Number(data[0]?.v1) || 0);
      const legend = data.slice(0, 4).map((d, i) => {
        const col = d.color || palette[i % palette.length];
        const y = 76 + i * 38;
        return `<g class="ec-hit" data-ec-tip="${escAttr(`${d.label}: ${d.v1}%`)}">
          <circle cx="354" cy="${y - 4}" r="5" fill="${col}"/>
          <text x="370" y="${y}" fill="currentColor" font-size="13" font-family="var(--c-font-body)">${escAttr(d.label)}</text>
          <text x="580" y="${y}" text-anchor="end" fill="currentColor" fill-opacity="0.7" font-size="13" font-family="var(--c-font-mono)">${escAttr(d.v1)}%</text>
        </g>`;
      }).join("");

      return `<svg viewBox="0 0 ${W} ${H}" class="ec-svg" role="img" aria-label="Radial gauge chart">
        ${defs}${rings}
        <text x="${cx}" y="${cy + 7}" text-anchor="middle" fill="currentColor" font-size="22" font-family="var(--c-font-mono)" font-weight="500">${topVal}%</text>
        ${legend}
      </svg>`;
    }

    if (cfg.type === "sankey") {
      const flows = data.map((d, i) => ({
        from: d.from || (d.label?.split("->")[0]?.trim() || `Source ${i + 1}`),
        to: d.to || (d.label?.split("->")[1]?.trim() || `Target ${i + 1}`),
        v: Math.max(4, Number(d.v1) || 10)
      }));
      const leftNames = Array.from(new Set(flows.map((f) => f.from)));
      const rightNames = Array.from(new Set(flows.map((f) => f.to)));
      const leftY = {}, rightY = {};
      leftNames.forEach((n, i) => { leftY[n] = 46 + (i * (H - 92)) / Math.max(1, leftNames.length - 1); });
      rightNames.forEach((n, i) => { rightY[n] = 46 + (i * (H - 92)) / Math.max(1, rightNames.length - 1); });
      const maxF = Math.max(10, ...flows.map((f) => f.v));

      const ribbons = flows.map((f, i) => {
        const y0 = leftY[f.from], y1 = rightY[f.to];
        const sw = Math.max(6, (f.v / maxF) * 28);
        const col = i % 2 === 0 ? c1 : c2;
        const dPath = `M 140 ${y0.toFixed(1)} C 310 ${y0.toFixed(1)}, 330 ${y1.toFixed(1)}, 500 ${y1.toFixed(1)}`;
        return `<path d="${dPath}" fill="none" stroke="${col}" stroke-opacity="0.34" stroke-width="${sw.toFixed(1)}" class="ec-hit ec-ribbon" data-ec-tip="${escAttr(`${f.from} -> ${f.to}: ${f.v}${unit}`)}"/>`;
      }).join("");

      const nodesL = leftNames.map((n) => `<g><rect x="128" y="${(leftY[n] - 16).toFixed(1)}" width="12" height="32" rx="4" fill="${c1}"/><text x="118" y="${(leftY[n] + 4).toFixed(1)}" text-anchor="end" fill="currentColor" font-size="12" font-family="var(--c-font-body)">${escAttr(n)}</text></g>`).join("");
      const nodesR = rightNames.map((n) => `<g><rect x="500" y="${(rightY[n] - 16).toFixed(1)}" width="12" height="32" rx="4" fill="${c2}"/><text x="522" y="${(rightY[n] + 4).toFixed(1)}" text-anchor="start" fill="currentColor" font-size="12" font-family="var(--c-font-body)">${escAttr(n)}</text></g>`).join("");

      return `<svg viewBox="0 0 ${W} ${H}" class="ec-svg" role="img" aria-label="Sankey flow chart">
        ${defs}${ribbons}${nodesL}${nodesR}
      </svg>`;
    }

    // Contributions Heatmap (24 weeks x 7 days deterministic activity pattern)
    const cols = 24, rows = 7, cell = 18, gap = 5;
    const startX = 48, startY = 36;
    const seedBase = (Number(data[0]?.v1) || 34) + (Number(data[1]?.v1) || 18);
    const cells = [];
    const days = ["Mon", "", "Wed", "", "Fri", "", "Sun"];
    days.forEach((d, r) => {
      if (d) cells.push(`<text x="36" y="${startY + r * (cell + gap) + 13}" text-anchor="end" fill="currentColor" fill-opacity="0.45" font-size="10" font-family="var(--c-font-mono)">${d}</text>`);
    });
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const h = ((c * 17 + r * 31 + seedBase * 7) % 19);
        const level = h < 5 ? 0 : h < 10 ? 1 : h < 14 ? 2 : h < 17 ? 3 : 4;
        const count = level === 0 ? 0 : level * 3 + (h % 3);
        const op = [0.06, 0.24, 0.48, 0.74, 0.96][level];
        const fill = level === 0 ? "currentColor" : c1;
        cells.push(`<rect x="${startX + c * (cell + gap)}" y="${startY + r * (cell + gap)}" width="${cell}" height="${cell}" rx="4" fill="${fill}" fill-opacity="${op}" class="ec-hit ec-cell" data-ec-tip="${escAttr(`Week ${c + 1}, Day ${r + 1}: ${count} ${cfg.series1 || "events"}`)}"/>`);
      }
    }
    return `<svg viewBox="0 0 ${W} 214" class="ec-svg" role="img" aria-label="Contributions heatmap">
      ${defs}${cells.join("")}
    </svg>`;
  }

  BS.charts = {
    DEFAULT_CONFIGS,

    hydrateElement(el) {
      if (!el) return;
      const cfg = getConfig(el);
      const uid = "ec_" + Math.random().toString(36).slice(2, 8);
      const stage = el.querySelector(".ec-stage") || el;
      stage.innerHTML = renderChartSVG(cfg, uid) + `<div class="ec-tooltip" hidden></div>`;

      const tip = stage.querySelector(".ec-tooltip");
      stage.querySelectorAll(".ec-hit").forEach((node) => {
        node.addEventListener("pointerenter", () => {
          if (!tip) return;
          tip.textContent = node.getAttribute("data-ec-tip") || "";
          tip.hidden = false;
        });
        node.addEventListener("pointermove", (e) => {
          if (!tip || tip.hidden) return;
          const r = stage.getBoundingClientRect();
          const x = Math.max(8, Math.min(r.width - 170, e.clientX - r.left + 12));
          const y = Math.max(8, e.clientY - r.top - 34);
          tip.style.left = `${x}px`;
          tip.style.top = `${y}px`;
        });
        node.addEventListener("pointerleave", () => { if (tip) tip.hidden = true; });
      });
    },

    hydrateAll(root) {
      const scope = root || document.getElementById("canvas-root");
      if (!scope) return;
      scope.querySelectorAll("[data-evil-chart]").forEach((el) => this.hydrateElement(el));
    },

    renderInspectorEditor(container, chartEl, onCommit) {
      const cfg = getConfig(chartEl);
      const isSimple = ["pie", "radial", "heatmap"].includes(cfg.type);
      const wrap = document.createElement("div");
      wrap.className = "field-row";
      wrap.style.cssText = "margin-top:10px;padding-top:10px;border-top:1px solid var(--border);";

      wrap.innerHTML = `
        <div class="panel-heading"><span>EvilCharts data &amp; style</span><span class="layer-tag">${BS.esc(cfg.type)}</span></div>
        <div class="field-grid-2">
          <div class="field-row">
            <label class="field-label" for="ec-ins-variant">Visual style</label>
            <select id="ec-ins-variant" class="field-select">
              <option value="hatched" ${cfg.variant === "hatched" ? "selected" : ""}>Hatched</option>
              <option value="gradient" ${cfg.variant === "gradient" ? "selected" : ""}>Gradient</option>
              <option value="glow" ${cfg.variant === "glow" ? "selected" : ""}>Glowing</option>
              <option value="minimal" ${cfg.variant === "minimal" ? "selected" : ""}>Minimal</option>
            </select>
          </div>
          <div class="field-row">
            <label class="field-label" for="ec-ins-unit">Unit suffix</label>
            <input type="text" id="ec-ins-unit" class="field-input mono-nums" value="${BS.esc(cfg.unit || "")}" placeholder="e.g. %, k, ms">
          </div>
        </div>
        <div class="field-grid-2">
          <div class="field-row">
            <span class="field-label">Primary color</span>
            <span id="ec-ins-c1">${BS.colorPicker.makeTrigger(cfg.accent1 || "#34d399", "Chart primary")}</span>
          </div>
          <div class="field-row">
            <span class="field-label">Secondary color</span>
            <span id="ec-ins-c2">${BS.colorPicker.makeTrigger(cfg.accent2 || "#38bdf8", "Chart secondary")}</span>
          </div>
        </div>
        <div class="panel-heading" style="margin-top:8px;">
          <span>Data rows</span>
          <button type="button" class="pill-btn pill-btn-sm" id="ec-add-row">Add row</button>
        </div>
        <div id="ec-rows-list" style="display:flex;flex-direction:column;gap:5px;">
          ${cfg.data.map((d, i) => `
            <div style="display:grid;grid-template-columns:1.2fr 1fr ${isSimple ? "" : "1fr"} 24px;gap:4px;align-items:center;">
              <input type="text" class="field-input" style="height:26px;font-size:11px;" data-ec-lbl="${i}" value="${BS.esc(d.label || "")}" aria-label="Label">
              <input type="number" class="field-input mono-nums" style="height:26px;font-size:11px;" data-ec-v1="${i}" value="${Number(d.v1) || 0}" aria-label="Value 1">
              ${isSimple ? "" : `<input type="number" class="field-input mono-nums" style="height:26px;font-size:11px;" data-ec-v2="${i}" value="${Number(d.v2) || 0}" aria-label="Value 2">`}
              <button type="button" class="icon-btn icon-btn-xs is-danger" data-ec-del="${i}" aria-label="Remove row">×</button>
            </div>
          `).join("")}
        </div>
      `;

      const saveAndRender = () => {
        chartEl.setAttribute("data-chart-config", JSON.stringify(cfg));
        BS.charts.hydrateElement(chartEl);
        onCommit();
      };

      wrap.querySelector("#ec-ins-variant").addEventListener("change", (e) => { cfg.variant = e.target.value; saveAndRender(); });
      wrap.querySelector("#ec-ins-unit").addEventListener("change", (e) => { cfg.unit = e.target.value; saveAndRender(); });
      wrap.querySelector("#ec-ins-c1 .swatch-trigger")?.addEventListener("click", (e) => {
        BS.colorPicker.open(e.currentTarget, cfg.accent1 || "#34d399", (col) => {
          cfg.accent1 = col; saveAndRender(); BS.workspace.refreshPanel("inspector");
        });
      });
      wrap.querySelector("#ec-ins-c2 .swatch-trigger")?.addEventListener("click", (e) => {
        BS.colorPicker.open(e.currentTarget, cfg.accent2 || "#38bdf8", (col) => {
          cfg.accent2 = col; saveAndRender(); BS.workspace.refreshPanel("inspector");
        });
      });

      wrap.querySelectorAll("[data-ec-lbl]").forEach((inp) => inp.addEventListener("change", () => { cfg.data[Number(inp.dataset.ecLbl)].label = inp.value; saveAndRender(); }));
      wrap.querySelectorAll("[data-ec-v1]").forEach((inp) => inp.addEventListener("input", () => { cfg.data[Number(inp.dataset.ecV1)].v1 = Number(inp.value) || 0; saveAndRender(); }));
      wrap.querySelectorAll("[data-ec-v2]").forEach((inp) => inp.addEventListener("input", () => { cfg.data[Number(inp.dataset.ecV2)].v2 = Number(inp.value) || 0; saveAndRender(); }));
      wrap.querySelectorAll("[data-ec-del]").forEach((btn) => btn.addEventListener("click", () => {
        if (cfg.data.length <= 2) return;
        cfg.data.splice(Number(btn.dataset.ecDel), 1);
        saveAndRender();
        BS.workspace.refreshPanel("inspector");
      }));
      wrap.querySelector("#ec-add-row").addEventListener("click", () => {
        cfg.data.push({ label: `Item ${cfg.data.length + 1}`, v1: 120, v2: 80 });
        saveAndRender();
        BS.workspace.refreshPanel("inspector");
      });

      container.appendChild(wrap);
    }
  };
})();

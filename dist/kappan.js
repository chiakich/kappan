// src/options.ts
var DEFAULT_PUNCT_RANGE = "U+2013-2015, U+2018-201D, U+2025-2026, U+3001-3011, U+3014-301F, U+30FB, U+FF01-FF0F, U+FF1A-FF20, U+FF3B-FF40, U+FF5B-FF65";
var resolveOptions = (o = {}) => ({
  paper: o.paper ?? "#efe9db",
  ink: o.ink ?? "#000",
  inkMuted: o.inkMuted ?? "#000",
  red: o.red ?? "#a2372a",
  typeFamily: o.typeFamily ?? "'I.Ming', 'IMing', 'Noto Serif TC', 'Songti TC', serif",
  latinFamily: o.latinFamily ?? "'Courier New', ui-monospace, monospace",
  filters: o.filters ?? {},
  variants: o.variants ?? false,
  pitch: o.pitch ?? "46px",
  lean: o.lean ?? 0.2,
  weight: o.weight ?? 1,
  texture: o.texture ?? 1,
  idPrefix: o.idPrefix ?? "lp",
  punctFont: o.punctFont === null || o.punctFont === void 0 ? null : {
    family: o.punctFont.family,
    src: o.punctFont.src,
    weight: o.punctFont.weight ?? 400,
    unicodeRange: o.punctFont.unicodeRange ?? DEFAULT_PUNCT_RANGE
  }
});

// src/css/tokens.ts
var tokensCss = (o) => {
  const type = o.punctFont ? `'${o.punctFont.family}', ${o.typeFamily}` : o.typeFamily;
  return `
.lp {
  --paper: ${o.paper};
  --ink: ${o.ink};
  --ink3: ${o.inkMuted};
  --red: ${o.red};
  --type: ${type};
  --latin: ${o.latinFamily};
  --pitch: ${o.pitch};
  --lean: ${o.lean};
  --weight: ${o.weight};
  --texture: ${o.texture};
  --ruled: color-mix(in srgb, var(--red) 15%, transparent);
  --lp-s: url(#${o.idPrefix}-s);
  --lp-t: url(#${o.idPrefix}-t);
  --lp-d: url(#${o.idPrefix}-d);
  --lp-x: url(#${o.idPrefix}-x);
  background: var(--paper);
  color: var(--ink);
  font-family: var(--type);
}
.lp *, .lp *::before, .lp *::after { box-sizing: border-box; }
`;
};

// src/filters.ts
var GAIN = 28;
var FEATHER = 0.35;
var SMALL = {
  pooling: 0.25,
  grainFrequency: 1.1,
  displace: 0.55,
  warp: 0,
  gain: GAIN,
  feather: FEATHER,
  squash: 0.6,
  rim: 0,
  deboss: 0,
  chipFrequency: 1.7,
  chipAmount: 0.16,
  voidFrequency: 0.35,
  voidThreshold: 0.59,
  voidHardness: 40,
  voidOctaves: 3,
  voidSeed: 71,
  round: false,
  roundThreshold: 0.41,
  chipEdge: 3,
  fade: 1,
  inkFrequency: 0.2,
  inkFloor: 1,
  grainOctaves: 2,
  chipOctaves: 3,
  seed: 4,
  chipSeed: 31,
  inkOctaves: 2,
  inkSeed: 23,
  margin: 14,
  edgeThreshold: 0.8,
  warpFrequency: 0.03,
  warpSeed: 3,
  squashFrequency: 0.14,
  squashSeed: 37,
  pitRadius: 0
};
var TEXT = {
  pooling: 0.25,
  grainFrequency: 0.88,
  displace: 0.65,
  warp: 0,
  gain: GAIN,
  feather: FEATHER,
  squash: 0.7,
  rim: 0,
  deboss: 0,
  chipFrequency: 1.05,
  chipAmount: 0.2,
  voidFrequency: 0.35,
  voidThreshold: 0.6,
  voidHardness: 40,
  voidOctaves: 3,
  voidSeed: 71,
  round: false,
  roundThreshold: 0.41,
  chipEdge: 3,
  fade: 1,
  inkFrequency: 0.065,
  inkFloor: 0.58,
  grainOctaves: 3,
  chipOctaves: 4,
  seed: 9,
  chipSeed: 27,
  inkOctaves: 2,
  inkSeed: 23,
  margin: 16,
  edgeThreshold: 0.8,
  warpFrequency: 0.03,
  warpSeed: 3,
  squashFrequency: 0.14,
  squashSeed: 37,
  pitRadius: 0
};
var HEADING = {
  pooling: 0,
  grainFrequency: 0.6,
  displace: 0.65,
  warp: 0.4,
  gain: GAIN,
  feather: FEATHER,
  squash: 0.8,
  rim: 0,
  deboss: 0.35,
  chipFrequency: 0.5,
  chipAmount: 0.32,
  voidFrequency: 0.35,
  voidThreshold: 0.645,
  voidHardness: 40,
  voidOctaves: 3,
  voidSeed: 71,
  round: 3,
  roundThreshold: 0.48,
  chipEdge: 5,
  fade: 1,
  inkFrequency: 0.08,
  inkFloor: 0.55,
  grainOctaves: 3,
  chipOctaves: 4,
  seed: 13,
  chipSeed: 19,
  inkOctaves: 2,
  inkSeed: 23,
  margin: 26,
  edgeThreshold: 0.8,
  warpFrequency: 0.03,
  warpSeed: 3,
  squashFrequency: 0.14,
  squashSeed: 37,
  pitRadius: 1
};
var LARGE = {
  grainFrequency: 0.34,
  displace: 1.2,
  warp: 0.8,
  gain: GAIN,
  feather: FEATHER,
  squash: 0.8,
  rim: 0,
  deboss: 0.35,
  inkFrequency: 0.06,
  inkFloor: 0.55,
  pinFrequency: 0.55,
  pinAmount: 1 / 12,
  voidFrequency: 0.35,
  voidThreshold: 0.63,
  voidHardness: 40,
  voidOctaves: 3,
  voidSeed: 71,
  round: false,
  roundThreshold: 0.49,
  chipEdge: 5,
  fade: 1,
  grainOctaves: 3,
  inkOctaves: 2,
  pinOctaves: 2,
  seed: 7,
  inkSeed: 23,
  pinSeed: 47,
  margin: 12,
  edgeThreshold: 0.8,
  warpFrequency: 0.02,
  warpSeed: 3,
  squashFrequency: 0.14,
  squashSeed: 37,
  pitRadius: 1
};
var wearMask = (input, out, amount) => {
  const depth = +(0.85 * (1 - Math.exp(-4 * Math.max(0, amount)))).toFixed(4);
  return `  <feComponentTransfer in="${input}" result="${out}Shape"><feFuncA type="linear" slope="8" intercept="-4.2"/></feComponentTransfer>
  <feComponentTransfer in="${out}Shape" result="${out}"><feFuncA type="linear" slope="${depth}"/></feComponentTransfer>
`;
};
var clamp01 = (n) => Math.max(0, Math.min(1, n));
var voidPass = (t, input, strength, interior) => {
  const threshold = clamp01(t.voidThreshold);
  if (threshold >= 1 || strength <= 0) return { markup: "", out: input };
  const k = t.voidHardness;
  return {
    markup: `  <feTurbulence type="fractalNoise" baseFrequency="${t.voidFrequency}" numOctaves="${t.voidOctaves}" seed="${t.voidSeed}" result="vn"/>
  <feColorMatrix in="vn" type="luminanceToAlpha" result="vnl"/>
  <feComponentTransfer in="vnl" result="vmShape"><feFuncA type="linear" slope="${k}" intercept="${+(-k * threshold).toFixed(3)}"/></feComponentTransfer>
  <feComponentTransfer in="vmShape" result="vm"><feFuncA type="linear" slope="${+(0.9 * strength / (strength + 0.2)).toFixed(3)}"/></feComponentTransfer>
  ${interior ? `<feComposite in="vm" in2="${interior}" operator="in" result="vmi"/>
  ` : ""}<feComposite in="${input}" in2="${interior ? "vmi" : "vm"}" operator="out" result="voided"/>
`,
    out: "voided"
  };
};
var UM_PER_PX = 25400 / 96;
var SPREAD = 132;
var TROUGH = 150;
var kernelOf = (um, density, floor = 0) => {
  const sigma = Math.max(floor, um / UM_PER_PX * density, 0.3);
  const half = Math.min(3, Math.max(1, Math.ceil(2 * sigma)));
  const at = Array.from({ length: half * 2 + 1 }, (_, i) => Math.exp(-((i - half) ** 2) / (2 * sigma * sigma)));
  const matrix = at.flatMap((y) => at.map((x) => Math.round(x * y * 1e3)));
  return { order: half * 2 + 1, matrix: matrix.join(" "), divisor: matrix.reduce((a, b) => a + b, 0), sigma };
};
var WIDTH = { 3: 94, 5: 132 };
var convolve = (input, k, out) => `  <feConvolveMatrix in="${input}" order="${k.order}" kernelMatrix="${k.matrix}" divisor="${k.divisor}" edgeMode="none" result="${out}"/>
`;
var normalCdf = (z) => {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const erf = 1 - t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x);
  return z < 0 ? (1 - erf) / 2 : (1 + erf) / 2;
};
var gainPass = (t, input, strength, density, out) => {
  const gain = t.gain * strength;
  if (gain <= 0) return { markup: "", out: input };
  const k = kernelOf(SPREAD, density);
  const level = normalCdf(-gain / SPREAD);
  const slope = Math.max(2.5 * k.sigma / (1 + t.feather), 0.5 / level);
  const scale = t.squash * strength;
  const wobble = scale > 0 ? `  <feTurbulence type="fractalNoise" baseFrequency="${t.squashFrequency}" numOctaves="2" seed="${t.squashSeed}" result="sq"/>
  <feDisplacementMap in="spread" in2="sq" scale="${+scale.toFixed(3)}" xChannelSelector="R" yChannelSelector="G" result="squashed"/>
` : "";
  return {
    markup: `${convolve(input, k, "b")}  <feComponentTransfer in="b" result="spread"><feFuncA type="linear" slope="${+slope.toFixed(3)}" intercept="${+(0.5 - slope * level).toFixed(4)}"/></feComponentTransfer>
${wobble}  <feComposite in="${input}" in2="${scale > 0 ? "squashed" : "spread"}" operator="over" result="${out}"/>
`,
    out
  };
};
var roundFilter = (t, density, out) => {
  if (!t.round) return { markup: "", out: "SourceGraphic" };
  const K = 60;
  return {
    markup: `${convolve("SourceGraphic", kernelOf(WIDTH[t.round], density), "rb")}  <feMorphology in="SourceGraphic" operator="dilate" radius="1" result="roundTone"/>
  <feComposite in="rb" in2="roundTone" operator="arithmetic" k1="0" k2="${K}" k3="${+(-K * t.roundThreshold).toFixed(2)}" k4="0" result="roundMask"/>
  <feComposite in="roundTone" in2="roundMask" operator="in" result="${out}"/>
`,
    out
  };
};
var edgeBand = (t, input, density) => {
  if (!t.chipEdge) return { markup: "", out: "" };
  const K = 60;
  return {
    markup: `${convolve(input, kernelOf(WIDTH[t.chipEdge], density, 0.6), "eb")}  <feComponentTransfer in="eb" result="einner"><feFuncA type="linear" slope="${K}" intercept="${+(-K * t.edgeThreshold).toFixed(2)}"/></feComponentTransfer>
  <feComposite in="${input}" in2="einner" operator="out" result="eband"/>
`,
    out: "eband"
  };
};
var rimPass = (rim, shape, input, density, out) => {
  if (rim <= 0) return { markup: "", out: input };
  const slope = 4 * Math.min(1, rim);
  return {
    markup: `${convolve(shape, kernelOf(TROUGH, density), "deep")}  <feComponentTransfer in="deep" result="trough"><feFuncA type="linear" slope="${+slope.toFixed(3)}" intercept="${+(-0.75 * slope).toFixed(3)}"/></feComponentTransfer>
  <feComposite in="${input}" in2="trough" operator="out" result="${out}"/>
`,
    out
  };
};
var fadePass = (fade, input, out) => fade >= 1 ? { markup: "", out: input } : {
  markup: `  <feComponentTransfer in="${input}" result="${out}"><feFuncA type="linear" slope="${+fade.toFixed(3)}"/></feComponentTransfer>
`,
  out
};
var TOOTH = 0.55;
var densityMask = (t, floor, out) => {
  const K = 3.2;
  const thin = +(1 - 1.35 * (1 - floor)).toFixed(3);
  return `  <feTurbulence type="fractalNoise" baseFrequency="${t.inkFrequency}" numOctaves="${t.inkOctaves}" seed="${t.inkSeed}" result="${out}N"/>
  <feColorMatrix in="${out}N" type="luminanceToAlpha" result="${out}L"/>
  <feComponentTransfer in="${out}L" result="${out}S"><feFuncA type="linear" slope="${K}" intercept="${+(0.5 - 0.5 * K).toFixed(3)}"/></feComponentTransfer>
  <feTurbulence type="fractalNoise" baseFrequency="${TOOTH}" numOctaves="2" seed="${t.inkSeed + 8}" result="${out}T"/>
  <feColorMatrix in="${out}T" type="luminanceToAlpha" result="${out}G"/>
  <feComposite in="${out}S" in2="${out}G" operator="arithmetic" k2="1.6" k3="5" k4="-1.6" result="${out}C"/>
  <feComponentTransfer in="${out}C" result="${out}"><feFuncA type="table" tableValues="${Math.max(0, thin)} 1"/></feComponentTransfer>
`;
};
var inkPass = (t, input, strength, out) => {
  const floor = clamp01(1 - (1 - t.inkFloor) * strength);
  if (floor >= 1) return { markup: "", out: input };
  return {
    markup: `${densityMask(t, floor, "cinkmask")}  <feComposite in="${input}" in2="cinkmask" operator="in" result="${out}"/>
`,
    out
  };
};
var debossPass = (t, shape, ink2, strength, density, out) => {
  const depth = Math.min(1, t.deboss * strength);
  if (depth <= 0 || t.pitRadius <= 0) return { markup: "", out: ink2 };
  const shade = +(0.16 * depth).toFixed(3);
  const light = +(0.1 * depth).toFixed(3);
  const soften = (input, out2) => convolve(input, kernelOf(WIDTH[3], density), out2);
  return {
    markup: `  <feMorphology in="${shape}" operator="dilate" radius="${t.pitRadius}" result="pit"/>
  <feOffset in="pit" dx="1" dy="1" result="pitSE"/>
  <feComposite in="pit" in2="pitSE" operator="out" result="wallNW"/>
  <feComposite in="wallNW" in2="${ink2}" operator="out" result="wallNWp"/>
${soften("wallNWp", "wallNWs")}  <feColorMatrix in="wallNWs" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${shade} 0" result="shade"/>
  <feOffset in="pit" dx="-1" dy="-1" result="pitNW"/>
  <feComposite in="pit" in2="pitNW" operator="out" result="wallSE"/>
  <feComposite in="wallSE" in2="${ink2}" operator="out" result="wallSEp"/>
${soften("wallSEp", "wallSEs")}  <feColorMatrix in="wallSEs" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${light} 0" result="light"/>
  <feMerge result="${out}"><feMergeNode in="shade"/><feMergeNode in="light"/><feMergeNode in="${ink2}"/></feMerge>
`,
    out
  };
};
var warpPass = (t, input, strength) => {
  const scale = t.warp * strength;
  if (scale <= 0) return { markup: "", out: input };
  return {
    markup: `  <feTurbulence type="fractalNoise" baseFrequency="${t.warpFrequency}" numOctaves="1" seed="${t.warpSeed}" result="wp"/>
  <feDisplacementMap in="${input}" in2="wp" scale="${+scale.toFixed(3)}" xChannelSelector="R" yChannelSelector="G" result="warped"/>
`,
    out: "warped"
  };
};
var poolingPass = (amount, input, density) => {
  if (amount <= 0) return { markup: "", out: input };
  const control = clamp01(amount);
  const opacity = control <= 0.5 ? control * 1.4 : 0.7 + (control - 0.5) * 0.6;
  return {
    markup: `${convolve(input, kernelOf(WIDTH[3], density), "poolBlur")}  <feComponentTransfer in="poolBlur" result="poolDense"><feFuncA type="linear" slope="3" intercept="-1"/></feComponentTransfer>
  <feComponentTransfer in="poolDense" result="poolInk"><feFuncA type="linear" slope="${+opacity.toFixed(4)}"/></feComponentTransfer>
  <feComposite in="${input}" in2="poolInk" operator="over" result="pooled"/>
`,
    out: "pooled"
  };
};
var chipFilter = (id, t, strength, density) => {
  const size2 = 100 + t.margin * 2;
  const shaped = roundFilter(t, density, "shaped");
  const warped = warpPass(t, shaped.out, strength);
  const band = edgeBand(t, "rough", density);
  const gap = voidPass(t, "chipped", strength, band.out ? "einner" : void 0);
  const gained = gainPass(t, gap.out, strength, density, "hard");
  const pooled = poolingPass(t.pooling * strength, gained.out, density);
  const inked = inkPass(t, pooled.out, strength, "inked");
  const rim = rimPass(t.rim, "rough", inked.out, density, "rimmed");
  const fade = fadePass(t.fade, rim.out, "faded");
  const deboss = debossPass(t, "rough", fade.out, strength, density, "pressed");
  return `
<filter id="${id}" x="-${t.margin}%" y="-${t.margin}%" width="${size2}%" height="${size2}%" color-interpolation-filters="sRGB">
${shaped.markup}${warped.markup}  <feTurbulence type="fractalNoise" baseFrequency="${t.grainFrequency}" numOctaves="${t.grainOctaves}" seed="${t.seed}" result="fib"/>
  <feDisplacementMap in="${warped.out}" in2="fib" scale="${+(t.displace * strength).toFixed(3)}" xChannelSelector="R" yChannelSelector="G" result="rough"/>
  <feTurbulence type="fractalNoise" baseFrequency="${t.chipFrequency}" numOctaves="${t.chipOctaves}" seed="${t.chipSeed}" result="mot"/>
  <feColorMatrix in="mot" type="luminanceToAlpha" result="motl"/>
${wearMask("motl", "chip", t.chipAmount * strength)}${band.markup}${band.out ? `  <feComposite in="chip" in2="${band.out}" operator="in" result="chipRim"/>
` : ""}  <feComposite in="rough" in2="${band.out ? "chipRim" : "chip"}" operator="out" result="chipped"/>
${gap.markup}${gained.markup}${pooled.markup}${inked.markup}${rim.markup}${fade.markup}${deboss.markup}</filter>`;
};
var inkFilter = (id, t, strength, density) => {
  const size2 = 100 + t.margin * 2;
  const shaped = roundFilter(t, density, "shaped");
  const warped = warpPass(t, shaped.out, strength);
  const band = edgeBand(t, "rough", density);
  const gap = voidPass(t, "chipped", strength, band.out ? "einner" : void 0);
  const gained = gainPass(t, gap.out, strength, density, "hard");
  const inked = inkPass(t, gained.out, strength, "inked");
  const rim = rimPass(t.rim, "rough", inked.out, density, "rimmed");
  const fade = fadePass(t.fade, rim.out, "faded");
  const deboss = debossPass(t, "rough", fade.out, strength, density, "pressed");
  return `
<filter id="${id}" x="-${t.margin}%" y="-${t.margin}%" width="${size2}%" height="${size2}%" color-interpolation-filters="sRGB">
${shaped.markup}${warped.markup}  <feTurbulence type="fractalNoise" baseFrequency="${t.grainFrequency}" numOctaves="${t.grainOctaves}" seed="${t.seed}" result="fib"/>
  <feDisplacementMap in="${warped.out}" in2="fib" scale="${+(t.displace * strength).toFixed(3)}" xChannelSelector="R" yChannelSelector="G" result="rough"/>
  <feTurbulence type="fractalNoise" baseFrequency="${t.pinFrequency}" numOctaves="${t.pinOctaves}" seed="${t.pinSeed}" result="pin"/>
  <feColorMatrix in="pin" type="luminanceToAlpha" result="pinl"/>
${wearMask("pinl", "pinmask", t.pinAmount * strength)}${band.markup}${band.out ? `  <feComposite in="pinmask" in2="${band.out}" operator="in" result="pinRim"/>
` : ""}  <feComposite in="rough" in2="${band.out ? "pinRim" : "pinmask"}" operator="out" result="chipped"/>
${gap.markup}${gained.markup}${inked.markup}${rim.markup}${fade.markup}${deboss.markup}</filter>`;
};
var FILTER_VARIANTS = {
  /** 新字新墨，幾乎不破。小字級的內文或介面用。 */
  clean: { strength: 0.35 },
  /**
   * 吃墨：滾筒上墨太多，筆畫胖一圈、小字的字腔開始填滿，但不太破。
   */
  inky: {
    small: { gain: 80, pooling: 0.45, chipAmount: 0.04, voidThreshold: 0.9 },
    text: { gain: 80, pooling: 0.45, chipAmount: 0.04, voidThreshold: 0.9 },
    heading: { gain: 80, chipAmount: 0.08, voidThreshold: 0.92 },
    large: { gain: 80, inkFloor: 0.78, pinAmount: 0.02, voidThreshold: 0.92 }
  }
};
var VARIANT_NAMES = Object.keys(FILTER_VARIANTS);
var oneSet = (idPrefix, tuning, density) => {
  const strength = Math.max(0, tuning.strength ?? 1);
  if (strength === 0) {
    return ["s", "t", "d", "x"].map((tier) => `<filter id="${idPrefix}-${tier}"><feOffset in="SourceGraphic" dx="0" dy="0"/></filter>`).join("\n");
  }
  return [
    chipFilter(`${idPrefix}-s`, { ...SMALL, ...tuning.small }, strength, density),
    chipFilter(`${idPrefix}-t`, { ...TEXT, ...tuning.text }, strength, density),
    chipFilter(`${idPrefix}-d`, { ...HEADING, ...tuning.heading }, strength, density),
    inkFilter(`${idPrefix}-x`, { ...LARGE, ...tuning.large }, strength, density)
  ].join("\n");
};
var filtersMarkup = (idPrefix = "lp", tuning = {}, variants = false, density = 2) => {
  const sets = [oneSet(idPrefix, tuning, density)];
  if (variants) {
    for (const [name, v] of Object.entries(FILTER_VARIANTS)) {
      sets.push(oneSet(`${idPrefix}-${name}`, { ...tuning, ...v }, density));
    }
  }
  return sets.join("\n");
};
var FILTER_DEFAULTS = { small: SMALL, text: TEXT, heading: HEADING, large: LARGE };

// src/css/texture.ts
var grainUri = (size2, freq, octaves, opacity) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${size2}' height='${size2}'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${octaves}' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='${size2}' height='${size2}' filter='url(%23n)' opacity='${opacity}'/%3E%3C/svg%3E")`;
var variantCss = (prefix) => VARIANT_NAMES.map((v) => `.lp-${v} { ${["s", "t", "d", "x"].map((t) => `--lp-${t}: url(#${prefix}-${v}-${t});`).join(" ")} }`).join("\n");
var textureCss = (o) => `${o.variants ? variantCss(o.idPrefix) + "\n" : ""}
.lp .sg, .lp .tp, .lp p { filter: var(--lp-t); }
.lp .lbl { filter: var(--lp-s); }
.lp h1, .lp h2, .lp h1.sg, .lp h2.sg, .lp .stamp, .lp .bar { filter: var(--lp-d); }
.lp .stamp .sg, .lp .bar .sg { filter: none; }
/* \u9019\u88E1\u53EA\u7D66\u6C92\u6A19\u5B57\u865F\u7684\u5167\u5BB9\u4E00\u500B\u5408\u7406\u7684\u9810\u8A2D\u3002\u8981\u6307\u5B9A\u54EA\u4E00\u652F\uFF0C\u7528\u5B57\u865F class \u6216 .lp-f-*\uFF0C\u898B css/sizes\u3002 */

/**
 * \u4E00\u5F35\u7D19\uFF0C\u4E0D\u7528\u52A0\u4EFB\u4F55\u5143\u7D20\u3002\u7E96\u7DAD\u3001\u66DD\u5149\u4E0D\u5747\u3001\u566A\u9EDE\u90FD\u6536\u9032 ::before \u8207 ::after\u3002
 *
 * \u70BA\u4EC0\u9EBC\u662F\u5169\u500B\u800C\u4E0D\u662F\u4E00\u500B\uFF1A\u566A\u9EDE\u5F97\u58D3\u5728\u5B57\u4E0A\u9762\uFF08multiply\uFF09\uFF0C\u5176\u9918\u5E7E\u5C64\u5728\u5B57\u4E0B\u9762\u3002
 * \u80CC\u666F\u6C38\u9060\u5728\u5167\u5BB9\u4E4B\u5F8C\uFF0C\u6240\u4EE5\u55AE\u9760 background \u505A\u4E0D\u5230 \u2014\u2014 \u525B\u597D\u5169\u500B pseudo \u5C0D\u61C9\u5169\u908A\u3002
 *
 * \u4EE3\u50F9\u662F\u76F4\u63A5\u5B50\u5143\u7D20\u6703\u88AB\u8A2D\u6210 position:relative\uFF08z-index \u624D\u54AC\u5F97\u4F4F\uFF09\uFF0C\u5167\u5BB9\u624D\u593E\u5F97\u9032\u4E2D\u9593\u3002
 * \u9700\u8981\u5404\u5C64\u7368\u7ACB\u64FA\u4F4D\u7684\uFF08\u4F8B\u5982\u8CEA\u611F\u8981\u5EF6\u4F38\u5230\u5BB9\u5668\u4E4B\u5916\uFF09\uFF0C\u9084\u662F\u7528\u4E0B\u9762\u90A3\u7D44\u660E\u78BA\u758A\u5C64\u3002
 *
 * \u88DD\u8A02\u9670\u5F71\u8207\u9AD2\u6C61\u4E0D\u5728\u9019\u88E1 \u2014\u2014 \u90A3\u5169\u500B\u662F\u6558\u4E8B\u9053\u5177\u4E0D\u662F\u7D19\u7684\u7269\u7406\u6027\u8CEA\uFF0C\u8981\u7684\u4EBA\u81EA\u5DF1\u52A0 <i>\u3002
 */
.lp-paper { position: relative; isolation: isolate; }
.lp-paper > * { position: relative; z-index: 1; }
.lp-paper::before, .lp-paper::after { content: ''; position: absolute; inset: 0; pointer-events: none; }
.lp-paper::before {
  z-index: 0;
  opacity: var(--texture);
  background-image:
    radial-gradient(115% 62% at 50% 26%, rgba(255, 255, 255, .2), transparent 62%),
    radial-gradient(100% 70% at 50% 104%, rgba(22, 19, 15, .04), transparent 72%),
    repeating-linear-gradient(0deg, rgba(22, 19, 15, .03) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(90deg, rgba(22, 19, 15, .02) 0 1px, transparent 1px 4px);
}
/* .34 \u7684\u5C64\u500D\u7387\u9810\u4E58\u9032 SVG \u81EA\u5DF1\u7684 opacity \u2014\u2014 \u4E00\u500B pseudo \u53EA\u6709\u4E00\u500B opacity \u53EF\u7528\u3002 */
.lp-paper::after {
  z-index: 2;
  mix-blend-mode: multiply;
  opacity: var(--texture);
  background-image: ${grainUri(170, "0.82", 4, "0.211")};
}

.lp-fibre, .lp-expose, .lp-grain, .lp-dirt, .lp-spine { position: absolute; inset: 0; pointer-events: none; }
.lp-fibre {
  z-index: 0;
  opacity: var(--texture);
  background-image:
    repeating-linear-gradient(0deg, rgba(22, 19, 15, .03) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(90deg, rgba(22, 19, 15, .02) 0 1px, transparent 1px 4px);
}
.lp-expose {
  z-index: 0;
  opacity: var(--texture);
  background:
    radial-gradient(115% 62% at 50% 26%, rgba(255, 255, 255, .2), transparent 62%),
    radial-gradient(100% 70% at 50% 104%, rgba(22, 19, 15, .04), transparent 72%);
}
.lp-spine {
  z-index: 0;
  right: auto;
  width: 118px;
  opacity: calc(.24 * var(--texture));
  background: linear-gradient(90deg, rgba(22, 19, 15, .85), rgba(22, 19, 15, .16) 46%, transparent);
}
.lp-grain {
  z-index: 2;
  mix-blend-mode: multiply;
  opacity: calc(.34 * var(--texture));
  background-image: ${grainUri(170, "0.82", 4, "0.62")};
}
.lp-dirt { z-index: 2; opacity: var(--texture); }
.lp-dirt i {
  position: absolute;
  display: block;
  border-radius: 50%;
  background: rgba(22, 19, 15, .46);
}
.lp-dirt i.hair { border-radius: 0; height: 1px; background: rgba(22, 19, 15, .28); }
`;

// src/css/typeset.ts
var faces = `
.lp .sg { font-family: var(--type); text-shadow: 0 0 .6px color-mix(in srgb, var(--ink) 60%, transparent); }
.lp .tp { font-family: var(--latin); text-shadow: .35px .3px 0 color-mix(in srgb, var(--ink) 20%, transparent), 1.3px 1.2px 0 color-mix(in srgb, var(--ink) 10%, transparent); }
.lp .lbl {
  font-family: var(--latin);
  font-size: 10px;
  letter-spacing: .2em;
  color: var(--ink3);
  text-transform: uppercase;
}
.lp h1, .lp h2 { margin: 0; font-weight: 600; }

.lp .bar {
  display: inline-block;
  inline-size: var(--bar-w, 42px);
  block-size: .95em;
  background: var(--ink);
  border-radius: 1px;
  vertical-align: -.12em;
}
`;
var jitterGeometry = `
.lp-ch { opacity: 1; }
.lp-ch.cj { display: inline-block; }
.lp-ch:not(.cj) { position: relative; }
.lp-ch:not(.cj):nth-child(19n+8) { top: calc(0.0375em * var(--lean)); }
.lp-ch:not(.cj):nth-child(29n+3) { top: calc(-0.0375em * var(--lean)); }
.lp-ch:not(.cj):nth-child(43n+17) { display: inline-block; transform: rotate(calc(2.4deg * var(--lean))); }
.lp-ch:not(.cj):nth-child(59n+31) { display: inline-block; transform: rotate(calc(-2.8deg * var(--lean))); top: calc(0.025em * var(--lean)); }
.lp-ch.cj:nth-child(3n+1) { transform: rotate(calc(.45deg * var(--lean))) translateX(calc(0.0187em * var(--lean))); }
.lp-ch.cj:nth-child(5n+2) { transform: rotate(calc(-.55deg * var(--lean))) translateX(calc(-0.0219em * var(--lean))); }
.lp-ch.cj:nth-child(7n+4) { transform: translateY(calc(0.0312em * var(--lean))) rotate(calc(.25deg * var(--lean))); }
.lp-ch.cj:nth-child(17n+3) { transform: rotate(calc(-.3deg * var(--lean))) translateY(calc(-0.025em * var(--lean))); }
.lp-ch.cj:nth-child(19n+7) { transform: rotate(calc(2.6deg * var(--lean))) translateY(calc(0.0437em * var(--lean))); }
.lp-ch.cj:nth-child(23n+11) { transform: rotate(calc(.2deg * var(--lean))); }
.lp-ch.cj:nth-child(29n+17) { transform: rotate(calc(-3.2deg * var(--lean))) translateX(calc(0.0375em * var(--lean))); }
.lp-ch.cj:nth-child(31n+5) { transform: rotate(calc(1.9deg * var(--lean))) translateX(calc(-0.0563em * var(--lean))) translateY(calc(0.0375em * var(--lean))); }
.lp-ch.cj:nth-child(41n+23) { transform: rotate(calc(-2.3deg * var(--lean))) translateY(calc(-0.0437em * var(--lean))); }
`;
var jitterWeight = `
.lp-ch:not(.cj):nth-child(4n+1) { color: color-mix(in srgb, var(--ink) calc(100% - 13% * var(--weight)), transparent); }
.lp-ch:not(.cj):nth-child(7n+4) { color: color-mix(in srgb, var(--ink) calc(100% - 32% * var(--weight)), transparent); }
.lp-ch:not(.cj):nth-child(11n+6) { color: color-mix(in srgb, var(--ink) calc(100% - 48% * var(--weight)), transparent); }
.lp-ch:not(.cj):nth-child(29n+3) { color: color-mix(in srgb, var(--ink) calc(100% - 19% * var(--weight)), transparent); }
.lp-ch:not(.cj):nth-child(5n+2) { text-shadow: calc(.64px * var(--weight)) 0 0 color-mix(in srgb, var(--ink) 82%, transparent); }
.lp-ch:not(.cj):nth-child(8n+5) { text-shadow: calc(.56px * var(--weight)) calc(.48px * var(--weight)) 0 color-mix(in srgb, var(--ink) 72%, transparent); }
.lp-ch:not(.cj):nth-child(13n+3) { text-shadow: calc(-.56px * var(--weight)) 0 0 color-mix(in srgb, var(--ink) 68%, transparent), calc(.56px * var(--weight)) 0 0 color-mix(in srgb, var(--ink) 68%, transparent); }
.lp-ch.cj:nth-child(11n+6) { color: color-mix(in srgb, var(--ink) calc(100% - 30% * var(--weight)), transparent); }
.lp-ch.cj:nth-child(17n+3) { color: color-mix(in srgb, var(--ink) calc(100% - 52% * var(--weight)), transparent); }
.lp-ch.cj:nth-child(29n+13) { color: color-mix(in srgb, var(--ink) calc(100% - 80% * var(--weight)), transparent); }
.lp-ch.cj:nth-child(13n+8) { text-shadow: calc(.45px * var(--weight)) 0 0 var(--ink), calc(-.45px * var(--weight)) 0 0 var(--ink), 0 calc(.45px * var(--weight)) .3px var(--ink); }
.lp-ch.cj:nth-child(23n+11) { text-shadow: calc(.35px * var(--weight)) calc(.35px * var(--weight)) 0 var(--ink); }
`;
var jitterOff = `
.lp-flat .lp-ch { transform: none !important; top: 0 !important; }
.lp-even .lp-ch, .lp-even .lp-ch.cj { color: inherit !important; text-shadow: inherit !important; }
`;
var grid = `
.lp-v { writing-mode: vertical-rl; }
/* \u53F3\u8D77\u6A6B\u6392\u3002\u6F22\u5B57\u7684 bidi \u985E\u5225\u662F\u5F37 L\uFF0C\u5149\u9760 direction \u4E0D\u6703\u53CD\u904E\u4F86\uFF0C\u8981 override \u624D\u884C\u3002
   DOM \u9806\u5E8F\u4E0D\u8B8A\uFF0C\u6240\u4EE5\u9078\u53D6\u8207\u8907\u88FD\u51FA\u4F86\u7684\u5B57\u5E8F\u4ECD\u7136\u662F\u5C0D\u7684\u3002 */
.lp-rtl { direction: rtl; unicode-bidi: bidi-override; }
/* \u76F4\u6392\u683C\u5B50\uFF1A\u628A\u300C\u6A19\u7C64\uFF0B\u5167\u5BB9\u300D\u7576\u4E00\u7D44\uFF0C\u6CBF\u6C34\u5E73\uFF08\u5340\u584A\u8EF8\uFF09\u7F6E\u4E2D\uFF0C\u624D\u6703\u5750\u5728\u683C\u7DDA\u6B63\u4E2D\u9593\u3002 */
.lp-cell { display: flex; flex-direction: column; justify-content: center; align-items: flex-start; }
.lp-typed, .lp-typed p { line-height: var(--pitch); }
.lp-typed p { margin: 0; }
/* \u7A3F\u7D19\u683C\u7DDA\u3002\u7DDA\u756B\u5728\u5B57\u884C\u4E4B\u9593\uFF0C\u65B9\u5411\u8207\u66F8\u5BEB\u65B9\u5411\u76F8\u53CD\uFF1A\u76F4\u66F8 .lp-ruled\uFF0C\u6A6B\u66F8 .lp-ruled-h\u3002 */
.lp-ruled { background-image: repeating-linear-gradient(270deg, transparent 0 calc(var(--pitch) - 1px), var(--ruled) calc(var(--pitch) - 1px) var(--pitch)); }
.lp-ruled-h { background-image: repeating-linear-gradient(180deg, transparent 0 calc(var(--pitch) - 1px), var(--ruled) calc(var(--pitch) - 1px) var(--pitch)); }
`;
var typesetCss = (o) => {
  const fontFace = o.punctFont ? `
@font-face {
  font-family: '${o.punctFont.family}';
  src: url('${o.punctFont.src}') format('woff2');
  font-weight: ${o.punctFont.weight};
  font-display: block;
  unicode-range: ${o.punctFont.unicodeRange};
}
` : "";
  return [fontFace, faces, jitterGeometry, jitterWeight, jitterOff, grid].join("\n");
};

// src/css/sizes.ts
var tierFor = (pt) => pt <= 8 ? "s" : pt <= 17 ? "t" : pt <= 30 ? "d" : "x";
var size = (id, name, pt) => ({ id, name, pt, tier: tierFor(pt) });
var HAO_SIZES = [
  size("sz-0", "\u521D\u865F", 42),
  size("sz-1", "\u4E00\u865F", 27.5),
  size("sz-2", "\u4E8C\u865F", 21),
  size("sz-3", "\u4E09\u865F", 15.75),
  size("sz-4", "\u56DB\u865F", 13.75),
  size("sz-5", "\u4E94\u865F", 10.5),
  size("sz-6", "\u516D\u865F", 7.875)
];
var LATIN_SIZES = [
  size("canon", "Canon", 48),
  size("doublepica", "Double Pica", 24),
  size("doublesmallpica", "Double Small Pica", 22),
  size("paragon", "Paragon", 20),
  size("greatprimer", "Great Primer", 18),
  size("columbian", "Columbian", 16),
  size("twolinebrevier", "Two-line Brevier", 16),
  size("english", "English", 14),
  size("threelinediamond", "Three-line Diamond", 13.5),
  size("pica", "Pica", 12),
  size("smallpica", "Small Pica", 11),
  size("longprimer", "Long Primer", 10),
  size("bourgeois", "Bourgeois", 9),
  size("brevier", "Brevier", 8),
  size("minion", "Minion", 7),
  size("nonpareil", "Nonpareil", 6),
  size("agate", "Agate", 5.5),
  size("pearl", "Pearl", 5),
  size("diamond", "Diamond", 4.5)
];
var ALL_SIZES = [...HAO_SIZES, ...LATIN_SIZES];
var sizesCss = (_o) => {
  const sizeRules = ALL_SIZES.map(
    (s) => `.lp .lp-${s.id} { font-size: calc(${s.pt}pt * var(--lp-scale, 1)); filter: var(--lp-${s.tier}); }`
  ).join("\n");
  const tierRules = ["s", "t", "d", "x"].map((t) => `.lp .lp-f-${t} { filter: var(--lp-${t}); }`).join("\n");
  return `${sizeRules}
${tierRules}
`;
};

// src/styles.ts
var letterpressCss = (options = {}) => {
  const o = resolveOptions(options);
  return [tokensCss(o), textureCss(o), typesetCss(o), sizesCss(o)].join("\n");
};

// src/press.ts
var NEUTRAL_PRESS = { ink: 1, pressure: 1, roughness: 1, absorbency: 1, wear: 1, unevenness: 1 };
var resolvePress = (p) => {
  const { paper, ...rest } = p;
  const legacy = paper === void 0 ? {} : { roughness: paper, absorbency: paper };
  return { ...NEUTRAL_PRESS, ...legacy, ...rest };
};
var clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
var ramp = (v, at0, at1, at2) => v <= 1 ? at0 + (at1 - at0) * v : at1 + (at2 - at1) * (v - 1);
var FILM = 2;
var SPLIT = 0.45;
var filmOf = (p) => {
  const x = FILM * p.ink;
  const hold = ramp(p.absorbency, 0.45, 0.7, 1);
  const fixed = hold * (1 - Math.exp(-x / hold));
  const free = SPLIT * Math.max(0, x - fixed);
  const smooth = ramp(p.roughness, 1.8, 1, 0.68);
  const worn = 1 - Math.max(0, p.wear - 1) * 0.15;
  const reach = 1.9 * p.pressure * smooth * worn * Math.sqrt(Math.max(1, p.ink));
  return { free, laid: (fixed + free) * Math.min(1, 0.25 + 0.75 * p.pressure) * worn, contact: 1 - Math.exp(-reach * reach) };
};
var REST = filmOf(NEUTRAL_PRESS);
var squeezeOf = (p) => {
  const raw = filmOf(p).free / REST.free * p.pressure;
  const cap = 6;
  return clamp(cap * (1 - Math.exp(-raw / cap)) / (cap * (1 - Math.exp(-1 / cap))), 0, 5);
};
var starveOf = (p) => (REST.contact - filmOf(p).contact) * 0.75 + Math.min(0, p.roughness - 1) * 0.35 + Math.max(0, p.roughness - 1) * 0.12;
var inkedOf = (p) => {
  const dark = (y) => 1 - Math.exp(-1.9 * y);
  return clamp(dark(filmOf(p).laid) / dark(REST.laid), 0.3, 1);
};
var inkEqOf = (p) => clamp(p.ink + Math.max(0, p.pressure - 1) * Math.min(1, p.ink) * 0.2, 0, 2);
var rimOf = (p) => clamp(Math.max(0, p.pressure - 1) * 0.15 * Math.min(1.2, filmOf(p).free / REST.free), 0, 0.18);
var debossOf = (p, base) => clamp(base + Math.max(0, p.pressure - 1) * ramp(p.roughness, 0.4, 1, 1.3), 0, 1);
var inkFloorOf = (p, base) => {
  if (base >= 1) return 1;
  const depth = (1 - base) * ramp(p.unevenness, 0, 1, 1.5) * ramp(p.ink, 1.3, 1, 0.6);
  return clamp(1 - depth, 0.15, 1);
};
var common = (p, d) => ({
  // 圓角是印刷這個動作本身造成的，跟墨量無關，所以核心不動。但積墨的程度會 ——
  // 墨愈多，交會處填得愈滿，門檻就愈低。
  round: d.round,
  // 墨愈多，交會處填得愈滿，門檻就愈低。字愈舊則相反 —— 字面被磨鈍，門檻往上
  // 等於多削掉一點，那就是磨圓。核心大小換不了（3×3 已經是最小的一格），
  // 所以「更圓」只能靠門檻連續地推，不能靠換核心跳一階。
  roundThreshold: d.round ? clamp(
    ramp(inkEqOf(p), d.roundThreshold + 0.02, d.roundThreshold, d.roundThreshold - 0.06) + Math.max(0, p.wear - 1) * 0.06,
    0.2,
    0.6
  ) : d.roundThreshold,
  // 紙愈粗，纖維把筆畫推得愈歪；壓力愈大，紙被壓平，推歪反而變少。
  displace: clamp(d.displace * ramp(p.roughness, 0.4, 1, 1.6) * ramp(p.pressure, 1.5, 1, 0.8), 0, 4),
  // 整條筆畫的彎曲來自紙面起伏，粗紙起伏大；壓力大會把紙壓平，彎得少。
  // 比 displace 對紙的反應緩 —— 纖維推歪是紙的表面，起伏是紙的厚度，後者變化小。
  warp: clamp(d.warp * ramp(p.roughness, 0.6, 1, 1.4) * ramp(p.pressure, 1.3, 1, 0.85), 0, 6),
  rim: rimOf(p),
  deboss: debossOf(p, d.deboss),
  voidThreshold: clamp(d.voidThreshold - starveOf(p) * 0.28, 0.35, 1),
  gain: d.gain * squeezeOf(p),
  feather: clamp(d.feather * ramp(p.absorbency, 0, 1, 2.4), 0, 2),
  // 暈圈的不規則跟著擠出去的墨走：擠得愈遠，邊緣愈不受字面控制。
  squash: clamp(d.squash * Math.sqrt(squeezeOf(p)) * ramp(p.roughness, 0.5, 1, 1.4), 0, 4),
  fade: inkedOf(p)
});
var chip = (p, d) => ({
  ...common(p, d),
  // 小字的窄縫先黏合；墨少時退掉填縫，不靠削除原有筆畫變細。
  pooling: clamp(d.pooling * ramp(inkEqOf(p), 0, 1, 1.5) * ramp(p.absorbency, 0.4, 1, 1.15), 0, 1),
  // 崩角只跟字的年紀有關。新字的缺陷是表面細斑點，舊字是真的崩掉一角 ——
  // 所以年紀一大不只變多，尺度也要變大（頻率降低＝單個缺口變大）。
  chipAmount: clamp(ramp(p.wear, 0, d.chipAmount, d.chipAmount * 2.24), 0, 0.5),
  // 舊字的缺口比新字大，但別放大到內文級數也長出標題那種尺度的blob ——
  // 遠端錨點從 0.4 收到 0.7。缺口變大主要交給邊緣帶去限位，不靠把噪點調粗。
  chipFrequency: clamp(ramp(p.wear, d.chipFrequency * 1.62, d.chipFrequency, d.chipFrequency * 0.7), 0.15, 3),
  chipEdge: d.chipEdge,
  inkFloor: inkFloorOf(p, d.inkFloor)
});
var ink = (p, d) => ({
  ...common(p, d),
  inkFloor: inkFloorOf(p, d.inkFloor),
  // 字面磨損在大字上是砂眼變多，同樣限在邊緣帶內。
  pinAmount: clamp(ramp(p.wear, 0, d.pinAmount, d.pinAmount * 2.4), 0, 0.4),
  chipEdge: d.chipEdge
});
var pressTuning = (p = {}) => {
  const press = resolvePress(p);
  return {
    small: chip(press, FILTER_DEFAULTS.small),
    text: chip(press, FILTER_DEFAULTS.text),
    heading: chip(press, FILTER_DEFAULTS.heading),
    large: ink(press, FILTER_DEFAULTS.large)
  };
};
var pressTexture = (p = {}) => clamp(ramp(resolvePress(p).roughness, 0.35, 1, 1), 0, 1);

// src/redact.ts
var CJ = /[\u2E80-\u9FFF\u3000-\u30FF\uF900-\uFAFF\uFF00-\uFFEF]/;
var splitRedacted = (text) => {
  const out = [];
  for (const chunk of text.split(/(█+)/)) {
    if (chunk.startsWith("\u2588")) {
      out.push({ kind: "bar", units: chunk.length });
      continue;
    }
    for (const char of chunk) {
      if (char === " ") out.push({ kind: "space" });
      else out.push({ kind: "char", char, cj: CJ.test(char) });
    }
  }
  return out;
};
var escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
var redactedHtml = (text, barUnit = 14) => splitRedacted(text).map((token) => {
  if (token.kind === "space") return " ";
  if (token.kind === "bar") return `<span class="lp-ch bar" style="--bar-w:${token.units * barUnit}px"></span>`;
  return `<span class="lp-ch${token.cj ? " cj" : ""}">${escapeHtml(token.char)}</span>`;
}).join("");

// src/mount.ts
var SVG_NS = "http://www.w3.org/2000/svg";
var mount = (options = {}, root = document) => {
  const o = resolveOptions(options);
  const host = root instanceof Document ? root.head : root;
  const style = document.createElement("style");
  style.dataset.letterpress = o.idPrefix;
  style.textContent = letterpressCss(options);
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("style", "position:absolute");
  svg.innerHTML = filtersMarkup(o.idPrefix, o.filters, o.variants, globalThis.devicePixelRatio || 2);
  host.append(style, svg);
  return () => {
    style.remove();
    svg.remove();
  };
};
var redact = (el, barUnit = 14) => {
  if (el.classList.contains("lp-ch")) return;
  for (const node of [...el.childNodes]) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      redact(node, barUnit);
      continue;
    }
    if (node.nodeType !== Node.TEXT_NODE) continue;
    const text = node.textContent ?? "";
    if (!text.trim()) continue;
    const holder = document.createElement("template");
    holder.innerHTML = redactedHtml(text, barUnit);
    node.replaceWith(holder.content);
  }
};
export {
  ALL_SIZES,
  FILTER_DEFAULTS,
  FILTER_VARIANTS,
  HAO_SIZES,
  LATIN_SIZES,
  NEUTRAL_PRESS,
  VARIANT_NAMES,
  filtersMarkup,
  grainUri,
  letterpressCss,
  mount,
  pressTexture,
  pressTuning,
  redact,
  redactedHtml,
  resolveOptions,
  splitRedacted
};

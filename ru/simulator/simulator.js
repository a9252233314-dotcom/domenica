const palette = [
  { code: "09", family: "Бежевый", hex: "#9e8f7b" },
  { code: "11", family: "Коричневый", hex: "#67594c" },
  { code: "266", family: "Красный", hex: "#751c1f" },
  { code: "27", family: "Коричневый", hex: "#554538" },
  { code: "271", family: "Серый", hex: "#525152" },
  { code: "30", family: "Красный", hex: "#832616" },
  { code: "300", family: "Серый", hex: "#7d7d7d" },
  { code: "302", family: "Розовый", hex: "#582e37" },
  { code: "324", family: "Розовый", hex: "#7a4a4a" },
  { code: "336", family: "Серый", hex: "#cdcdcd" },
  { code: "347", family: "Синий", hex: "#58646e" },
  { code: "357", family: "Оранжевый", hex: "#bc863f" },
  { code: "407", family: "Зелёный", hex: "#66613c" },
  { code: "434", family: "Синий", hex: "#1a4c77" },
  { code: "51", family: "Бежевый", hex: "#dcd2bf" },
  { code: "53", family: "Серый", hex: "#353b40" },
  { code: "56", family: "Белый", hex: "#eceadd" },
  { code: "60", family: "Чёрный", hex: "#242e36" },
  { code: "90", family: "Бежевый", hex: "#bdb298" },
  { code: "93", family: "Зелёный", hex: "#323a33" }
];
if (window.SIMULATOR_I18N && window.SIMULATOR_I18N.families) {
  palette.forEach(function(fabric) {
    const translated = window.SIMULATOR_I18N.families[fabric.family];
    if (translated) fabric.family = translated;
  });
}

const parts = {
  "seatL": "Левое сиденье",
  "seatR": "Правое сиденье",
  "baseL": "Корпус слева",
  "baseR": "Корпус справа",
  "arm": "Подлокотник",
  "backL": "Левая спинка",
  "backR": "Правая спинка",
  "pinkL": "Малая подушка слева",
  "pinkR": "Малая подушка справа",
  "sideRear": "Задняя боковая подушка",
  "sideFront": "Передняя боковая подушка"
};
// Each locale's page can inject window.SIMULATOR_I18N (zone/family names and
// message templates) before this script loads, so the same logic/masks/photo
// serve ru/en/hy without a separate copy of this file per language.
const I18N = window.SIMULATOR_I18N || {};
if (I18N.parts) Object.assign(parts, I18N.parts);
const STR = Object.assign({
  emptyResults: "Ничего не найдено.",
  selectedFamilyHint: function(family) { return family + " · перетащите на фото или нажмите «Применить»"; },
  appliedTo: function(code, zoneName) { return code + " применён к зоне «" + zoneName.toLowerCase() + "»."; },
  resetDone: function(code) { return "Все зоны возвращены к Alba " + code + "."; },
  shareCopied: "Ссылка на эту конфигурацию скопирована."
}, I18N.strings || {});

// Visible upholstery boundaries in cropped source-photo pixels (1240 × 1141).
const masks = {
  baseL: [
    [445,922], [442,920], [436,922], [407,921], [57,925], [42,923], [42,996],
    [310,996], [443,994], [443,941]
  ],
  baseR: [
    [451,982], [450,1008], [458,1067], [463,1072], [515,1070], [662,1072], [901,1072],
    [903,1069], [903,987], [898,985], [457,986]
  ],
  arm: [
    [899,811], [883,827], [880,844], [876,844], [875,837], [866,852], [866,872],
    [854,874], [868,878], [896,897], [903,907], [905,1069], [966,1068], [969,1064],
    [973,1067], [977,1052], [977,837], [974,831], [929,813]
  ],
  seatL: [
    [42,847], [41,917], [43,922], [436,920], [444,918], [442,904], [442,867],
    [444,859], [442,857], [442,849], [428,799], [425,795], [387,791], [128,792],
    [124,788], [125,786], [118,782], [118,779], [116,784], [111,784], [72,812],
    [53,831], [47,840], [46,839]
  ],
  seatR: [
    [435,669], [435,788], [432,791], [409,789], [388,790], [407,790], [425,793],
    [430,799], [433,814], [438,827], [444,849], [444,857], [446,859], [444,867],
    [445,919], [447,922], [445,941], [445,985], [449,997], [449,1007], [449,982],
    [451,980], [457,984], [901,984], [903,979], [903,968], [901,966], [901,907],
    [896,899], [870,881], [863,880], [852,874], [842,875], [839,879], [834,879],
    [835,880], [833,882], [810,887], [805,890], [801,890], [797,885], [792,887],
    [786,882], [786,878], [782,878], [761,852], [753,845], [738,836], [730,833],
    [728,835], [721,833], [719,831], [721,828], [720,825], [716,825], [714,823],
    [715,816], [711,818], [708,815], [684,815], [675,811], [649,806], [646,809],
    [635,807], [614,807], [607,809], [586,808], [584,805], [582,809], [577,809],
    [571,804], [563,804], [553,800], [526,801], [519,800], [517,798], [519,796],
    [526,796], [501,796], [493,794], [483,795], [481,793], [447,796], [445,794],
    [437,794], [435,792], [437,771], [437,668]
  ],
  backL: [
    [130,693], [130,716], [128,719], [128,761], [126,763], [126,778], [128,780],
    [123,783], [127,786], [126,788], [128,790], [386,790], [388,788], [409,787],
    [420,789], [433,788], [434,670], [427,664], [412,662], [388,664], [377,662],
    [348,662], [338,664], [336,662], [311,663], [283,661], [269,663], [237,663],
    [231,661], [218,661], [212,663], [198,661], [188,663], [179,661], [167,661],
    [165,663], [143,663], [138,681], [136,683], [134,682], [135,686], [132,688]
  ],
  backR: [
    [437,792], [445,792], [447,794], [460,792], [480,792], [487,785], [496,755],
    [503,741], [504,728], [515,695], [515,689], [518,680], [521,677], [526,677],
    [541,683], [555,685], [599,685], [606,682], [622,680], [625,683], [625,688],
    [627,691], [644,693], [667,693], [679,689], [699,686], [713,681], [715,683],
    [715,687], [710,698], [706,702], [704,718], [700,727], [702,732], [702,729],
    [717,708], [714,704], [737,684], [735,679], [735,669], [730,665], [700,662],
    [680,664], [678,662], [639,663], [632,661], [605,661], [600,663], [596,661],
    [589,663], [564,662], [560,664], [553,662], [549,664], [541,661], [487,661],
    [444,664], [439,668], [439,771]
  ],
  sideRear: [
    [827,667], [800,667], [793,661], [769,665], [765,662], [716,704], [719,708],
    [704,729], [696,751], [692,814], [712,816], [716,805], [726,807], [729,795],
    [789,720], [785,717], [800,700], [802,689], [813,687], [814,679], [821,676],
    [822,670], [829,670]
  ],
  sideFront: [
    [962,699], [892,689], [868,667], [829,667], [829,672], [822,672], [823,676],
    [816,679], [813,689], [804,689], [802,700], [787,717], [791,720], [731,795],
    [728,807], [724,811], [716,807], [716,823], [720,823], [721,831], [730,831],
    [753,843], [790,884], [797,883], [801,888], [833,880], [842,873], [864,872],
    [864,852], [875,835], [878,844], [883,824], [923,799], [938,781], [944,765],
    [938,757], [955,715], [960,713],
    [960,730], [965,707]
  ],
  pinkR: [
    [713,683], [667,695], [621,693], [618,720], [596,770], [593,794], [586,806],
    [649,804], [689,813], [694,751], [701,733], [698,727]
  ],
  pinkL: [
    [521,679], [505,741], [490,783], [482,792], [526,797], [519,800], [582,812],
    [582,805], [591,794], [594,770], [616,720], [619,693], [625,692], [623,683],
    [555,687]
  ]
};

const imageUrl = function(code) { return "/media/alba/" + code + ".webp"; };
const defaultCode = "56";
const stateKey = "domenica-photo-simulator-v1";
let selectedCode = defaultCode;
let activePart = "seatL";
let hoveredPart = "";
let renderVersion = 0;
const assignments = Object.fromEntries(Object.keys(parts).map(part => [part, defaultCode]));
const textures = {};
const canvas = document.getElementById("sofa-canvas");
const context = canvas.getContext("2d");
const baseImage = new Image();
const paletteList = document.getElementById("fabric-list");
const search = document.getElementById("fabric-search");
const familyFilter = document.getElementById("family-filter");
const selectedName = document.getElementById("selected-name");
const selectedFamily = document.getElementById("selected-family");
const selectedPhoto = document.getElementById("selected-photo");
const activeZone = document.getElementById("active-zone");
const statusText = document.getElementById("simulator-status");
const sofaWrap = document.querySelector(".sofa-wrap");
const applyCode = document.getElementById("apply-code");

function getFabric(code) {
  return palette.find(function(item) { return item.code === code; }) || palette[0];
}
function setText(node, value) {
  if (node) node.textContent = value;
}
function readState() {
  const legacy = { body: ["baseL", "baseR"], arms: ["arm"], back: ["backL", "backR"], seat: ["seatL", "seatR"], pillows: ["pinkL", "pinkR", "sideRear", "sideFront"] };
  try {
    const look = new URLSearchParams(location.search).get("look");
    const saved = look ? Object.fromEntries(look.split(",").map(pair => pair.split(":"))) :
      JSON.parse(localStorage.getItem(stateKey) || "{}")?.assignments;
    for (const [key, code] of Object.entries(saved || {})) {
      if (!palette.some(fabric => fabric.code === code)) continue;
      const targets = Object.hasOwn(parts, key) ? [key] : Object.hasOwn(legacy, key) ? legacy[key] : [];
      for (const part of targets) assignments[part] = code;
    }
  } catch {}
}
function writeState() {
  try { localStorage.setItem(stateKey, JSON.stringify({ assignments: assignments })); } catch (error) {}
}
function updateShareUrl() {
  const query = Object.keys(parts).map(function(part) { return part + ":" + assignments[part]; }).join(",");
  const url = new URL(location.href);
  url.search = "?look=" + encodeURIComponent(query);
  history.replaceState(null, "", url);
}
function loadTexture(code) {
  if (textures[code]) return textures[code];
  const image = new Image();
  const promise = new Promise(function(resolve) {
    image.onload = function() { resolve(image); };
    image.onerror = function() { resolve(null); };
  });
  image.src = imageUrl(code);
  textures[code] = promise;
  return promise;
}
// The traced zone outlines are dense with small, closely-spaced points
// (an artifact of how they were originally traced), so connecting them with
// straight lineTo segments draws a visible staircase instead of a smooth
// curve - and dilating that mask just reproduces the same staircase further
// out. Routing the path through a point near each vertex (not the vertex
// itself) with a quadraticCurveTo softens that staircase.
//
// How FAR from the vertex that anchor sits matters a lot: cutting all the
// way to the segment midpoint (fraction .5) rounds EVERY corner by half its
// edge length - fine for a gentle bend, but at a real sharp corner (e.g.
// where two pillows crease into each other) it slices off enough of the tip
// that a sliver of uncolored photo shows through right at the point, which
// read as a worse defect than the staircase it was meant to fix. A small
// fraction only shaves off the pixel-level jitter and leaves real corners
// intact.
const SMOOTH_CORNER_CUT = .12;
function smoothClosedPath(ctx, points) {
  const n = points.length;
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  const m0 = lerp(points[n - 1], points[0], SMOOTH_CORNER_CUT);
  ctx.beginPath();
  ctx.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) {
    const cur = points[i];
    const next = points[(i + 1) % n];
    const m = lerp(cur, next, SMOOTH_CORNER_CUT);
    ctx.quadraticCurveTo(cur[0], cur[1], m[0], m[1]);
  }
  ctx.closePath();
}
function tracePolygon(poly) {
  smoothClosedPath(context, poly);
}
// Fabric colors are reproduced by multiplying the flat swatch color onto a
// "shading map": the photo's own luminance, stretched so its darkest fold
// never drops below `SHADING_FLOOR`. Multiplying any color (black to white)
// onto a map that never gets too dark reproduces that color faithfully while
// keeping the photo's real folds and shadows - unlike blending the color
// directly onto the photo, which drags every fabric toward the photo's own
// mid-grey tone (dark fabrics look washed out, light fabrics look muddy).
//
// The stretch is anchored to SHADING_HI_PERCENTILE, not the single brightest
// highlight pixel: anchoring to the 99th percentile meant only that tiny
// glint ever showed the true swatch color, while the ordinary, evenly-lit
// surface of the sofa - what a customer actually reads as "the color" -
// sat around 90% brightness, i.e. a color that looks ~10% off on every
// single shade. Anchoring to the median instead means the typical lit
// surface shows the exact swatch color, and only real shadow/folds (the
// pixels darker than that) are the ones that darken further toward the floor.
const SHADING_FLOOR = .78;
const SHADING_HI_PERCENTILE = .5;
let shadingCanvas = null;
function buildShadingMap() {
  const w = canvas.width, h = canvas.height;
  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = w; srcCanvas.height = h;
  const srcCtx = srcCanvas.getContext("2d");
  srcCtx.drawImage(baseImage, 0, 0, w, h);
  const px = srcCtx.getImageData(0, 0, w, h).data;

  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = w; maskCanvas.height = h;
  const maskCtx = maskCanvas.getContext("2d");
  maskCtx.fillStyle = "#fff";
  Object.keys(masks).forEach(function(part) {
    tracePolygonOn(maskCtx, masks[part]);
    maskCtx.fill();
  });
  const maskAlpha = maskCtx.getImageData(0, 0, w, h).data;

  const hist = new Uint32Array(256);
  let total = 0;
  for (let i = 0; i < px.length; i += 4) {
    if (maskAlpha[i + 3] === 0) continue;
    hist[Math.round(.3 * px[i] + .59 * px[i + 1] + .11 * px[i + 2])]++;
    total++;
  }
  function percentile(p) {
    const target = total * p;
    let acc = 0;
    for (let v = 0; v < 256; v++) {
      acc += hist[v];
      if (acc >= target) return v;
    }
    return 255;
  }
  const lo = percentile(.01);
  const hi = Math.max(percentile(SHADING_HI_PERCENTILE), lo + 1);

  const outImage = srcCtx.createImageData(w, h);
  const od = outImage.data;
  for (let i = 0; i < px.length; i += 4) {
    const lum = .3 * px[i] + .59 * px[i + 1] + .11 * px[i + 2];
    const norm = Math.min(1, Math.max(0, (lum - lo) / (hi - lo)));
    const shade = Math.round((SHADING_FLOOR + norm * (1 - SHADING_FLOOR)) * 255);
    od[i] = od[i + 1] = od[i + 2] = shade;
    od[i + 3] = 255;
  }
  const out = document.createElement("canvas");
  out.width = w; out.height = h;
  out.getContext("2d").putImageData(outImage, 0, 0);
  shadingCanvas = out;
}
function tracePolygonOn(ctx, poly) {
  smoothClosedPath(ctx, poly);
}
function hexToRgb(hex) {
  const v = hex.replace("#", "");
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
}
function polyBounds(poly) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  poly.forEach(function(p) {
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  });
  return { minX: Math.floor(minX), minY: Math.floor(minY), maxX: Math.ceil(maxX), maxY: Math.ceil(maxY) };
}
// Hand-traced zone outlines never line up pixel-perfectly with each other or
// with the real seams/shadow creases in the photo, so adjacent zones can
// leave a hairline strip of the original (uncolored) photo showing between
// them. On muted colors this was invisible; with accurate, saturated color
// it reads as a visible crack.
//
// Simply dilating every zone by a fixed radius closes those seams, but it
// also puffs out every zone's OUTER silhouette against the plain wall -
// rounding off pillow corners that should stay sharp. So dilation is only
// allowed to win a pixel that at least one *other* zone's dilation also
// reaches; a pixel that only zone A's own dilation reaches (nothing else
// nearby) is real open background, not a seam, and is left alone.
const MASK_DILATE_PX = 4;
function rasterizePolygon(poly, minX, minY, w, h) {
  const mc = document.createElement("canvas");
  mc.width = w; mc.height = h;
  const mctx = mc.getContext("2d");
  mctx.fillStyle = "#fff";
  const pts = poly.map(function(p) { return [p[0] - minX, p[1] - minY]; });
  smoothClosedPath(mctx, pts);
  mctx.fill();
  const alpha = mctx.getImageData(0, 0, w, h).data;
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < mask.length; i++) mask[i] = alpha[i * 4 + 3] > 127 ? 1 : 0;
  return mask;
}
function dilateMask(mask, w, h, radius) {
  let current = mask;
  for (let step = 0; step < radius; step++) {
    const next = new Uint8Array(current.length);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (current[i]) { next[i] = 1; continue; }
        const hit =
          (x > 0 && current[i - 1]) || (x < w - 1 && current[i + 1]) ||
          (y > 0 && current[i - w]) || (y < h - 1 && current[i + w]);
        next[i] = hit ? 1 : 0;
      }
    }
    current = next;
  }
  return current;
}
// How many zones' dilated masks reach each canvas pixel, computed once
// across every zone. >=2 at a pixel means two zones' dilations overlap
// there - a real seam. Exactly 1 means only that zone's own dilation
// reached it - open background, not a seam.
let dilationCoverage = null;
function buildDilationCoverage() {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  Object.keys(masks).forEach(function(part) {
    const b = polyBounds(masks[part]);
    if (b.minX < minX) minX = b.minX;
    if (b.minY < minY) minY = b.minY;
    if (b.maxX > maxX) maxX = b.maxX;
    if (b.maxY > maxY) maxY = b.maxY;
  });
  const pad = MASK_DILATE_PX;
  minX -= pad; minY -= pad; maxX += pad; maxY += pad;
  const w = maxX - minX + 1, h = maxY - minY + 1;
  const counts = new Uint8Array(w * h);
  Object.keys(masks).forEach(function(part) {
    const b = polyBounds(masks[part]);
    const zMinX = b.minX - pad, zMinY = b.minY - pad;
    const zw = b.maxX - b.minX + 1 + pad * 2, zh = b.maxY - b.minY + 1 + pad * 2;
    const raw = rasterizePolygon(masks[part], zMinX, zMinY, zw, zh);
    const dilated = dilateMask(raw, zw, zh, pad);
    for (let y = 0; y < zh; y++) {
      for (let x = 0; x < zw; x++) {
        if (!dilated[y * zw + x]) continue;
        const gx = zMinX + x - minX, gy = zMinY + y - minY;
        counts[gy * w + gx]++;
      }
    }
  });
  dilationCoverage = { minX: minX, minY: minY, w: w, h: h, counts: counts };
}
// Rasterizes each zone's polygon into a small, cached pixel mask local to its
// own bounding box (once - the shapes never change), so paintPart can test
// "is this pixel inside the zone" without touching globalCompositeOperation.
const partMaskCache = {};
function getPartMask(part) {
  if (partMaskCache[part]) return partMaskCache[part];
  if (!dilationCoverage) buildDilationCoverage();
  const poly = masks[part];
  const b = polyBounds(poly);
  const pad = MASK_DILATE_PX;
  const minX = b.minX - pad, minY = b.minY - pad;
  const w = Math.max(1, b.maxX - b.minX + 1 + pad * 2);
  const h = Math.max(1, b.maxY - b.minY + 1 + pad * 2);
  const raw = rasterizePolygon(poly, minX, minY, w, h);
  const dilated = dilateMask(raw, w, h, pad);
  const mask = new Uint8Array(w * h);
  const cov = dilationCoverage;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (raw[i]) { mask[i] = 1; continue; }
      if (!dilated[i]) continue;
      const gx = minX + x - cov.minX, gy = minY + y - cov.minY;
      const count = (gx >= 0 && gy >= 0 && gx < cov.w && gy < cov.h) ? cov.counts[gy * cov.w + gx] : 0;
      mask[i] = count >= 2 ? 1 : 0;
    }
  }
  const result = { minX: minX, minY: minY, w: w, h: h, mask: mask };
  partMaskCache[part] = result;
  return result;
}
// Fabric color used to be applied via globalCompositeOperation="multiply",
// but on at least one real device (reported: Galaxy A35, Samsung Internet)
// that blend mode is a silent no-op - the canvas keeps showing the shading
// map underneath untouched, confirmed by reading back the actual pixel
// (see the on-screen debug log). Blend modes are a GPU/driver-dependent
// canvas feature with known gaps on some mobile browsers; plain pixel math
// via get/putImageData has no such dependency, so that replaces it here.
function paintPart(ctx, part, fabric, version) {
  return loadTexture(fabric.code).then(function(texture) {
    if (!baseImage.naturalWidth || version !== renderVersion) return;
    const pm = getPartMask(part);
    const rgb = hexToRgb(fabric.hex);
    const shadeData = shadingCanvas.getContext("2d").getImageData(pm.minX, pm.minY, pm.w, pm.h).data;
    let texData = null;
    if (texture) {
      const scale = Math.max(canvas.width / texture.naturalWidth, canvas.height / texture.naturalHeight);
      const tw = texture.naturalWidth * scale, th = texture.naturalHeight * scale;
      const tx = (canvas.width - tw) / 2, ty = (canvas.height - th) / 2;
      const tmp = document.createElement("canvas");
      tmp.width = pm.w; tmp.height = pm.h;
      const tctx = tmp.getContext("2d");
      tctx.drawImage(texture, tx - pm.minX, ty - pm.minY, tw, th);
      texData = tctx.getImageData(0, 0, pm.w, pm.h).data;
    }
    // The texture photos are close-ups of the actual dyed fabric, so their
    // own average brightness is already roughly the swatch color itself -
    // multiplying by their raw pixel values (as if they were a neutral weave
    // map) pulls the result toward color*color/255, darkening every shade a
    // second time on top of the shading map. Normalizing by the texture's
    // own local average turns it back into a neutral +/- weave-contrast
    // multiplier centered on 1.0, so it adds texture detail without a bias.
    let texAvg = null;
    if (texData) {
      let sr = 0, sg = 0, sb = 0, n = 0;
      for (let i = 0; i < pm.mask.length; i++) {
        if (!pm.mask[i]) continue;
        const o = i * 4;
        sr += texData[o]; sg += texData[o + 1]; sb += texData[o + 2];
        n++;
      }
      texAvg = n ? [Math.max(sr / n, 1), Math.max(sg / n, 1), Math.max(sb / n, 1)] : null;
    }
    const dest = ctx.getImageData(pm.minX, pm.minY, pm.w, pm.h);
    const dd = dest.data;
    const texAlpha = .15;
    for (let i = 0; i < pm.mask.length; i++) {
      if (!pm.mask[i]) continue;
      const o = i * 4;
      let r = shadeData[o] * rgb[0] / 255;
      let g = shadeData[o + 1] * rgb[1] / 255;
      let b = shadeData[o + 2] * rgb[2] / 255;
      if (texData && texAvg) {
        r = r * (1 - texAlpha) + (r * texData[o] / texAvg[0]) * texAlpha;
        g = g * (1 - texAlpha) + (g * texData[o + 1] / texAvg[1]) * texAlpha;
        b = b * (1 - texAlpha) + (b * texData[o + 2] / texAvg[2]) * texAlpha;
      }
      dd[o] = Math.min(255, r); dd[o + 1] = Math.min(255, g); dd[o + 2] = Math.min(255, b); dd[o + 3] = 255;
    }
    ctx.putImageData(dest, pm.minX, pm.minY);
  });
}
function drawFocus() {
  const focusPart = hoveredPart || activePart;
  if (!focusPart) return;
  context.save();
  context.globalCompositeOperation = "source-over";
  context.globalAlpha = .92;
  context.strokeStyle = hoveredPart ? "#f0bd66" : "#c39d59";
  context.lineWidth = hoveredPart ? 6 : 3;
  context.setLineDash(hoveredPart ? [12, 7] : []);
  tracePolygon(masks[focusPart]);
  context.stroke();
  context.restore();
}
// The full paint pass (base photo + 11 clipped fills, each with its own
// texture draw) is expensive. Hovering/dragging over the sofa only needs to
// move a thin outline, dozens of times a second, so it must not re-run that
// full pass every time - it reuses a cached, fully-painted offscreen canvas
// and only re-strokes the outline on top of it. The cache is rebuilt (the
// expensive path) only when an assignment actually changes.
let paintedCanvas = null;
let paintedCtx = null;
let paintedDirty = true;
function ensurePaintedCanvas() {
  if (paintedCanvas) return;
  paintedCanvas = document.createElement("canvas");
  paintedCanvas.width = canvas.width;
  paintedCanvas.height = canvas.height;
  paintedCtx = paintedCanvas.getContext("2d");
}
function drawVisible() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = "source-over";
  context.globalAlpha = 1;
  context.drawImage(paintedCanvas, 0, 0);
  drawFocus();
}
function renderCanvas() {
  if (!baseImage.naturalWidth) return;
  if (!shadingCanvas) buildShadingMap();
  ensurePaintedCanvas();
  if (!paintedDirty) {
    drawVisible();
    return;
  }
  paintedDirty = false;
  const version = ++renderVersion;
  paintedCtx.clearRect(0, 0, canvas.width, canvas.height);
  paintedCtx.globalCompositeOperation = "source-over";
  paintedCtx.globalAlpha = 1;
  paintedCtx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
  Promise.all(Object.keys(parts).map(function(part) {
    return paintPart(paintedCtx, part, getFabric(assignments[part]), version);
  })).then(function() {
    if (version === renderVersion) drawVisible();
  });
}
function selectFabric(code) {
  if (!getFabric(code)) return;
  selectedCode = code;
  document.querySelectorAll(".fabric-card").forEach(function(card) {
    card.setAttribute("aria-pressed", String(card.dataset.code === code));
  });
  const fabric = getFabric(code);
  selectedPhoto.src = imageUrl(fabric.code);
  selectedPhoto.alt = "Alba " + fabric.code;
  if (applyCode) applyCode.value = fabric.code;
  setText(selectedName, "Alba " + fabric.code);
  setText(selectedFamily, STR.selectedFamilyHint(fabric.family));
}
function renderPalette() {
  const query = search.value.trim().toLowerCase();
  const family = familyFilter.value;
  const shown = palette.filter(function(fabric) {
    return (!query || fabric.code.indexOf(query) > -1 || fabric.family.toLowerCase().indexOf(query) > -1) &&
      (!family || fabric.family === family);
  });
  paletteList.innerHTML = "";
  if (!shown.length) {
    paletteList.innerHTML = '<p class="empty">' + STR.emptyResults + '</p>';
    return;
  }
  shown.forEach(function(fabric) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "fabric-card";
    card.draggable = true;
    card.dataset.code = fabric.code;
    card.setAttribute("aria-pressed", String(selectedCode === fabric.code));
    card.setAttribute("aria-label", "Alba " + fabric.code + ", " + fabric.family);
    card.innerHTML = '<img class="fabric-photo" src="' + imageUrl(fabric.code) + '" alt="">'
      + '<span class="fabric-meta"><strong>' + fabric.code + '</strong><span>' + fabric.family + '</span></span>';
    card.addEventListener("click", function() { selectFabric(fabric.code); });
    card.addEventListener("dragstart", function(event) {
      selectedCode = fabric.code;
      event.dataTransfer.setData("text/plain", fabric.code);
      event.dataTransfer.effectAllowed = "copy";
      selectFabric(fabric.code);
    });
    card.addEventListener("pointerdown", function(event) {
      if (event.pointerType === "touch") beginTouchDrag(event, fabric.code, card);
    });
    paletteList.appendChild(card);
  });
}
function renderInspector() {
  setText(activeZone, parts[activePart]);
  document.querySelectorAll(".part-button, .inspector-row").forEach(function(node) {
    node.classList.toggle("is-active", node.dataset.part === activePart);
  });
  Object.keys(parts).forEach(function(part) {
    const fabric = getFabric(assignments[part]);
    const row = document.querySelector('.inspector-row[data-part="' + part + '"]');
    if (!row) return;
    row.querySelector(".inspector-dot").style.setProperty("--fabric-color", fabric.hex);
    row.querySelector(".inspector-code").textContent = fabric.code;
  });
}
function setActivePart(part) {
  if (!parts[part]) return;
  activePart = part;
  renderInspector();
  renderCanvas();
}
function applyPart(part, code, announce) {
  if (!parts[part] || !getFabric(code)) return;
  assignments[part] = code;
  paintedDirty = true;
  activePart = part;
  renderInspector();
  writeState();
  loadTexture(code).then(renderCanvas);
  if (announce !== false) setText(statusText, STR.appliedTo(getFabric(code).code, parts[part]));
}
function updateFromForm() {
  applyPart(activePart, applyCode.value);
}
function resetAll() {
  Object.keys(parts).forEach(function(part) { assignments[part] = defaultCode; });
  paintedDirty = true;
  setActivePart("seatL");
  writeState();
  updateShareUrl();
  loadTexture(defaultCode).then(renderCanvas);
  setText(statusText, STR.resetDone(defaultCode));
}
function shareLook() {
  updateShareUrl();
  const value = location.href;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(value).then(function() {
      setText(statusText, STR.shareCopied);
    }).catch(function() { setText(statusText, value); });
  } else {
    setText(statusText, value);
  }
}
function pointForEvent(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height
  };
}
function pointInside(point, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersects = ((yi > point.y) !== (yj > point.y)) &&
      (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);
    if (intersects) inside = !inside;
  }
  return inside;
}
function distToSegment(point, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const lengthSq = dx * dx + dy * dy;
  let t = lengthSq ? ((point.x - a[0]) * dx + (point.y - a[1]) * dy) / lengthSq : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(point.x - (a[0] + t * dx), point.y - (a[1] + t * dy));
}
function distToPoly(point, poly) {
  let min = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    min = Math.min(min, distToSegment(point, poly[j], poly[i]));
  }
  return min;
}
// Finger taps on small zones (pillows, armrest) often land just outside the
// traced outline. If nothing is hit exactly, fall back to the nearest zone
// edge within `tolerance` native-canvas pixels, so touch taps stay forgiving.
function partAt(point, tolerance) {
  const hit = Object.keys(masks).find(part => pointInside(point, masks[part]));
  if (hit || !tolerance) return hit;
  let best, bestDist = tolerance;
  Object.keys(masks).forEach(function(part) {
    const d = distToPoly(point, masks[part]);
    if (d < bestDist) { bestDist = d; best = part; }
  });
  return best;
}
const TAP_TOLERANCE_CSS_PX = 20;
function tapTolerance() {
  const rect = canvas.getBoundingClientRect();
  return rect.width ? TAP_TOLERANCE_CSS_PX * canvas.width / rect.width : 0;
}
function dropOnPart(part, code) {
  if (!part || !getFabric(code)) return;
  selectFabric(code);
  applyPart(part, code);
}
// HTML5 drag-and-drop (dragstart/dragover/drop) never fires on touch
// screens, so dragging a fabric card with a finger does nothing there.
// This re-implements the same "drag a swatch onto the sofa" gesture using
// Pointer Events + setPointerCapture, NOT raw touch events: without capture,
// a scrollable ancestor (or an OS edge gesture) can silently grab an in-flight
// touch and fire pointercancel instead of pointerup, so the drop is lost even
// though the preview visibly followed the finger the whole time. Capturing
// the pointer on the card guarantees we keep receiving its move/up events
// for the rest of the gesture no matter where the finger travels.
let touchDrag = null;
function beginTouchDrag(event, code, card) {
  touchDrag = { code: code, moved: false, startX: event.clientX, startY: event.clientY, ghost: null, pointerId: event.pointerId };
  try { card.setPointerCapture(event.pointerId); } catch (error) {}
}
function positionTouchGhost(x, y) {
  if (!touchDrag.ghost) {
    const ghost = document.createElement("div");
    ghost.className = "drag-ghost";
    ghost.style.backgroundImage = "url(" + imageUrl(touchDrag.code) + ")";
    document.body.appendChild(ghost);
    touchDrag.ghost = ghost;
  }
  touchDrag.ghost.style.left = x + "px";
  touchDrag.ghost.style.top = y + "px";
}
function pointInRect(x, y, rect, pad) {
  pad = pad || 0;
  return x >= rect.left - pad && x <= rect.right + pad && y >= rect.top - pad && y <= rect.bottom + pad;
}
document.addEventListener("pointermove", function(event) {
  if (!touchDrag || event.pointerId !== touchDrag.pointerId) return;
  if (!touchDrag.moved) {
    const dx = event.clientX - touchDrag.startX;
    const dy = event.clientY - touchDrag.startY;
    if (Math.hypot(dx, dy) < 8 || Math.abs(dx) > Math.abs(dy) * 1.3) return;
    touchDrag.moved = true;
  }
  event.preventDefault();
  positionTouchGhost(event.clientX, event.clientY);
  const rect = canvas.getBoundingClientRect();
  const padCss = rect.width ? tapTolerance() * rect.width / canvas.width : 0;
  if (pointInRect(event.clientX, event.clientY, rect, padCss)) {
    updateHover(event);
    sofaWrap.classList.add("drop-ready");
  } else {
    sofaWrap.classList.remove("drop-ready");
    if (hoveredPart) { hoveredPart = ""; renderCanvas(); }
  }
});
function finishTouchDrag(event) {
  if (!touchDrag || event.pointerId !== touchDrag.pointerId) return;
  const state = touchDrag;
  touchDrag = null;
  if (state.ghost) state.ghost.remove();
  sofaWrap.classList.remove("drop-ready");
  let part;
  if (state.moved && event.type === "pointerup") {
    const rect = canvas.getBoundingClientRect();
    const tolerance = tapTolerance();
    const padCss = rect.width ? tolerance * rect.width / canvas.width : 0;
    if (pointInRect(event.clientX, event.clientY, rect, padCss)) {
      part = partAt(pointForEvent(event), tolerance);
    }
  }
  hoveredPart = "";
  canvas.style.cursor = "default";
  if (part) {
    dropOnPart(part, state.code);
  } else {
    renderCanvas();
  }
}
document.addEventListener("pointerup", finishTouchDrag);
document.addEventListener("pointercancel", finishTouchDrag);
palette.forEach(function(fabric) { applyCode.add(new Option("Alba " + fabric.code, fabric.code)); });
readState();
renderPalette();
selectFabric(defaultCode);
renderInspector();
baseImage.onload = renderCanvas;
baseImage.src = "/ru/simulator/sofa-base.jpg?v=noswitches-1";
canvas.addEventListener("click", function(event) {
  const part = partAt(pointForEvent(event), tapTolerance());
  if (part) applyPart(part, selectedCode);
});
function updateHover(event) {
  const nextPart = partAt(pointForEvent(event), tapTolerance()) || "";
  if (nextPart === hoveredPart) return;
  hoveredPart = nextPart;
  canvas.style.cursor = nextPart ? "pointer" : "default";
  renderCanvas();
}
canvas.addEventListener("pointermove", updateHover);
canvas.addEventListener("pointerleave", function() {
  if (!hoveredPart) return;
  hoveredPart = "";
  canvas.style.cursor = "default";
  renderCanvas();
});
canvas.addEventListener("dragover", function(event) {
  event.preventDefault();
  updateHover(event);
  sofaWrap.classList.toggle("drop-ready", Boolean(hoveredPart));
});
canvas.addEventListener("dragleave", function() { sofaWrap.classList.remove("drop-ready"); });
canvas.addEventListener("drop", function(event) {
  event.preventDefault();
  sofaWrap.classList.remove("drop-ready");
  dropOnPart(partAt(pointForEvent(event), tapTolerance()), event.dataTransfer.getData("text/plain"));
});
document.querySelectorAll(".part-button, .inspector-row").forEach(function(node) {
  node.addEventListener("click", function() { setActivePart(node.dataset.part); });
});
document.getElementById("apply").addEventListener("click", updateFromForm);
document.getElementById("reset").addEventListener("click", resetAll);
document.getElementById("share").addEventListener("click", shareLook);
const legendToggle = document.getElementById("legend-toggle");
const legendEl = document.getElementById("zone-legend");
if (legendToggle && legendEl) {
  legendToggle.addEventListener("click", function() {
    const open = legendEl.classList.toggle("is-open");
    legendToggle.setAttribute("aria-expanded", String(open));
  });
}
search.addEventListener("input", renderPalette);
familyFilter.addEventListener("change", renderPalette);
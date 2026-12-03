const form = document.querySelector("#calculator");
const width = form.elements.width;
const height = form.elements.height;
const count = form.elements.count;
const margin = form.elements.margin;
const unit = form.elements.unit;
const format = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 3 });
const centimetersPerInch = 2.54;
let previousUnit = unit.value;
let marginInInches = toInches(margin.valueAsNumber, previousUnit);

function toInches(value, dimension) {
  return dimension === "cm" ? value / centimetersPerInch : value;
}

function formatPair(w, h) {
  return format.format(w) + " × " + format.format(h);
}

function roundCutUp(length, incrementsPerUnit) {
  // Keep an exact cut on its ruler mark after metric/imperial conversion.
  const ticks = length * incrementsPerUnit;
  return Math.ceil(ticks - 4 * Number.EPSILON * ticks) / incrementsPerUnit;
}

function update() {
  const w = width.valueAsNumber;
  const h = height.valueAsNumber;
  const stitchesPerInch = Number(count.value);
  const valid = Number.isSafeInteger(w) && Number.isSafeInteger(h) && w > 0 && h > 0 &&
    Number.isFinite(marginInInches) && marginInInches >= 0 && Number.isFinite(2 * marginInInches * centimetersPerInch * 10);
  const results = document.querySelector("#results");
  document.querySelector("#invalid").hidden = valid;
  results.hidden = !valid;
  if (!valid) return;
  const stitchedWidth = w / stitchesPerInch;
  const stitchedHeight = h / stitchesPerInch;
  const cutWidth = stitchedWidth + 2 * marginInInches;
  const cutHeight = stitchedHeight + 2 * marginInInches;
  const metricCut = formatPair(roundCutUp(cutWidth * centimetersPerInch, 10), roundCutUp(cutHeight * centimetersPerInch, 10)) + " cm";
  const inchCut = formatPair(roundCutUp(cutWidth, 8), roundCutUp(cutHeight, 8)) + " in";
  const metric = unit.value === "cm";
  const scale = metric ? centimetersPerInch : 1;
  document.querySelector("#cut-primary").textContent = metric ? metricCut : inchCut;
  document.querySelector("#cut-alternate").textContent = metric ? inchCut : metricCut;
  document.querySelector("#stitched").textContent = formatPair(stitchedWidth * scale, stitchedHeight * scale) + (metric ? " cm" : " in");
}

form.addEventListener("submit", event => event.preventDefault());
form.addEventListener("input", event => {
  if (event.target === unit && unit.value !== previousUnit) {
    if (Number.isFinite(marginInInches)) {
      const converted = unit.value === "cm" ? marginInInches * centimetersPerInch : marginInInches;
      margin.value = String(Number(converted.toFixed(6)));
    }
    previousUnit = unit.value;
  } else if (event.target === margin) {
    marginInInches = toInches(margin.valueAsNumber, unit.value);
  }
  update();
});
form.elements.settings.disabled = false;
update();

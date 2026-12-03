function mountClearanceTool(container) {
  const locale = container.dataset.locale;
  const copy = clearanceCopy[locale];
  if (!copy) return;

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const parentHeading = container.closest("section")?.querySelector("h1, h2");
  const title = container.querySelector("h1") ??
    element(parentHeading?.tagName === "H2" ? "h3" : "h2", copy.title);
  title.id = container.id + "-title";
  container.setAttribute("role", "group");
  container.setAttribute("aria-labelledby", title.id);
  const introduction = element("p", copy.instruction);

  const unitLabel = element("label", copy.units);
  const unitSelect = element("select");
  for (const unit of ["cm", "in"]) {
    unitSelect.add(new Option(copy.unitNames?.[unit] ?? unit, unit));
  }
  unitLabel.append(unitSelect);
  unitLabel.className = "clearance-unit";

  const grid = element("div");
  grid.className = "clearance-fields";
  const fields = ["space", "sofa", "goal"];
  const centimetres = { space: 150, sofa: 104, goal: 60 };
  const inputs = {};
  const enteredValues = {};
  const unitMarkers = [];
  const output = element("output");
  output.setAttribute("aria-label", copy.resultLabel);
  output.setAttribute("aria-live", "polite");
  output.setAttribute("aria-atomic", "true");
  const displayFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });

  const fieldFormat = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 3 });
  const smallFieldFormat = new Intl.NumberFormat(locale, { useGrouping: false, maximumSignificantDigits: 3 });

  function parseMeasurement(raw) {
    const value = raw.normalize("NFKC").trim();
    // Keep a typed decimal comma on keyboards where number inputs silently drop it.
    if (!/^[+-]?(?:[0-9]+(?:[.,][0-9]*)?|[.,][0-9]+)$/.test(value)) return NaN;
    return Number(value.replace(",", "."));
  }

  function scale() {
    return unitSelect.value === "in" ? 2.54 : 1;
  }

  function inputValue(value) {
    if (!Number.isFinite(value)) return "";
    const format = value !== 0 && Math.abs(value) < 0.001 ? smallFieldFormat : fieldFormat;
    return format.format(value);
  }

  function measure(value) {
    const scaled = value / scale();
    // A small but measurable shortfall should not appear as zero.
    const formatter = scaled > 0 && scaled < 0.01 ? smallFieldFormat : displayFormat;
    return formatter.format(scaled) + "\u00a0" + (copy.unitSymbols?.[unitSelect.value] ?? unitSelect.value);
  }

  // Match the native app's tolerance in centimetres at the two fit boundaries.
  function difference(a, b) {
    const delta = a - b;
    return Math.abs(delta) < 0.0000001 ? 0 : delta;
  }

  function updateResult() {
    let valid = true;
    for (const key of fields) {
      const value = centimetres[key];
      const ok = Number.isFinite(value) && (key === "goal" ? value >= 0 : value > 0);
      inputs[key].setAttribute("aria-invalid", String(!ok));
      if (!ok) valid = false;
    }
    if (!valid) {
      output.textContent = copy.invalid;
      return;
    }
    const gap = difference(centimetres.space, centimetres.sofa);
    const extra = difference(gap, centimetres.goal);
    let message;
    if (gap < 0) message = copy.overflow.replace("{over}", measure(-gap));
    else if (extra < 0) message = copy.short.replace("{short}", measure(-extra));
    else if (extra === 0) message = copy.exact;
    else message = copy.targetMet.replace("{extra}", measure(extra));
    output.textContent = message.replace("{gap}", measure(gap));
  }

  for (const key of fields) {
    const label = element("label", copy[key]);
    const wrapper = element("span");
    wrapper.className = "clearance-measure";
    const input = element("input");
    input.id = container.id + "-" + key;
    input.type = "text";
    input.dataset.field = key;
    input.inputMode = "decimal";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.required = true;
    input.value = String(centimetres[key]);
    enteredValues[key] = { cm: input.value };
    input.addEventListener("input", () => {
      enteredValues[key] = { [unitSelect.value]: input.value };
      centimetres[key] = parseMeasurement(input.value) * scale();
      updateResult();
    });
    const marker = element("span", "cm");
    unitMarkers.push(marker);
    inputs[key] = input;
    wrapper.append(input, marker);
    label.append(wrapper);
    grid.append(label);
  }
  output.setAttribute("for", fields.map(key => inputs[key].id).join(" "));
  unitSelect.addEventListener("change", () => {
    // Keep the measured values through toggles. Round only the visible conversion.
    for (const key of fields) {
      const value = centimetres[key] / scale();
      inputs[key].value = enteredValues[key][unitSelect.value] ?? inputValue(value);
    }
    unitMarkers.forEach(marker => { marker.textContent = copy.unitSymbols?.[unitSelect.value] ?? unitSelect.value; });
    updateResult();
  });

  const storeLink = element("a", copy.cta);
  storeLink.href = copy.url;
  container.append(title, introduction, unitLabel, grid, output, storeLink);
  updateResult();
}

document.querySelectorAll(".clearance-tool").forEach(mountClearanceTool);

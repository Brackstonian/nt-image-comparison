import ImageCompare from "image-compare-viewer";
import "image-compare-viewer/dist/image-compare-viewer.min.css";
import "./styles.css";

const params = new URLSearchParams(window.location.search);
const htmlConfig = window.imageComparisonConfig ?? {};
const app = document.querySelector("#app");
const defaultHotspotText =
  "Use the slider in the centre to view the impacts of drought and flooding";

const config = {
  before: readString("before", readConfigString("before", "./img_a.png")),
  after: readString("after", readConfigString("after", "./img_b.png")),
  beforeAlt: readString("beforeAlt", readConfigString("beforeAlt", "Before image")),
  afterAlt: readString("afterAlt", readConfigString("afterAlt", "After image")),
  beforeLabel: escapeHtml(
    readString("beforeLabel", readConfigString("beforeLabel", "Before")),
  ),
  afterLabel: escapeHtml(
    readString("afterLabel", readConfigString("afterLabel", "After")),
  ),
  controlColor: readColor(
    "controlColor",
    readConfigString("controlColor", "#ffffff"),
  ),
  fit: readChoice(
    "fit",
    ["cover", "contain"],
    readConfigChoice("fit", ["cover", "contain"], "cover"),
  ),
  mode: readChoice(
    "mode",
    ["auto", "horizontal", "vertical"],
    readConfigChoice("mode", ["auto", "horizontal", "vertical"], "horizontal"),
  ),
  start: readNumber("start", readConfigNumber("start", 50, 0, 100), 0, 100),
  labels: readBool("labels", readConfigBool("labels", false)),
  hover: readBool("hover", readConfigBool("hover", true)),
  hotspot: {
    enabled: readBool(
      ["hotspot", "tooltip"],
      readConfigBool(["hotspot", "enabled"], true),
    ),
    side: readChoice(
      ["hotspotSide", "hotspotLocation", "tooltipSide"],
      ["left", "right"],
      readConfigChoice(
        ["hotspot", "location"],
        ["left", "right"],
        readConfigChoice(["hotspot", "side"], ["left", "right"], "right"),
      ),
    ),
    text: readString(
      ["hotspotText", "tooltipText"],
      readConfigString(
        ["hotspot", "text"],
        readConfigString("tooltipText", defaultHotspotText),
      ),
    ),
    icon: readString(
      "hotspotIcon",
      readConfigString(["hotspot", "icon"], "./assets/iconhover.svg"),
    ),
  },
};

const frame = document.createElement("main");
frame.className = "comparison-embed";
frame.setAttribute("aria-label", "Image comparison");

const stage = document.createElement("section");
stage.className = "comparison-stage";
stage.dataset.fit = config.fit;
stage.setAttribute("aria-live", "polite");

frame.append(stage);
app.append(frame);

let currentMode = null;

const mountViewer = (verticalMode) => {
  if (currentMode === verticalMode && stage.querySelector(".icv")) {
    return;
  }

  currentMode = verticalMode;
  stage.replaceChildren(createCompareElement());

  const element = stage.querySelector("[data-image-compare]");

  new ImageCompare(element, {
    addCircle: true,
    addCircleBlur: false,
    controlColor: config.controlColor,
    controlShadow: false,
    fluidMode: true,
    hoverStart: config.hover,
    labelOptions: {
      before: config.beforeLabel,
      after: config.afterLabel,
      onHover: false,
    },
    showLabels: config.labels,
    smoothing: true,
    smoothingAmount: 120,
    startingPoint: config.start,
    verticalMode,
  }).mount();

  requestAnimationFrame(() => syncStartingPoint(element, verticalMode));
};

const observer = new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect;

  if (!width || !height) {
    return;
  }

  const verticalMode =
    config.mode === "auto" ? height > width : config.mode === "vertical";

  mountViewer(verticalMode);
});

observer.observe(stage);

requestAnimationFrame(() => {
  const verticalMode = resolveVerticalMode(stage.clientWidth, stage.clientHeight);
  mountViewer(verticalMode);
});

function createCompareElement() {
  const compare = document.createElement("div");
  compare.className = "image-compare";
  compare.dataset.imageCompare = "";

  const before = createImage(config.before, config.beforeAlt);
  const after = createImage(config.after, config.afterAlt);

  compare.append(before, after);

  if (config.hotspot.enabled) {
    compare.append(createHotspot());
  }

  return compare;
}

function createImage(src, alt) {
  const image = document.createElement("img");
  image.src = src;
  image.alt = alt;
  image.decoding = "async";
  image.draggable = false;
  return image;
}

function createHotspot() {
  const hotspot = document.createElement("aside");
  hotspot.className = [
    "comparison-hotspot",
    `comparison-hotspot--${config.hotspot.side}`,
    getHotspotLengthClass(config.hotspot.text),
    "keep",
  ].join(" ");
  hotspot.style.setProperty(
    "--hotspot-icon-image",
    toCssUrl(config.hotspot.icon),
  );

  const text = createHotspotText(config.hotspot.text);

  const icon = document.createElement("button");
  icon.className = "comparison-hotspot__icon";
  icon.type = "button";
  icon.setAttribute("aria-label", config.hotspot.text);

  hotspot.append(icon, text);
  return hotspot;
}

function toCssUrl(path) {
  const url = new URL(path, window.location.href).href;
  return `url("${url.replace(/["\\]/g, "\\$&")}")`;
}

function createHotspotText(value) {
  const wrapper = document.createElement("div");
  wrapper.className = "comparison-hotspot__text";

  value
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .forEach((paragraph) => {
      const element = document.createElement("p");
      element.textContent = paragraph;
      wrapper.append(element);
    });

  return wrapper;
}

function getHotspotLengthClass(text) {
  if (text.length > 110) {
    return "comparison-hotspot--long";
  }

  if (text.length > 72) {
    return "comparison-hotspot--medium";
  }

  return "comparison-hotspot--short";
}

function syncStartingPoint(element, verticalMode) {
  const position = config.start;
  const control = element.querySelector(".icv__control");
  const wrapper = element.querySelector(".icv__wrapper");
  const controlOffset = control?.getBoundingClientRect().width / 2 || 25;

  if (!control || !wrapper) {
    return;
  }

  wrapper.style.setProperty("width", "100%", "important");
  wrapper.style.setProperty("height", "100%", "important");

  if (verticalMode) {
    control.style.top = `calc(${position}% - ${controlOffset}px)`;
    wrapper.style.clipPath = `inset(0 0 ${100 - position}% 0)`;
    return;
  }

  control.style.left = `calc(${position}% - ${controlOffset}px)`;
  wrapper.style.clipPath = `inset(0 0 0 ${position}%)`;
}

function resolveVerticalMode(width, height) {
  return config.mode === "auto" ? height > width : config.mode === "vertical";
}

function readString(keys, fallback) {
  for (const key of asArray(keys)) {
    const value = params.get(key);

    if (value && value.trim()) {
      return value.trim();
    }
  }

  return fallback;
}

function readChoice(keys, choices, fallback) {
  for (const key of asArray(keys)) {
    const value = params.get(key);

    if (choices.includes(value)) {
      return value;
    }
  }

  return fallback;
}

function readBool(keys, fallback) {
  for (const key of asArray(keys)) {
    const value = params.get(key);

    if (value !== null) {
      return ["1", "true", "yes", "on"].includes(value.toLowerCase());
    }
  }

  return fallback;
}

function readColor(keys, fallback) {
  const value = readString(keys, fallback);

  if (!value) {
    return fallback;
  }

  const safeColor =
    /^#[0-9a-fA-F]{3,8}$/.test(value) ||
    /^rgba?\([\d\s.,%]+\)$/.test(value) ||
    /^hsla?\([\d\s.,%]+\)$/.test(value) ||
    /^[a-zA-Z]+$/.test(value);

  return safeColor ? value : fallback;
}

function readNumber(key, fallback, min, max) {
  const rawValue = params.get(key);

  if (rawValue === null || rawValue.trim() === "") {
    return fallback;
  }

  const value = Number(rawValue);

  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, value));
}

function readConfigString(path, fallback) {
  const value = getConfigValue(path, fallback);

  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function readConfigChoice(path, choices, fallback) {
  const value = getConfigValue(path, fallback);

  return choices.includes(value) ? value : fallback;
}

function readConfigBool(path, fallback) {
  const value = getConfigValue(path, fallback);

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    return ["1", "true", "yes", "on"].includes(value.toLowerCase());
  }

  return fallback;
}

function readConfigNumber(path, fallback, min, max) {
  const value = Number(getConfigValue(path, fallback));

  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, value));
}

function getConfigValue(path, fallback) {
  const keys = asArray(path);
  let value = htmlConfig;

  for (const key of keys) {
    if (!value || typeof value !== "object" || !(key in value)) {
      return fallback;
    }

    value = value[key];
  }

  return value ?? fallback;
}

function asArray(value) {
  return Array.isArray(value) ? value : [value];
}

function escapeHtml(value) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

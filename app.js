"use strict";

const $ = id => document.getElementById(id);
const paths = {
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  moon: "M21 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z",
  shield: "M12 2Q8 5 4 5v6q0 7 8 11 8-4 8-11V5q-4 0-8-3ZM8.5 12l2.5 2.5 5-5",
  open: "M2 18V6q0-2 2-2h5l3 3h7q2 0 2 2M2 18l3-7h18l-3 9H4q-2 0-2-2Z",
  sliders: "M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  code: "M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16",
  image: "M3 3h18v18H3ZM3 18l6-6 4 4 3-3 5 5M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  arrows: "M8 7l-5 5 5 5M16 7l5 5-5 5",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  x: "M6 6l12 12M6 18 18 6"
};

function icon(key) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS(svg.namespaceURI, "path");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", "0 0 24 24");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.8");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("d", paths[key]);
  svg.append(path);
  return svg;
}
document.querySelectorAll("[data-icon]").forEach(el => el.replaceWith(icon(el.dataset.icon)));
let source, download, pending, loadId = 0, revision = 0;

for (const option of $("limit").options) {
  if (option.value !== "0") {
    option.value = option.text;
    option.text += " px";
  }
}
const supportsWebP = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp");
if (!supportsWebP) {
  $("format").options[0].disabled = true;
  $("format").value = "jpeg";
}

function updateSettings() {
  const format = $("format").value;
  const png = format === "png";
  $("quality").disabled = png;
  $("percent").textContent = png ? "Lossless" : $("quality").value + "%";
  $("hint").textContent = {
    webp: "Keeps the original aspect ratio.",
    jpeg: "Transparent areas will become white.",
    png: "PNG uses lossless encoding. Resize to save space."
  }[format];
  $("outputType").textContent = $("format").selectedOptions[0].text;
  if (!source) return;
  // Invalidate old downloads immediately, even while the slider is still moving.
  const version = ++revision;
  clearTimeout(pending);
  $("download").disabled = true;
  $("saving").textContent = "";
  $("after").textContent = "…";
  $("notice").textContent = "";
  pending = setTimeout(() => encode(version, format), 120);
}

async function encode(version, format) {
  let url;
  try {
    const { blob, width, height } = await compress(source.bitmap, format, +$("quality").value, +$("limit").value);
    if (version !== revision) return;
    url = URL.createObjectURL(blob);
    const preview = new Image();
    preview.src = url;
    await preview.decode();
    if (version !== revision) return;
    if (download) URL.revokeObjectURL(download.url);
    download = { url, name: filename(source.file.name, format) };
    $("result").src = url;
    $("result").hidden = false;
    $("after").textContent = size(blob.size);
    $("dimensions").textContent = width + " × " + height + " px";
    $("saving").textContent = difference(source.file.size, blob.size);
    $("saving").classList.toggle("larger", blob.size >= source.file.size);
    $("download").disabled = false;
  } catch {
    if (version !== revision) return;
    $("notice").textContent = "Could not encode this image. Try a smaller size or another format.";
    $("result").hidden = true;
    $("after").textContent = "—";
  } finally {
    if (url && url !== download?.url) URL.revokeObjectURL(url);
  }
}

async function loadImage(input, demo = false) {
  const id = ++loadId;
  let bitmap;
  try {
    const file = await input;
    if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      $("notice").textContent = "Choose one JPEG, PNG or WebP image.";
      return;
    }
    if (file.size > 40000000) throw new Error("size");
    bitmap = await createImageBitmap(file);
    if (id !== loadId) return;
    if (bitmap.width * bitmap.height > 32000000) throw new Error("size");

    // Freeze the first frame of animated inputs on both sides of the comparison.
    const original = document.createElement("canvas");
    original.width = bitmap.width;
    original.height = bitmap.height;
    original.getContext("2d").drawImage(bitmap, 0, 0);
    original.id = "original";
    original.setAttribute("aria-label", "Original");
    $("original").replaceWith(original);
    source?.bitmap.close();
    source = { file, bitmap };
    bitmap = null;
    $("before").textContent = size(file.size);
    $("name").textContent = file.name;
    $("name").title = file.name;
    $("sample").hidden = !demo;
    $("restore").hidden = demo;
    $("result").hidden = true;
    $("split").value = 50;
    moveDivider();
    updateSettings();
  } catch (error) {
    if (id !== loadId) return;
    $("notice").textContent = error.message === "size"
      ? "Choose an image up to 40 MB and 32 megapixels." : "Could not open this image. Try another file.";
  } finally {
    bitmap?.close();
  }
}

function moveDivider() {
  $("stage").style.setProperty("--pos", $("split").value + "%");
}
$("split").oninput = moveDivider;
for (const id of ["format", "quality", "limit"]) $(id).oninput = updateSettings;
$("reset").onclick = () => {
  $("quality").value = 80;
  $("format").value = supportsWebP ? "webp" : "jpeg";
  $("limit").value = "0";
  updateSettings();
};
$("download").onclick = () => {
  const a = document.createElement("a");
  a.href = download.url;
  a.download = download.name;
  a.click();
};
$("choose").onclick = () => $("picker").click();
$("picker").onchange = event => {
  if (event.target.files.length) loadImage(event.target.files[0]);
  event.target.value = "";
};
$("restore").onclick = () => loadImage(sampleImage(), true);
window.ondragover = event => {
  event.preventDefault();
  $("drop").classList.add("drag");
};
window.ondragleave = event => {
  if (!event.relatedTarget) $("drop").classList.remove("drag");
};
window.ondrop = event => {
  event.preventDefault();
  $("drop").classList.remove("drag");
  const files = event.dataTransfer.files;
  loadImage(files.length === 1 ? files[0] : null);
};
window.onpaste = event => {
  const files = event.clipboardData.files;
  if (files.length) loadImage(files.length === 1 ? files[0] : null);
};
$("help").onclick = () => $("guide").showModal();
$("theme").onclick = () => {
  const light = document.documentElement.classList.toggle("light");
  $("theme").replaceChildren(icon(light ? "moon" : "sun"));
  $("theme").setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
};
loadImage(sampleImage(), true);

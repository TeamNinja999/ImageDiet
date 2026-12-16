"use strict";

function fit(width, height, limit) {
  const scale = limit ? Math.min(1, limit / Math.max(width, height)) : 1;
  return [width, height].map(n => Math.max(1, Math.round(n * scale)));
}

function size(bytes) {
  if (bytes < 1000) return bytes + " B";
  if (bytes < 1000000) return (bytes / 1000).toFixed(1) + " KB";
  return (bytes / 1000000).toFixed(2) + " MB";
}

function difference(before, after) {
  const value = (1 - after / before) * 100;
  if (value === 0) return "Same size";
  const percent = Math.abs(value);
  const text = percent < 0.1 ? "<0.1" : percent > 99 && value > 0 ? ">99" : +percent.toFixed(1);
  return text + (value > 0 ? "% smaller" : "% larger");
}

function filename(name, format) {
  return name.replace(/\.[^.]+$/, "") + "-diet." + (format === "jpeg" ? "jpg" : format);
}

// Always start from the decoded original to avoid cumulative quality loss.
async function compress(bitmap, format, quality, limit) {
  const [width, height] = fit(bitmap.width, bitmap.height, limit);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.imageSmoothingQuality = "high";
  if (format === "jpeg") {
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  const type = "image/" + format;
  const blob = await new Promise(resolve => canvas.toBlob(resolve, type, quality / 100));
  canvas.width = 0;
  // Browsers may silently encode PNG when a requested format is unavailable.
  if (!blob || blob.type !== type) throw new Error("Encoder unavailable");
  return { blob, width, height };
}

if (typeof module !== "undefined") module.exports = { fit, size, difference, filename };

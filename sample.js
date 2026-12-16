"use strict";

// Draw a repeatable landscape locally so the offline demo needs no image request.
function sampleImage() {
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 900;
  const ctx = canvas.getContext("2d");
  let seed = 19;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  function gradient(y, end, colors) {
    const paint = ctx.createLinearGradient(0, y, 0, end);
    colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
    ctx.fillStyle = paint;
    ctx.fillRect(0, y, 1440, end - y);
  }
  function shape(color, points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  }
  function pine(x, base, height, color) {
    const w = height * .16;
    ctx.fillStyle = color;
    ctx.fillRect(x - w / 13, base - height, w / 6, height + 2);
    for (let i = 1; i <= 12; i++) {
      const y = base - height + height * i / 13;
      const width = w * (i + random() * 2) / 14;
      shape(color, [[x, y - height * .15], [x - width, y], [x, y - height * .03], [x + width, y + random() * 3]]);
    }
  }
  function ridge(color, heights, floor, trees = 0) {
    const points = [];
    for (let x = 0; x <= 1440; x += 3) {
      const index = x / 1440 * (heights.length - 1);
      const i = Math.min(Math.floor(index), heights.length - 2);
      const y = heights[i] + (heights[i + 1] - heights[i]) * (index - i)
        + Math.sin(x / 21) * 5 + Math.sin(x / 5) * 2 + random() * 5;
      points.push([x, Math.min(y, floor)]);
      if (trees && y < floor) pine(x, y + 3, trees * (.18 + random()), color);
    }
    shape(color, [[0, floor], ...points, [1440, floor]]);
  }

  gradient(0, 600, ["#465090", "#b473a0", "#ff9274", "#ffbf74", "#ffdf96"]);
  ctx.fillStyle = "#fff1b5";
  ctx.shadowColor = "#ffbb5d";
  ctx.shadowBlur = 90;
  ctx.beginPath();
  ctx.arc(899, 303, 109, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  for (let i = 0; i < 75; i++) {
    const x = random() * 1550 - 130, y = random() * 300 + 40;
    const w = random() * 185;
    shape("#ffd3ad33", [[x, y], [x + w, y - 5], [x + w * 1.6, y + 1], [x + w * .3, y + random() * 5]]);
  }
  ridge("#e68272", [310, 385, 300, 352, 303, 395, 380, 427, 363, 390, 355, 302, 400], 600);
  ridge("#aa5871", [230, 330, 378, 306, 410, 452, 417, 470, 422, 453, 376, 344, 247, 330, 286], 600);
  ridge("#694775", [280, 335, 423, 446, 412, 471, 492, 519, 536, 485, 474, 426, 398, 315], 600);
  ridge("#423966", [370, 430, 456, 503, 524, 550, 568, 552, 528, 491, 433], 600, 23);
  gradient(575, 900, ["#ffa077", "#f58878", "#a56187", "#56477c", "#252d51"]);
  for (let i = 0; i < 1900; i++) {
    const y = random() * 325, shine = i < 470;
    const x = shine ? 899 + (random() + random() - 1) * (76 + y * .55) : random() * 1440;
    ctx.fillStyle = shine ? "#ffe39594" : random() > .5 ? "#ffdca743" : "#33295742";
    ctx.fillRect(x - 15, 575 + y, random() * 68 + 2, random() * 3 + 1);
  }
  ridge("#272853", [430, 492, 512, 562, 570, 625, 625, 617, 625, 580, 557, 498, 461], 610, 37);
  ridge("#141c39", [516, 570, 605, 632, 701, 701, 701, 701, 701, 648, 580], 676, 74);
  ridge("#0a1228", [666, 698, 779, 811, 891, 919, 952, 937, 894, 822, 760, 753, 693], 940, 41);
  for (const [x, y, h] of [[37,705,495],[138,742,358],[214,796,244],[306,808,144],[1270,802,187],[1350,785,357],[1421,743,590]]) {
    pine(x, y, h, "#0a1228");
  }
  for (const [x,y,w] of [[510,210,26],[568,169,19],[621,194,12],[467,171,13],[589,239,9]]) {
    shape("#302341", [[x-w,y-9],[x-7,y-5],[x,y],[x+w*.6,y-10],[x+w,y-10],[x,y+6]]);
  }
  return new Promise(resolve => canvas.toBlob(blob => resolve(new File([blob], "sunset.png", { type: "image/png" }))));
}

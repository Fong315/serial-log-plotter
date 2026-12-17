const get = (id) => document.getElementById(id),
  field = get("field"),
  raw = get("raw");
let data = new Map();
function draw() {
  const points = data.get(field.value) || [];
  get("save").disabled = !points.length;
  get("plot").replaceChildren();
  if (!points.length) {
    get("info").textContent = "等待有效数据，例如 temp=24.5";
    return;
  }
  let min = Infinity,
    max = -Infinity;
  for (const [, v] of points) {
    min = Math.min(min, v);
    max = Math.max(max, v);
  }
  const last = points.at(-1)[0];
  get("info").textContent =
    points.length +
    " 个采样 · 最小 " +
    min +
    " · 最大 " +
    max +
    " · 末值 " +
    points.at(-1)[1];
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const width = Math.max(250, get("plot").clientWidth);
  svg.setAttribute("viewBox", "0 0 " + width + " 220");
  function add(tag, attrs, text = "") {
    const el = document.createElementNS(svg.namespaceURI, tag);
    for (const [key, value] of Object.entries(attrs))
      el.setAttribute(key, value);
    el.textContent = text;
    svg.append(el);
  }
  for (let i = 0; i <= 4; i++) {
    const y = 18 + i * 42;
    add("line", { x1: 76, x2: width - 12, y1: y, y2: y, stroke: "#d8e1ed" });
    if (min !== max || i === 2)
      add(
        "text",
        { x: 6, y: y + 4, fill: "#47566b", "font-size": 11 },
        Number((max * (1 - i / 4) + min * (i / 4)).toPrecision(4)),
      );
  }
  const scale = Math.max(Math.abs(min), Math.abs(max)) || 1;
  let path = "",
    prev = -1;
  for (const [line, value] of points) {
    const x = 76 + ((width - 88) * (line - 1)) / Math.max(1, last - 1);
    const y =
      max === min
        ? 102
        : 18 +
          (168 * (max / scale - value / scale)) / (max / scale - min / scale);
    path +=
      (prev === line - 1 ? "L" : "M") +
      x.toFixed(2) +
      " " +
      y.toFixed(2) +
      "l0 0";
    prev = line;
  }
  add("path", {
    d: path,
    fill: "none",
    stroke: "#324bac",
    "stroke-width": 2.5,
    "stroke-linecap": "round",
  });
  add("text", { x: 76, y: 209, "font-size": 12 }, "1");
  if (last > 1)
    add(
      "text",
      { x: width - 12, y: 209, "text-anchor": "end", "font-size": 12 },
      last,
    );
  get("plot").append(svg);
}
function update() {
  const old = field.value;
  field.replaceChildren();
  try {
    data = parse(raw.value);
  } catch (e) {
    data = new Map();
    draw();
    get("info").textContent = e.message;
    return;
  }
  for (const key of data.keys()) field.add(new Option(key, key));
  if (data.has(old)) field.value = old;
  draw();
}
function load(fn) {
  raw.value = Array.from({ length: 64 }, (_, i) => fn(i)).join("\n");
  update();
}
get("example").onclick = () =>
  load(
    (i) =>
      "temp=" +
      (24 + Math.sin(i / 7) + i / 26).toFixed(2) +
      " hum=" +
      (58 + 4 * Math.cos(i / 8)).toFixed(1),
  );
get("mcu51").onclick = () =>
  load(
    (i) =>
      "H:" +
      Math.round(60 + 4 * Math.sin(i / 8)) +
      "% T:" +
      Math.round(23 + i / 16) +
      "C",
  );
get("adc").onclick = () =>
  load((i) => Math.round(1900 + 1200 * Math.sin(i / 4) + 100 * Math.cos(i)));
get("clear").onclick = () => {
  raw.value = "";
  update();
};
get("save").onclick = () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv(data.get(field.value))], { type: "text/csv" }),
  );
  link.download = field.value + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
field.onchange = draw;
raw.oninput = update;
window.onresize = draw;
get("example").click();

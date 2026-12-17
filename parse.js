const numberPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
function parse(raw) {
  if (raw.length > 500000) throw RangeError("请将日志拆分至 50 万字符以内");
  const channels = new Map();
  raw.split(/\r\n?|\n/).forEach((line, i) => {
    const row = new Map();
    const fields = line
      .trim()
      .split(/[,;]/)
      .flatMap((part) => part.trim().split(/\s+/));
    if (fields.every((v) => numberPattern.test(v)))
      fields.forEach((v, j) => row.set("列 " + (j + 1), Number(v)));
    else
      for (const [, key, v] of line.matchAll(
        /(?:^|[,;\s])([a-z_][\w.-]*)\s*[:=]\s*([^,;\s]+)/gi,
      )) {
        if (numberPattern.test(v)) row.set(key, Number(v));
      }
    for (const [key, value] of row) {
      if (!Number.isFinite(value)) continue;
      if (!channels.has(key)) {
        if (channels.size >= 64) throw RangeError("通道数超过 64，请精简日志");
        channels.set(key, []);
      }
      channels.get(key).push([i + 1, value]);
    }
  });
  return channels;
}
function csv(points) {
  return (
    "line,value\r\n" + points.map((p) => p.join(",")).join("\r\n") + "\r\n"
  );
}
if (typeof module !== "undefined") module.exports = { parse, csv };

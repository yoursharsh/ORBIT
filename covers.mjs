import fs from "node:fs";
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const covers = [
  seq(
    18,
    (i) =>
      '<rect x="' +
      i * 20 +
      '" y="' +
      (170 + 64 * Math.cos(i * 4)) +
      '" width="23" height="400" opacity="' +
      (0.25 + (i % 4) * 0.16) +
      '"/>',
  ) +
    '<path d="M0 370L360 228V480H0Z" fill="#bb2419"/><path d="M0 390L360 245" stroke="#fff0dc" stroke-width="12"/><path d="M180 170Q112 84 180 76Q248 84 180 170"/><circle cx="180" cy="110" r="13" fill="white"/>',
  seq(32, (i) => {
    let h =
      12 +
      250 *
        Math.exp(-((i - 15) ** 2) / 52) *
        (0.45 + 0.55 * Math.cos(i * 2) ** 2);
    return (
      '<rect x="' +
      (32 + 10 * i) +
      '" y="' +
      (242 - h / 2) +
      '" width="6" height="' +
      h +
      '" rx="3"/>'
    );
  }),
  seq(
    7,
    (i) =>
      '<circle cx="185" cy="255" r="' +
      (i * 24 + 12) +
      '" stroke="#ed3218" stroke-width="4" fill="' +
      (i ? "none" : "#e32b15") +
      '"/>',
  ),
  seq(
    18,
    (i) =>
      '<path fill="none" stroke="' +
      (Math.floor(i / 6) == 1 ? "#14100e" : "#ef351d") +
      '" stroke-width="2" d="M' +
      seq(
        150,
        (j) =>
          40 +
          j * 2 +
          "," +
          (125 +
            Math.floor(i / 6) * 100 +
            (i % 6) * 6 +
            (25 + (i % 6) * 2) * Math.sin(j / 18 + i * 0.54)) +
          " ",
      ) +
      '"/>',
  ),
];
covers.forEach((art, i) =>
  fs.writeFileSync(
    "public/cover" + i + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480" viewBox="0 0 360 480" fill="#ef351d"><rect width="360" height="480" fill="#fff1dc"/>' +
      art +
      '<rect width="14" height="480"/><text x="35" y="50" font-size="21" font-family="Arial" font-weight="bold">0' +
      (i + 1) +
      '</text><path d="M77 42H330" stroke="#14100e"/></svg>',
  ),
);

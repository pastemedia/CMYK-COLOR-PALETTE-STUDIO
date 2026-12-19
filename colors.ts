export type Ink = number[];
export type Palette = {
  id: number;
  name: string;
  group: string;
  family: string;
  colors: Ink[];
};
export const roles = [
  "Heading",
  "Subheading",
  "Body text",
  "Accent",
  "Background",
  "Secondary background",
];
export const groups =
  "Corporate Luxury Pastel Vibrant Minimal Vintage Earthy Floral Wedding Education Healthcare Technology Food Traditional-Indian Dark Monochrome Nature Fashion Festive Editorial".split(
    " ",
  );
export const families = "Red Orange Yellow Green Teal Blue Purple Pink".split(
  " ",
);
let lut: Uint8Array;
export async function init() {
  lut =
    (globalThis as any).inkTable ||
    new Uint8Array(await (await fetch("/coated.bin")).arrayBuffer());
  if (lut.length !== 583443) throw Error("ICC table unavailable");
}
const cache = new WeakMap<Ink, number[]>();
export function rgb(c: Ink) {
  const cached = cache.get(c);
  if (cached) return cached;
  const out = [0, 0, 0];
  for (let i = 0; i < 16; i++) {
    let pos = 0,
      w = 1;
    for (let j = 0; j < 4; j++) {
      let x = c[j] / 5,
        l = Math.min(19, Math.floor(x)),
        b = (i >> j) & 1;
      pos = 21 * pos + l + b;
      w *= b ? x - l : 1 - x + l;
    }
    for (let j = 0; j < 3; j++) out[j] += w * lut[pos * 3 + j];
  }
  const result = out.map(Math.round);
  cache.set(c, result);
  return result;
}
export const hex = (c: Ink) =>
  "#" +
  rgb(c)
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
export function contrast(a: Ink, b: Ink) {
  const lum = (c: Ink) =>
    rgb(c).reduce(
      (s, x, i) =>
        s +
        [0.2126, 0.7152, 0.0722][i] *
          (x <= 10 ? x / 3294.6 : ((x / 255 + 0.055) / 1.055) ** 2.4),
      0.05,
    );
  let r = lum(a) / lum(b);
  return Math.max(r, 1 / r);
}
function color(h: number, s: number, k: number) {
  return [0, 4, 2]
    .map((n) => {
      let x = (h / 60 + n + 12) % 6;
      return Math.round(s * Math.max(0, Math.min(x, 4 - x, 1)));
    })
    .concat(k);
}
const first = [
  [
    "Coastal Dusk",
    [97, 66, 45, 48],
    [82, 34, 40, 20],
    [0, 0, 0, 100],
    [0, 73, 85, 0],
    [2, 4, 12, 0],
    [10, 28, 44, 0],
  ],
  [
    "Rosewood",
    [42, 92, 58, 48],
    [15, 68, 47, 8],
    [0, 0, 0, 100],
    [0, 40, 33, 0],
    [0, 6, 7, 0],
    [6, 21, 16, 0],
  ],
  [
    "Forest Canopy",
    [88, 41, 70, 50],
    [65, 19, 71, 12],
    [0, 0, 0, 100],
    [8, 27, 90, 0],
    [3, 2, 11, 0],
    [29, 10, 37, 0],
  ],
  [
    "Electric Iris",
    [99, 98, 22, 28],
    [72, 78, 0, 0],
    [0, 0, 0, 100],
    [0, 77, 14, 0],
    [3, 4, 0, 0],
    [25, 26, 0, 0],
  ],
  [
    "Golden Hour",
    [45, 63, 80, 54],
    [12, 70, 93, 10],
    [0, 0, 0, 100],
    [0, 31, 94, 0],
    [0, 4, 14, 0],
    [3, 19, 50, 0],
  ],
  [
    "Glacier Bay",
    [100, 78, 34, 36],
    [90, 43, 4, 0],
    [0, 0, 0, 100],
    [57, 0, 20, 0],
    [4, 0, 0, 0],
    [24, 6, 0, 0],
  ],
] as [string, ...Ink[]][];
export function library(): Palette[] {
  return Array.from({ length: 10000 }, (_, i) => {
    let g = i % 20,
      t = Math.floor(i / 20),
      group = groups[g],
      h = (t * 137 + g * 29) % 360,
      d = g === 14,
      m = g === 15;
    const s = [
      80, 65, 34, 100, 23, 52, 60, 48, 42, 82, 65, 95, 86, 90, 74, 60, 69, 74,
      95, 76,
    ][g];
    let colors = [
      color(h, s, 55 + (t % 20)),
      color(h + (m ? 0 : 25), s, 22 + (t % 19)),
      [0, 0, 0, 100],
      color(h + (m ? 0 : 150 + (t % 61)), Math.min(100, s + 14), t % 9),
      color(h, 3 + (t % 8), 0),
      color(h, 15 + (t % 21), 2),
    ];
    if (d)
      colors = [
        colors[4],
        colors[5],
        [0, 0, 0, 0],
        colors[3],
        colors[0],
        colors[1],
      ];
    if (first[i]) colors = first[i].slice(1) as Ink[];
    const name =
      first[i]?.[0] ||
      "Amber Quiet Wild Soft Velvet Misty Autumn Indigo Desert Alpine Silver Ocean Lunar Coral Summer Willow Winter Jade Ivory Midnight".split(
        " ",
      )[(t + g * 7) % 20] +
        " " +
        "Valley Bloom Tide Sky Garden Studio Ridge Clay Light Coast Haze Meadow Rain Peak Grove Shadow Stone Field Lake Dawn".split(
          " ",
        )[(Math.floor(t / 20) + g) % 20];
    return {
      id: i + 1,
      name,
      colors,
      group,
      family: families[[4, 0, 3, 6, 1, 5][i] ?? Math.round(h / 45) % 8],
    };
  });
}

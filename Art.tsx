import React from "react";
import { hex, type Palette } from "./colors";
export const templates = [
  "Book cover",
  "Textbook",
  "Magazine",
  "Brochure",
  "Flyer",
  "Business card",
  "Invitation",
  "Packaging",
  "Poster",
  "Letterhead",
];
export const copy = [
  ["The Art of", "Stillness", "A JOURNEY INTO NATURE", "ELEANOR HAYES"],
  ["Earth Science", "Landforms", "CHAPTER  04", "Mountains and valleys"],
  ["FIELD", "Notes", "VOL. 08    /    TRAVEL", "Beyond the horizon"],
  ["Terra", "Studio", "ARCHITECTURE", "Spaces for life"],
  ["Outdoor", "Festival", "18 – 20 JULY", "LIVE MUSIC   /   FOOD   /   ART"],
  ["Alex Morgan", "Designer", "STUDIO NORTH", "hello@example.com"],
  [
    "Olivia",
    "& James",
    "TOGETHER WITH THEIR FAMILIES",
    "12 SEPTEMBER   •   4 PM",
  ],
  ["Alpine", "Tea", "ORGANIC GREEN TEA", "HAND PICKED    /    100 G"],
  ["Explore", "More", "NATIONAL PARKS", "DISCOVER THE WILD"],
  ["Summit", "Press", "PUBLISHING HOUSE", "123 Hill Road  •  Studio 05"],
];
export function Art({
  p,
  t,
  words,
  onPick,
}: {
  p: Palette;
  t: number;
  words: string[];
  onPick?: (i: number) => void;
}) {
  const c = p.colors.map(hex);
  const attr = (i: number) => ({
    fill: c[i],
    onClick: () => onPick?.(i),
    style: { cursor: onPick ? "pointer" : "inherit" },
  });
  function label(
    i: number,
    x: number,
    y: number,
    size: number,
    s: string,
    center = true,
    serif = false,
    space = 0,
  ) {
    const w = center ? 500 : 540 - x;
    return (
      <text
        {...attr(i)}
        x={x}
        y={y}
        fontFamily={
          serif ? "Georgia, Times New Roman, serif" : "Arial, sans-serif"
        }
        fontWeight={serif ? 400 : 600}
        textAnchor={center ? "middle" : "start"}
        fontSize={
          Math.min(size, w / Math.max(1, s.length * 0.56) - 0 + 0) > 0
            ? Math.min(
                size,
                Math.max(
                  5,
                  (w - space * s.length) / Math.max(1, s.length * 0.54),
                ),
              )
            : size
        }
        letterSpacing={space}
      >
        {s}
      </text>
    );
  }
  const landscape = () => (
    <g>
      <circle {...attr(3)} cx="368" cy="424" r="95" />
      <path
        {...attr(5)}
        d="M0 414L76 398 130 413 211 377 235 391 262 384 308 411 348 428 386 423 498 371 518 375 568 344 600 353V900H0Z"
      />
      <path
        {...attr(1)}
        opacity=".55"
        d="M0 372L54 401 102 415 143 452 211 468 271 499 323 505 430 461 500 450 600 394V900H0Z"
      />
      <path
        {...attr(1)}
        d="M0 446Q105 479 198 535L328 559Q404 517 600 469V900H0Z"
      />
      <path
        {...attr(1)}
        opacity=".46"
        d="M0 395L132 454 195 502 283 531 396 492 512 415 600 399V588H0Z"
      />
      <path {...attr(4)} d="M0 553H600V900H0Z" />
      <path
        {...attr(5)}
        d="M303 566h130l-126 5zm-90 36h175l-196 6zm102 36h250l-300 6zM334 574h54l-48 3zM260 587h122l-85 3zM190 623h115l-83 4z"
      />
      <path
        {...attr(0)}
        d="M0 498Q91 528 157 573L286 602 93 621Q181 631 327 684L600 738V900H0Z"
      />
      <path
        {...attr(0)}
        d="M600 518Q511 566 396 580L600 597V613Q410 655 213 752H600Z"
      />
      {Array.from({ length: 49 }, (_, i) => {
        let x = i < 30 ? i * 6 : 600 - (i - 30) * 8,
          y = i < 30 ? 519 + x * 0.4 : 532 + (600 - x) * 0.32,
          h =
            (i < 30 ? 185 - x * 0.84 : 135 - (600 - x) * 0.67) *
            (0.45 + ((i * 13) % 19) / 28);
        return (
          <path
            key={i}
            {...attr(0)}
            transform={"translate(" + x + " " + y + ") scale(" + h / 100 + ")"}
            d="M0 -100L-9 -58 -5 -60 -14 -33 -10 -35 -20 0 -2 -2 -2 12H2V-2L20 0 10 -35 14 -33 5 -60 9 -58Z"
          />
        );
      })}
      <g stroke={c[0]} fill="none" strokeWidth="2.7">
        <path d="M130 342q14 0 21 10 4-10 19-13m6-18q10 0 15 7 5-9 16-10m-4 36q9 0 14 6 3-7 12-9" />
      </g>
    </g>
  );
  const [a, b, d, e] = words;
  const wide = t === 5 || t === 2;
  const para = (y: number) => (
    <g>
      {[
        "The first light falls across the quiet valley.",
        "Layers of rock rise above the forest floor,",
        "shaped by wind and water over time.",
      ].map((line, i) => (
        <g key={i}>{label(2, 50, y + i * 32, 22, line, false, true)}</g>
      ))}
    </g>
  );
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={"0 0 600 " + (wide ? 370 : 840)}
      style={{ display: "block", width: "100%" }}
    >
      <rect {...attr(4)} width="600" height="840" />
      {[
        () => (
          <>
            {landscape()}
            {label(1, 300, 78, 17, d, true, false, 5)}
            {label(0, 300, 181, 96, a, true, true, -3)}
            {label(0, 300, 276, 111, b, true, true, -4)}
            {label(4, 300, 787, 22, e, true, false, 6)}
          </>
        ),
        () => (
          <>
            <rect {...attr(5)} width="600" height="110" />
            {label(0, 44, 73, 48, a, false)}
            {label(1, 50, 165, 18, d, false)}
            {label(0, 50, 246, 72, b, false, true)}
            <g transform="translate(50 20) scale(.83 .65)">{landscape()}</g>
            {label(1, 50, 648, 27, e, false)}
            {para(705)}
          </>
        ),
        () => (
          <>
            <g transform="translate(300 -134) scale(.5 .6)">{landscape()}</g>
            {label(1, 25, 42, 12, d, false)}
            {label(0, 25, 132, 82, a, false)}
            {label(0, 25, 204, 74, b, false, true)}
            {label(2, 25, 310, 20, e, false, true)}
          </>
        ),
        () => (
          <>
            <rect {...attr(5)} width="600" height="530" />
            <circle {...attr(3)} cx="404" cy="160" r="96" />
            <path {...attr(1)} d="M0 286L306 121V530H0Z" />
            <path {...attr(0)} d="M306 121L600 285V530H306Z" />
            <path {...attr(4)} d="M78 530V353a76 76 0 0 1 152 0V530Z" />
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                stroke={c[5]}
                strokeWidth="9"
                d={"M" + (354 + i * 50) + " " + (213 + i * 27) + "V530"}
              />
            ))}
            {label(1, 50, 55, 16, d, false, false, 4)}
            {label(0, 50, 640, 80, a + " " + b, false, true)}
            {label(1, 50, 690, 28, e, false)}
            {para(743)}
          </>
        ),
        () => (
          <>
            <rect {...attr(3)} width="600" height="840" />
            <circle {...attr(4)} cx="300" cy="492" r="170" />
            {[1, 0].map((j, k) => (
              <path
                key={j}
                {...attr(j)}
                transform={"translate(0 " + k * 90 + ")"}
                d="M0 435Q150 595 310 473T600 468V840H0Z"
              />
            ))}
            {label(4, 300, 54, 20, d)}
            {label(0, 300, 168, 106, a)}
            {label(0, 300, 269, 110, b)}
            {label(4, 300, 794, 20, e)}
          </>
        ),
        () => (
          <>
            <rect {...attr(0)} width="190" height="370" />
            <circle {...attr(3)} cx="95" cy="185" r="60" />
            {label(1, 225, 65, 15, d, false, false, 3)}
            {label(0, 225, 175, 48, a, false, true)}
            {label(1, 225, 212, 22, b, false)}
            {label(2, 225, 315, 17, e, false)}
          </>
        ),
        () => (
          <>
            <rect
              x="26"
              y="26"
              width="548"
              height="788"
              fill="none"
              stroke={c[5]}
              strokeWidth="5"
            />
            <circle {...attr(3)} cx="300" cy="160" r="27" />
            {label(1, 300, 254, 16, d, true, false, 3)}
            {label(0, 300, 399, 98, a, true, true)}
            {label(0, 300, 503, 92, b, true, true)}
            {label(2, 300, 655, 20, e)}
          </>
        ),
        () => (
          <>
            <rect {...attr(5)} width="600" height="840" />
            <rect {...attr(4)} x="64" y="42" width="472" height="740" rx="22" />
            <g transform="translate(64 87) scale(.786)">{landscape()}</g>
            {label(1, 300, 122, 19, d)}
            {label(0, 300, 230, 90, a, true, true)}
            {label(0, 300, 312, 90, b, true, true)}
            {label(4, 300, 706, 18, e)}
          </>
        ),
        () => (
          <>
            <circle {...attr(3)} cx="300" cy="470" r="149" />
            <path {...attr(5)} d="M0 405L350 657 600 382V840H0Z" />
            <path {...attr(1)} d="M0 620L297 403 600 618V840H0Z" />
            <path
              {...attr(4)}
              d="M199 475L297 403 402 478 308 448 264 479 256 451Z"
            />
            <path {...attr(0)} d="M0 548L334 688 600 546V840H0Z" />
            {label(0, 300, 124, 118, a)}
            {label(0, 300, 236, 125, b)}
            {label(1, 300, 285, 22, d, true, false, 4)}
            {label(4, 300, 794, 20, e)}
          </>
        ),
        () => (
          <>
            <circle {...attr(3)} cx="83" cy="85" r="40" />
            {label(0, 148, 91, 44, a + " " + b, false, true)}
            {label(1, 148, 120, 13, d, false, false, 3)}
            {para(310)}
            <rect {...attr(5)} y="735" width="600" height="105" />
            {label(0, 300, 797, 17, e)}
          </>
        ),
      ][t]()}
    </svg>
  );
}

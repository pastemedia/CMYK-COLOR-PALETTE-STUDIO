import React, { useState as state, useMemo, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { get, set } from "idb-keyval";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  SwatchBook,
  FileText,
  FileImage,
  Table2,
  Share,
  Type,
  Undo2,
  Redo2,
  Columns2,
  Heart,
  Search,
  SlidersHorizontal,
  Shuffle,
  Lock,
  LockOpen,
  Plus,
  Minus,
  Maximize,
  Copy,
  Bookmark,
  ArrowLeftRight,
  X,
  ChevronDown,
  Check,
  Palette as Paint,
  Layers,
  Settings2,
} from "lucide-react";
import {
  library,
  groups,
  families,
  roles,
  hex,
  rgb,
  init,
  contrast,
  type Palette,
  type Ink,
} from "./colors";
import { templates, Art, copy } from "./Art";
import { download } from "./export";
import "./style.css";
let all: Palette[];
type Store = { fav: number[]; saved: Palette[] };
const toggle = (a: number[], i: number) =>
  a.includes(i) ? a.filter((x) => x !== i) : [...a, i];
const Thumb = React.memo(function Thumb({
  p,
  i,
  words,
}: {
  p: Palette;
  i: number;
  words: string[];
}) {
  return (
    <div className="frame">
      <div className={i === 2 || i === 5 ? "horizontal" : "vertical"}>
        <Art p={p} t={i} words={words} />
      </div>
    </div>
  );
});
function App({ start }: { start: Store }) {
  const [db, save] = state(start),
    [past, back] = state<Palette[]>([]),
    [future, forward] = state<Palette[]>([]),
    [p, show] = state(all[0]),
    [role, pick] = state(0),
    [locks, lock] = state<number[]>([]),
    [query, search] = state(""),
    [group, filter] = state(""),
    [family, hue] = state(""),
    [tab, select] = state(0),
    [scroll, move] = state(0),
    [t, layout] = state(0),
    [texts, edit] = state(copy),
    [compare, pin] = state<Palette | null>(null),
    [zoom, scale] = state(100),
    [modal, open] = state(""),
    [notice, tell] = state(""),
    [mobile, panel] = state(0),
    [name, rename] = state(""),
    [filters, expand] = state(false);
  const list = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLDivElement>(null),
    drag = useRef(0);
  function activate(i: number) {
    layout(i);
    scale(100);
    open("");
    requestAnimationFrame(() =>
      tray.current?.children[i]?.scrollIntoView({
        inline: "nearest",
        block: "nearest",
      }),
    );
  }
  useEffect(() => {
    if (!modal) return;
    const dialog = document.querySelector("dialog")!;
    dialog.showModal();
    return () => dialog.close();
  }, [modal]);
  const { saved, fav } = db;
  const results = useMemo(
    () =>
      (tab === 2
        ? saved
        : tab === 1
          ? [...saved, ...all].filter((a) => fav.includes(a.id))
          : all
      ).filter(
        (a) =>
          (!group || group === a.group) &&
          (!family || family === a.family) &&
          (
            a.name +
            " " +
            a.group +
            " #" +
            String(a.id).padStart(5, "0") +
            " " +
            a.id
          )
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [db, query, group, family, tab],
  );
  useEffect(() => {
    if (list.current) list.current.scrollTop = 0;
    move(0);
  }, [query, group, family, tab]);
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => tell(""), 2200);
      return () => clearTimeout(id);
    }
  }, [notice]);
  async function persist(next: Store) {
    try {
      await set("db", next);
      save(next);
    } catch {
      tell("Local storage unavailable");
    }
  }
  function change(a: Palette) {
    back([...past.slice(-79), p]);
    forward([]);
    show(a);
  }
  function choose(a: Palette) {
    change({
      ...a,
      colors: a.colors.map((c, i) => (locks.includes(i) ? p.colors[i] : c)),
    });
  }
  function replace(c: Ink) {
    const apply = drag.current === 2 ? show : change;
    if (drag.current) drag.current = 2;
    apply({ ...p, colors: p.colors.map((x, i) => (i === role ? c : x)) });
  }
  function update(j: number, v: number) {
    replace(
      ink.map((x, i) =>
        i === j ? Math.min(100, Math.max(0, Math.round(v))) : x,
      ),
    );
  }
  const ink = p.colors[role],
    total = ink.reduce((a, b) => a + b),
    startRow = Math.max(0, Math.floor(scroll / 96) - 2);
  const warnings = p.colors
    .map((c, i) =>
      c.reduce((a, b) => a + b) > 300
        ? roles[i] + " exceeds 300% ink"
        : i <= 2 && contrast(c, p.colors[4]) < (i === 0 ? 3 : 4.5)
          ? roles[i] + " has low contrast on background"
          : "",
    )
    .filter(Boolean);
  const sw = (a: Palette) => (
    <div className="strip">
      {a.colors.map((c, i) => (
        <i key={i} style={{ background: hex(c) }} />
      ))}
    </div>
  );
  const wide = t === 2 || t === 5;
  const btn = (
    label: string,
    icon: React.ReactNode,
    fn: () => void,
    disabled = false,
  ) => (
    <button title={label} aria-label={label} disabled={disabled} onClick={fn}>
      {icon}
    </button>
  );
  const copyValue = (v: string) =>
    navigator.clipboard
      .writeText(v)
      .then(() => tell("Copied " + v))
      .catch(() => tell("Clipboard unavailable"));
  return (
    <main>
      <header>
        <div className="logo">
          <i />
          <i />
          <i />
        </div>
        <strong>Chroma</strong>
        <span className="tag">CMYK Palette Studio</span>
        <b />
        {btn(
          "Undo",
          <Undo2 />,
          () => {
            forward([p, ...future]);
            show(past.at(-1)!);
            back(past.slice(0, -1));
          },
          !past.length,
        )}
        {btn(
          "Redo",
          <Redo2 />,
          () => {
            back([...past, p]);
            show(future[0]);
            forward(future.slice(1));
          },
          !future.length,
        )}
        <button
          aria-pressed={!!compare}
          title="Compare"
          className={"boxed " + (compare ? "active" : "")}
          onClick={() => {
            pin(compare ? null : p);
            if (!compare) tell("Select another palette to compare");
          }}
        >
          <Columns2 />
          <span>Compare</span>
        </button>
        <button className="dark" onClick={() => open("Export")}>
          <Share />
          Export
          <ChevronDown size={14} />
        </button>
      </header>
      <section>
        <aside className={mobile === 0 ? "visible" : ""}>
          <div className="pad">
            <div className="row">
              <SwatchBook />
              <h2>Palettes</h2>
              <small>{results.length.toLocaleString("en-US")}</small>
              <b />
              {btn(
                "Shuffle unlocked colors",
                <Shuffle />,
                () => {
                  if (results.length) {
                    let i = Math.floor(Math.random() * results.length);
                    if (results[i].id === p.id) i = (i + 1) % results.length;
                    choose(results[i]);
                    if (list.current) list.current.scrollTop = i * 96;
                  }
                },
                !results.length,
              )}
            </div>
            <div className="tabs">
              {["All palettes", "Favorites", "Custom"].map((x, i) => (
                <button
                  key={x}
                  className={tab === i ? "chosen" : ""}
                  aria-pressed={i === tab}
                  onClick={() => select(i)}
                >
                  {x}
                </button>
              ))}
            </div>
            <div className="row">
              <label className="search">
                <Search />
                <input
                  aria-label="Search palettes"
                  placeholder="Search palettes…"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              <button
                aria-expanded={filters}
                aria-label="Filters"
                className={
                  "boxed " + (filters || group || family ? "active" : "")
                }
                onClick={() => expand(!filters)}
              >
                <SlidersHorizontal />
              </button>
            </div>
            {filters && (
              <div className="row filters">
                {[groups, families].map((arr, i) => (
                  <select
                    aria-label={i ? "Color family" : "Collection"}
                    key={i}
                    value={i ? family : group}
                    onChange={(e) => (i ? hue : filter)(e.target.value)}
                  >
                    <option value="">
                      {i ? "All colors" : "All collections"}
                    </option>
                    {arr.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                ))}
              </div>
            )}
          </div>
          <div
            className="list"
            ref={list}
            onScroll={(e) =>
              move(Math.floor(e.currentTarget.scrollTop / 96) * 96)
            }
          >
            {!results.length && (
              <p>
                No palettes here yet. Try another filter, favorite a palette or
                save a custom one.
              </p>
            )}
            <div style={{ height: results.length * 96, position: "relative" }}>
              {results.slice(startRow, startRow + 25).map((a, j) => (
                <div
                  key={a.id}
                  className={"card " + (p.id === a.id ? "selected" : "")}
                  style={{ top: (startRow + j) * 96 }}
                >
                  <button
                    className="palette"
                    aria-pressed={p.id === a.id}
                    onClick={() => choose(a)}
                  >
                    <div>
                      <span>{a.name}</span>{" "}
                      <em>#{String(a.id).padStart(5, "0")}</em>
                    </div>
                    {sw(a)}
                  </button>
                  {btn(
                    "Favorite " + a.name,
                    <Heart
                      fill={fav.includes(a.id) ? "#ed5972" : "none"}
                      color={fav.includes(a.id) ? "#ed5972" : undefined}
                    />,
                    () => persist({ ...db, fav: toggle(fav, a.id) }),
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>
        <article>
          <div className="bar">
            <button
              className="gallery"
              onClick={() => open("Layouts")}
              title="Browse layouts"
            >
              <LayoutGrid />
              {templates[t]}
              <ChevronDown />
            </button>
            <b />
            {btn("Edit text", <Type />, () => open("Edit text"))}
            <div className="divider" />
            {btn("Zoom out", <Minus />, () => scale(zoom - 10), zoom <= 50)}
            <button onClick={() => scale(100)}>{zoom}%</button>
            {btn("Zoom in", <Plus />, () => scale(zoom + 10), zoom >= 200)}
            {btn("Fit preview", <Maximize />, () => scale(100))}
          </div>
          <div className="stage">
            <div
              className="canvas"
              style={{ width: zoom + "%", height: zoom + "%" }}
            >
              {(compare ? [compare, p] : [p]).map((a, i) => (
                <div className="slot" key={i}>
                  <div
                    className={
                      a === p && (!compare || i === 1)
                        ? "paper current"
                        : "paper"
                    }
                    style={{
                      width: wide ? "min(91cqw,140cqh)" : "min(88cqw,63cqh)",
                    }}
                  >
                    <Art
                      p={a}
                      t={t}
                      words={texts[t]}
                      onPick={(r) => {
                        pick(r);
                        panel(1);
                      }}
                    />
                    {compare && (
                      <center>
                        {i === 0 ? "Original" : "Current"} · {a.name}
                      </center>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rail">
            {btn("Previous layout", <ChevronLeft />, () =>
              activate((t + 9) % 10),
            )}
            <div className="tray" ref={tray}>
              {templates.map((x, i) => (
                <button
                  key={x}
                  aria-pressed={t === i}
                  aria-label={x}
                  className={t === i ? "focus" : ""}
                  onClick={() => activate(i)}
                >
                  <Thumb p={p} i={i} words={texts[i]} />
                  {x}
                </button>
              ))}
            </div>
            {btn("Next layout", <ChevronRight />, () => activate((t + 1) % 10))}
          </div>
        </article>
        <aside className={"right " + (mobile === 1 ? "visible" : "")}>
          <div className="pad">
            <div className="row">
              <Layers />
              <h2>Color roles</h2>
              <b />
              {btn("Swap colors", <ArrowLeftRight />, () =>
                open("Swap with " + roles[role]),
              )}
            </div>
            {roles.map((x, i) => (
              <div
                key={x}
                className={"row role " + (role === i ? "active" : "")}
              >
                <button aria-pressed={role === i} onClick={() => pick(i)}>
                  <i style={{ background: hex(p.colors[i]) }}>
                    {i === role && (
                      <Check
                        color={
                          contrast(p.colors[i], [0, 0, 0, 0]) > 3
                            ? "white"
                            : "#111"
                        }
                      />
                    )}
                  </i>
                  {x}
                  <b />
                  <em>{hex(p.colors[i])}</em>
                </button>
                {btn(
                  (locks.includes(i) ? "Unlock " : "Lock ") + x,
                  locks.includes(i) ? <Lock /> : <LockOpen />,
                  () => lock(toggle(locks, i)),
                )}
              </div>
            ))}
          </div>
          <div className="pad editor">
            <div className="row">
              <SlidersHorizontal />
              <h3>CMYK editor</h3>
              <b />
              <small>{roles[role]}</small>
            </div>
            {ink.map((v, j) => (
              <label className="slider" key={j}>
                {"CMYK"[j]}
                <input
                  aria-label={"CMYK"[j]}
                  type="range"
                  onPointerDown={() => (drag.current = 1)}
                  onLostPointerCapture={() => (drag.current = 0)}
                  onBlur={() => (drag.current = 0)}
                  style={{
                    background:
                      "linear-gradient(to right,#f3f4f6," +
                      ["#00aeef", "#ec008c", "#ffda00", "#13141a"][j] +
                      ")",
                  }}
                  value={v}
                  onChange={(e) => update(j, +e.target.value)}
                />
                <input
                  aria-label={
                    ["Cyan", "Magenta", "Yellow", "Black"][j] + " percentage"
                  }
                  type="number"
                  min="0"
                  max="100"
                  value={v}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => update(j, +e.target.value)}
                />{" "}
                %
              </label>
            ))}
            <div className="row values">
              {[hex(ink), rgb(ink).join(", ")].map((v, i) => (
                <button key={i} onClick={() => copyValue(v)}>
                  {i ? "RGB" : "HEX"} <strong>{v}</strong>
                  <Copy />
                </button>
              ))}
            </div>
            <div className="row info">
              <button onClick={() => copyValue(ink.join(", "))}>
                Copy CMYK <Copy />
              </button>
              <b />
              Total ink {total}%
            </div>
            {role === 2 && (
              <button onClick={() => replace([0, 0, 0, 100])}>
                Use pure black
              </button>
            )}
            {warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
          <div className="save">
            <button
              className="boxed"
              onClick={() => {
                rename(p.name + " Custom");
                open("Save palette");
              }}
            >
              <Bookmark />
              Save palette
            </button>
            <center>FOGRA39L Coated · Screen simulation</center>
          </div>
        </aside>
      </section>
      <nav>
        {["Palettes", "Color editor"].map((x, i) => (
          <button
            key={x}
            className={mobile === i ? "active" : ""}
            onClick={() => panel(i)}
          >
            {i ? <Settings2 /> : <Paint />}
            {x}
          </button>
        ))}
      </nav>
      {notice && <output>{notice}</output>}
      {modal && (
        <dialog
          aria-label={modal}
          onCancel={() => open("")}
          onClick={() => open("")}
        >
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="row">
              <h2>{modal}</h2>
              <b />
              {btn("Close", <X />, () => open(""))}
            </div>
            {modal === "Layouts" ? (
              <div className="grid">
                {templates.map((x, i) => (
                  <button
                    className={i === t ? "active" : ""}
                    key={x}
                    onClick={() => activate(i)}
                  >
                    <Thumb p={p} i={i} words={texts[i]} />
                    {x}
                  </button>
                ))}
              </div>
            ) : modal === "Export" ? (
              [
                "PDF · CMYK palette sheet",
                "PNG · Current layout",
                "ASE · Adobe swatches",
                "CSV · Color values",
              ].map((x, i) => (
                <button
                  key={x}
                  onClick={() => {
                    download(p, x.slice(0, 3).toLowerCase()).catch(() =>
                      tell("Export failed"),
                    );
                    open("");
                  }}
                >
                  {[<FileText />, <FileImage />, <SwatchBook />, <Table2 />][i]}
                  {x}
                </button>
              ))
            ) : modal === "Edit text" ? (
              texts[t].map((s, j) => (
                <input
                  aria-label={"Text " + (j + 1)}
                  key={j}
                  value={s}
                  maxLength={36}
                  onChange={(e) =>
                    edit(
                      texts.map((arr, i) =>
                        i === t
                          ? arr.map((v, k) => (k === j ? e.target.value : v))
                          : arr,
                      ),
                    )
                  }
                />
              ))
            ) : modal === "Save palette" ? (
              <>
                {sw(p)}
                <input
                  aria-label="Palette name"
                  value={name}
                  maxLength={30}
                  onChange={(e) => rename(e.target.value)}
                />
                <button
                  className="dark"
                  disabled={!name.trim()}
                  onClick={() => {
                    let a = {
                      ...p,
                      id: 10001 + saved.length,
                      name: name.trim(),
                    };
                    persist({ ...db, saved: [a, ...saved] });
                    show(a);
                    open("");
                    select(2);
                    filter("");
                    hue("");
                    search("");
                    panel(0);
                  }}
                >
                  <Check />
                  Save
                </button>
              </>
            ) : (
              roles.map(
                (x, i) =>
                  i !== role && (
                    <button
                      key={i}
                      onClick={() => {
                        let colors = p.colors.slice();
                        colors[role] = colors[i];
                        colors[i] = ink;
                        change({ ...p, colors });
                        open("");
                      }}
                    >
                      {x}
                    </button>
                  ),
              )
            )}
          </div>
        </dialog>
      )}
    </main>
  );
}
async function boot() {
  await init();
  all = library();
  let start;
  try {
    start = await get("db");
  } catch {
    start = null;
  }
  createRoot(document.getElementById("root")!).render(
    <App start={start || { fav: [], saved: [] }} />,
  );
  if (
    !("inkTable" in globalThis) &&
    "serviceWorker" in navigator &&
    import.meta.env.PROD
  )
    navigator.serviceWorker.register("/sw.js");
}
boot();

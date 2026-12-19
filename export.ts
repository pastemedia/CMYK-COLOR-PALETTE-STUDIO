import { jsPDF } from "jspdf";
import { roles, hex, rgb, type Palette } from "./colors";
export async function download(p: Palette, format: string) {
  const name = p.name.replace(/[^a-z0-9 -]/gi, "_");
  let blob: Blob;
  if (format === "pdf") {
    const doc = new jsPDF();
    doc.setFontSize(23).text(name, 18, 23);
    p.colors.forEach((c, i) => {
      const y = 36 + i * 40;
      doc
        .setFillColor(
          ...(c.map((x) => x / 100) as [number, number, number, number]),
        )
        .rect(18, y, 48, 32, "F");
      doc
        .setFontSize(14)
        .text(roles[i], 75, y + 8)
        .setFontSize(11)
        .text("CMYK   " + c.join("  /  "), 75, y + 17)
        .text("RGB   " + rgb(c).join("  /  ") + "     " + hex(c), 75, y + 25);
    });
    doc.text("FOGRA39L Coated   /   Screen values are simulations", 18, 286);
    blob = doc.output("blob");
  } else if (format === "csv") {
    blob = new Blob([
      [
        "Role,C,M,Y,K,R,G,B,HEX",
        ...p.colors.map((c, i) =>
          [roles[i], ...c, ...rgb(c), hex(c)].join(","),
        ),
      ].join("\r\n"),
    ]);
  } else if (format === "ase") {
    let arr: number[] = [];
    function push(x: number, n = 4) {
      for (let j = n - 1; j >= 0; j--) arr.push((x >>> (8 * j)) & 255);
    }
    const str = (s: string, n = 1) =>
      [...s].forEach((x) => push(x.charCodeAt(0), n));
    str("ASEF");
    push(65536);
    push(6);
    p.colors.forEach((c, i) => {
      const s = roles[i] + "\0";
      push(1, 2);
      push(24 + 2 * s.length);
      push(s.length, 2);
      str(s, 2);
      str("CMYK");
      for (const x of c) {
        let v = new DataView(new ArrayBuffer(4));
        v.setFloat32(0, x / 100);
        push(v.getUint32(0));
      }
      push(2, 2);
    });
    blob = new Blob([new Uint8Array(arr)]);
  } else {
    const svg = document
      .querySelector(".current svg")!
      .cloneNode(true) as SVGSVGElement;
    const canvas = document.createElement("canvas");
    canvas.width = 1800;
    canvas.height = svg.viewBox.baseVal.height * 3;
    svg.style.width = "1800px";
    svg.style.height = canvas.height + "px";
    const img = new Image();
    img.src =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(new XMLSerializer().serializeToString(svg));
    await img.decode();
    canvas.getContext("2d")!.drawImage(img, 0, 0);
    blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((b) => resolve(b!)),
    );
  }
  const android = (
    window as Window & {
      ChromaFiles?: { save: (name: string, data: string) => void };
    }
  ).ChromaFiles;
  if (android) {
    const reader = new FileReader();
    await new Promise<void>((resolve, reject) => {
      reader.onload = () => {
        android.save(name + "." + format, String(reader.result).split(",")[1]);
        resolve();
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name + "." + format;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

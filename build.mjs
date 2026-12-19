import fs from "node:fs";
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter((x) => fs.statSync("dist/" + x).isFile())
  .map((x) => "/" + x);
fs.writeFileSync(
  "dist/sw.js",
  `const key="chroma-${Date.now()}";
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(${JSON.stringify(["/", ...files])})).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('chroma-')&&k!==key).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>e.respondWith(caches.open(key).then(c=>c.match(e.request,{ignoreVary:true})).then(r=>r||fetch(e.request)))`,
);
const read = (x) => fs.readFileSync("dist" + x, "utf8");
const html = read("/index.html")
  .replace(/<link rel="(manifest|icon)"[^>]*>/g, "")
  .replace(
    /<link rel="stylesheet"[^>]*>/,
    () => "<style>" + read(files.find((x) => x.endsWith(".css"))) + "</style>",
  )
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () =>
      '<script type="module">globalThis.inkTable=Uint8Array.from(atob("' +
      fs.readFileSync("dist/coated.bin").toString("base64") +
      '"),x=>x.charCodeAt(0));' +
      read(
        files.find((x) => x.startsWith("/assets/index-") && x.endsWith(".js")),
      ).replaceAll("</script", "<\\/script") +
      "</script>",
  );
fs.writeFileSync("Chroma.html", html);

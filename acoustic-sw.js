const release = {"version":"50cfb97c77a14662d76fa1483e907ad4e4b6bb485df35530ffdfcf04b0e1637a","assets":[{"path":"./app.js","integrity":"sha256-v75GRioq1/yrocVG4AyBBBQaVi0f75Uz7aniYfP/Sk0="},{"path":"./coverage.worker.js","integrity":"sha256-7W0Lj4ZcFpGE/gCq6T6jbW8aJTQOvVRW8JsHCehHNgw="},{"path":"./specular.worker.js","integrity":"sha256-p7Ky+L0+mRoPj7PDoFzFvLkYHBiMYR4Le8S5rxpGfZs="},{"path":"./spectrum.worker.js","integrity":"sha256-hVhFKmJZm1TvOvcJpWwzuK5P+gPokju2hpfywt7HWBY="},{"path":"./styles.css","integrity":"sha256-iJLiQhqK9qx1P+NQF+GGT/Q7gYPYBNr9QDqaPG3Sn00="},{"path":"./scene.schema.json","integrity":"sha256-jMKffWSiLkCGRs7XbYtiVLwkG03re1mXLJY/vtDRPyM="},{"path":"./project.schema.json","integrity":"sha256-tfvOrrA+aFUNDG/ffnhq8hc4keIeOwYNzdOX85hV8wk="},{"path":"./simulation.schema.json","integrity":"sha256-O8VwcKBNECFcQZRIclg1BirkNqGa/ZS3FmiNIUiouQk="},{"path":"./coverage.schema.json","integrity":"sha256-NrLNq3fkvYjpS8m7142qyngmi66y7FUCVmepKdV5PGY="},{"path":"./specular.schema.json","integrity":"sha256-j6vYH4aCUNPw5mt/d5DIBU2AGZI0gLihBHi4yc7iIGE="},{"path":"./modes.schema.json","integrity":"sha256-AHaMUyKT+Zs/EYRfl/KrLbOLvey6eS3lalIb+xN/5fs="},{"path":"./modes-request.schema.json","integrity":"sha256-L+xiDm2Ds0cwbZ2SRFSkE6K3rZocvzrYoWC4YXRctK0="},{"path":"./mode-pressure.schema.json","integrity":"sha256-cuItgDi2X9uHbF68DP4YuK1J9JaJaw82N6XnqwdcmJA="},{"path":"./frequency-response.schema.json","integrity":"sha256-+aWLHJbST9jTgYkY3mGsz0YZFk67RPP/xd//hCpbFWU="},{"path":"./binaural-correlation.schema.json","integrity":"sha256-VJxckZMN0IhtdEQiWO6Y8vf2Oufo/0sF4yZTU/0y8aI="},{"path":"./journal.schema.json","integrity":"sha256-VcWCS/9rRTECHJ7TSWdXWeP7E82sjp0cHE1mzl/PDHA="},{"path":"./offline.js","integrity":"sha256-NW3Bh6i+JEjr/s7vmUE5VDrtjZOQw2lsFh+SdShbZng="},{"path":"./index.html","integrity":"sha256-0226L68a8E80h4WlJ2O7b/llcwFEPRl5DbFsu20tf/Q="}]};
const scope = new URL(self.registration.scope);
const prefix = "semio-acoustic-shell:" + scope.href + ":";
const cacheName = prefix + release.version;
const index = new URL("./index.html", scope);
const assets = new Map(release.assets.map(({ path, integrity }) => [new URL(path, scope).href, integrity]));

async function installShell() {
  const requests = Array.from(assets, ([href, integrity]) => new Request(href, { cache: "reload", integrity }));
  const responses = await Promise.all(requests.map((request) => fetch(request)));
  if (!responses.every((response) => response.ok)) throw new Error("Acoustic shell download failed.");
  const cache = await caches.open(cacheName);
  try {
    for (const [index, response] of responses.entries()) await cache.put(requests[index], response);
  } catch (error) {
    await caches.delete(cacheName);
    throw error;
  }
}

async function activateShell() {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name.startsWith(prefix) && name !== cacheName).map((name) => caches.delete(name)));
  await self.clients.claim();
}

async function responseFor(request, href) {
  const cache = await caches.open(cacheName);
  return (await cache.match(href, { ignoreVary: true })) ?? fetch(request);
}

self.addEventListener("install", (event) => {
  event.waitUntil(installShell());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(activateShell());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;
  if (request.mode === "navigate" && (url.pathname === scope.pathname || url.pathname === index.pathname)) {
    event.respondWith(responseFor(request, index.href));
  } else if (assets.has(url.href)) {
    event.respondWith(responseFor(request, url.href));
  }
});

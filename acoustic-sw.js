const release = {"version":"1520502647f983829e57192a9191a21e742650b519a60f1ac7f82ff05fa3d146","assets":[{"path":"./app.js","integrity":"sha256-D9UolCsyT7QJgETl8dIGHrcVddDa8WCEZ45GVQNAAns="},{"path":"./analysis-export.worker.js","integrity":"sha256-H1nRM6GRkfotBA7+xSXW7QZa92XunPsuYbI1n93oWAY="},{"path":"./coverage.worker.js","integrity":"sha256-RtGP082wag7geTfm5LPd6i/54CcGsKxsnfS4QrKMKDU="},{"path":"./specular.worker.js","integrity":"sha256-vXM+qUY72R7RAcbAKvXdWcQN+LKSlFzeqAAmQhxg9Pg="},{"path":"./spectrum.worker.js","integrity":"sha256-hVhFKmJZm1TvOvcJpWwzuK5P+gPokju2hpfywt7HWBY="},{"path":"./styles.css","integrity":"sha256-FTtM1j2MHxsOCfT3Rn/zd+7Cc86V5QUhEAi0fVZI4gM="},{"path":"./scene.schema.json","integrity":"sha256-RMGc6bx0hk6K8/qIfaLutoKuEfEgLQY/x2Q/NNlU2Bw="},{"path":"./project.schema.json","integrity":"sha256-PwVDm2/TTDnVxiZeDHg9jFoqsi89Wz6dextPoF0IMx0="},{"path":"./listening-handoff.schema.json","integrity":"sha256-cSwN9cQkRu2+ReuoqlWwaGuqm4RkgvTuY6alm041e8g="},{"path":"./simulation.schema.json","integrity":"sha256-LdCr4flZgu7SzxF5Y89xnZZiqbNHOT4XZ1zgFm0MAe8="},{"path":"./coverage.schema.json","integrity":"sha256-TBXFUubjaXvezJrdGHuix3aT+UX93tYjyQRE8Qz1vR0="},{"path":"./specular.schema.json","integrity":"sha256-hobffN7vqsKKmSkKpN1ngmSg2NVHW7xhg1VcrsnsvAo="},{"path":"./modes.schema.json","integrity":"sha256-AHaMUyKT+Zs/EYRfl/KrLbOLvey6eS3lalIb+xN/5fs="},{"path":"./modes-request.schema.json","integrity":"sha256-L+xiDm2Ds0cwbZ2SRFSkE6K3rZocvzrYoWC4YXRctK0="},{"path":"./mode-pressure.schema.json","integrity":"sha256-cuItgDi2X9uHbF68DP4YuK1J9JaJaw82N6XnqwdcmJA="},{"path":"./frequency-response.schema.json","integrity":"sha256-+aWLHJbST9jTgYkY3mGsz0YZFk67RPP/xd//hCpbFWU="},{"path":"./binaural-correlation.schema.json","integrity":"sha256-VJxckZMN0IhtdEQiWO6Y8vf2Oufo/0sF4yZTU/0y8aI="},{"path":"./journal.schema.json","integrity":"sha256-7FOIouALDmcNZfgmDsnbnSd8kfNOlPKkSpGWvtS7lOk="},{"path":"./offline.js","integrity":"sha256-NW3Bh6i+JEjr/s7vmUE5VDrtjZOQw2lsFh+SdShbZng="},{"path":"./index.html","integrity":"sha256-jNCbP3rlpDoAxNarous6hR4wY8Sm4Cf4S0wDC9rKcjs="}]};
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

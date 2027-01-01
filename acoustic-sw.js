const release = {"version":"079415cd89ffdbf5ebfb1ff9ae950193a7aa02a2e7e5cc7c3f95d37d06fef96e","assets":[{"path":"./app.js","integrity":"sha256-Ug4ZGURbKscDZoLE2x/S0J9URPLKsQeeviSGqJ7D7W4="},{"path":"./analysis-export.worker.js","integrity":"sha256-2gOunlXQv/eyQBeWgVrsOWP7EEdTTx6v8CA8xDBO6wY="},{"path":"./coverage.worker.js","integrity":"sha256-VtjBpcBmJQFJ+k3F67ihRZpnZazqjCqZGFBQMfDLL3Y="},{"path":"./specular.worker.js","integrity":"sha256-monU5hu9YuJdyiKYK7iYyxxCBg3caQKaN7Gxp1eFr3w="},{"path":"./spectrum.worker.js","integrity":"sha256-hVhFKmJZm1TvOvcJpWwzuK5P+gPokju2hpfywt7HWBY="},{"path":"./styles.css","integrity":"sha256-FTtM1j2MHxsOCfT3Rn/zd+7Cc86V5QUhEAi0fVZI4gM="},{"path":"./scene.schema.json","integrity":"sha256-RMGc6bx0hk6K8/qIfaLutoKuEfEgLQY/x2Q/NNlU2Bw="},{"path":"./project.schema.json","integrity":"sha256-PwVDm2/TTDnVxiZeDHg9jFoqsi89Wz6dextPoF0IMx0="},{"path":"./simulation.schema.json","integrity":"sha256-O8VwcKBNECFcQZRIclg1BirkNqGa/ZS3FmiNIUiouQk="},{"path":"./coverage.schema.json","integrity":"sha256-TBXFUubjaXvezJrdGHuix3aT+UX93tYjyQRE8Qz1vR0="},{"path":"./specular.schema.json","integrity":"sha256-hobffN7vqsKKmSkKpN1ngmSg2NVHW7xhg1VcrsnsvAo="},{"path":"./modes.schema.json","integrity":"sha256-AHaMUyKT+Zs/EYRfl/KrLbOLvey6eS3lalIb+xN/5fs="},{"path":"./modes-request.schema.json","integrity":"sha256-L+xiDm2Ds0cwbZ2SRFSkE6K3rZocvzrYoWC4YXRctK0="},{"path":"./mode-pressure.schema.json","integrity":"sha256-cuItgDi2X9uHbF68DP4YuK1J9JaJaw82N6XnqwdcmJA="},{"path":"./frequency-response.schema.json","integrity":"sha256-+aWLHJbST9jTgYkY3mGsz0YZFk67RPP/xd//hCpbFWU="},{"path":"./binaural-correlation.schema.json","integrity":"sha256-VJxckZMN0IhtdEQiWO6Y8vf2Oufo/0sF4yZTU/0y8aI="},{"path":"./journal.schema.json","integrity":"sha256-9/LTT4ZIGIKgUdVP5fH4+sB3ixKlC4aHkH5biWH/LWI="},{"path":"./offline.js","integrity":"sha256-NW3Bh6i+JEjr/s7vmUE5VDrtjZOQw2lsFh+SdShbZng="},{"path":"./index.html","integrity":"sha256-l6BwbCyJGySxSxse4zW6OTWqaVbRdjC0vWtaVEjFr9s="}]};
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

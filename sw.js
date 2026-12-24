// Gerado pelo iphone/montar.py. A versão muda quando qualquer arquivo muda.
const VERSAO = "estudos-tjsp-c16a40708b3e";
const ARQUIVOS = ["app.css", "app.js", "app.webmanifest", "audios.js", "blocos.js", "catalogo.js", "conteudo.js", "historico.js", "icone-180.png", "icone-192.png", "icone-512.png", "index.html", "iphone.css", "iphone.js", "simulados.js", "treino.js", "trilha.js"];
self.addEventListener("install", e => {
  // cache: "reload" evita guardar uma cópia velha que o Safari tenha em cache.
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("estudos-tjsp-") && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const alvo = e.request.mode === "navigate" ? "index.html" : e.request;
  e.respondWith(caches.open(VERSAO).then(c => c.match(alvo, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});

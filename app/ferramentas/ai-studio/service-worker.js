// service-worker.js — gerado pelo Mini SK em 17/12/2026, 17:15:56
// Não precisa mexer: ele guarda sozinho o que o app usa.
const PREFIXO = 'sk-ai-studio-pc-';
const CACHE = PREFIXO + 'mxs01mwv';
// Lista feita automaticamente (para funcionar sem internet logo após instalar)
const GUARDAR = [
  "./",
  "./favicon.ico",
  "./icons/apple-touch-icon.png",
  "./icons/icon-16.png",
  "./icons/icon-32.png",
  "./icons/icon-48.png",
  "./icons/icon-72.png",
  "./icons/icon-96.png",
  "./icons/icon-128.png",
  "./icons/icon-144.png",
  "./icons/icon-152.png",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-384.png",
  "./icons/icon-512.png",
  "./icons/icon.svg",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png",
  "./icons/maskable.svg",
  "./index.html",
  "./js/ais-tudo.js",
  "./js/baixar-seguro.js",
  "./js/celular-firme.js",
  "./js/conversa-celular.js",
  "./js/economico.js",
  "./js/editor-projeto.js",
  "./js/ferramentas-extras.js",
  "./js/github-projeto.js",
  "./js/juridico-motor.js",
  "./js/kits-terminal.js",
  "./js/md-vivo.js",
  "./js/modo-juridico.js",
  "./js/pacotes.js",
  "./js/partes-juntar.js",
  "./js/pc-acoes.js",
  "./js/pc-extras.js",
  "./js/ponte-pai.js",
  "./js/previa-viva.js",
  "./js/receitas-guardar.js",
  "./js/receitas-leitor.js",
  "./js/receitas-prontas.js",
  "./js/receitas.js",
  "./js/repo-ais.js",
  "./js/rodar-projeto.js",
  "./js/saldo-comum.js",
  "./js/sk-repo.js",
  "./js/tela-compacta.js",
  "./js/terminal-chat.js",
  "./js/voz-ais.js",
  "./js/voz-conversa.js",
  "./js/zip-indice.js",
  "./kits/juntar.py",
  "./kits/organizar.py",
  "./kits/servir.py",
  "./kits/verificar.bat",
  "./kits/verificar.sh",
  "./kits/voz-francisco.py",
  "./lib/jszip.min.js",
  "./lib/segredos.js",
  "./manifest.json"
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(GUARDAR.map((u) => c.add(u).catch(() => null)))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIXO) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primeiro a internet (sempre a versão nova); sem internet, a cópia guardada.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
      // Igual ao Workbox da Replit: página que não existe (rota do app) abre o index
      if (res.status === 404 && req.mode === 'navigate') return caches.match('./').then((r) => r || fetch('./'));
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === 'navigate' ? caches.match('./') : undefined)))
  );
});

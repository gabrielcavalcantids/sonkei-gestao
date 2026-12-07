// Service Worker mínimo para habilitar instalação PWA do SONKEI Gestão
const CACHE_NAME = "sonkei-gestao-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Rede direta para garantir dados sempre atualizados
});

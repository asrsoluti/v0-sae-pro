const CACHE_NAME = "sae-pro-v1"
const OFFLINE_URL = "/offline"

// Recursos essenciais para cache
const PRECACHE_ASSETS = ["/", "/offline", "/manifest.json", "/icons/icon-192x192.jpg", "/icons/icon-512x512.jpg"]

// Instalação do Service Worker
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[SW] Pré-cacheando recursos")
      return cache.addAll(PRECACHE_ASSETS)
    }),
  )
  self.skipWaiting()
})

// Ativação e limpeza de caches antigos
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((cacheName) => cacheName !== CACHE_NAME)
          .map((cacheName) => {
            console.log("[SW] Removendo cache antigo:", cacheName)
            return caches.delete(cacheName)
          }),
      )
    }),
  )
  self.clients.claim()
})

// Estratégia de cache: Network First com fallback para cache
self.addEventListener("fetch", (event) => {
  // Ignorar requisições não-GET
  if (event.request.method !== "GET") return

  // Ignorar requisições de API (devem sempre ir para rede)
  if (event.request.url.includes("/api/")) return

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Se a resposta for válida, armazenar em cache
        if (response.status === 200) {
          const responseClone = response.clone()
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone)
          })
        }
        return response
      })
      .catch(async () => {
        // Tentar buscar do cache
        const cachedResponse = await caches.match(event.request)
        if (cachedResponse) {
          return cachedResponse
        }

        // Se for navegação, mostrar página offline
        if (event.request.mode === "navigate") {
          const offlineResponse = await caches.match(OFFLINE_URL)
          if (offlineResponse) {
            return offlineResponse
          }
        }

        // Retornar erro genérico
        return new Response("Offline", {
          status: 503,
          statusText: "Service Unavailable",
        })
      }),
  )
})

// Sincronização em background (para SAEs criadas offline)
self.addEventListener("sync", (event) => {
  if (event.tag === "sync-saes") {
    event.waitUntil(syncPendingSAEs())
  }
})

async function syncPendingSAEs() {
  // Lógica para sincronizar SAEs pendentes quando voltar online
  console.log("[SW] Sincronizando SAEs pendentes...")
}

// Notificações push
self.addEventListener("push", (event) => {
  if (event.data) {
    const data = event.data.json()
    const options = {
      body: data.body,
      icon: "/icons/icon-192x192.jpg",
      badge: "/icons/icon-72x72.jpg",
      vibrate: [100, 50, 100],
      data: {
        url: data.url || "/",
      },
    }
    event.waitUntil(self.registration.showNotification(data.title, options))
  }
})

// Clique na notificação
self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  event.waitUntil(clients.openWindow(event.notification.data.url))
})

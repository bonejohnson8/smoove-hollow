// Hosted builds only. Constrain registration to a single dedicated directory.
if (isSecureContext && 'serviceWorker' in navigator &&
    ['/picture-show/', '/picture-show/index.html'].includes(location.pathname)) {
  addEventListener('load', async () => {
    try {
      const worker = new URL('/picture-show/worker.js', location.origin).href
      // Also works on a route that enforces Trusted Types for script URLs.
      const url = window.trustedTypes ? trustedTypes.createPolicy('sloptv', {
        createScriptURL(value) {
          if (value !== worker) throw TypeError('Unexpected worker path')
          return worker
        }
      }).createScriptURL(worker) : worker
      await navigator.serviceWorker.register(url, {
        scope: '/picture-show/', updateViaCache: 'none'
      })
    } catch (e) {
      // In private or restricted browsing, retain the regular online game.
      console.warn('Offline play is unavailable.', e.message)
    }
  }, {once: true})
}

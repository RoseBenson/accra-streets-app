// Asks the service worker how many of the app's files are saved on this phone, so the Install page can say honestly whether it works offline.
// Returns { supported, cached, total, ready } and never throws. Nothing is fetched from anywhere.
export async function offlineStatus(timeout = 2500) {
  if (!("serviceWorker" in navigator)) return { supported: false, cached: 0, total: 0, ready: false };
  try {
    const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, rej) => setTimeout(() => rej(new Error("slow")), timeout))]);
    const sw = reg.active; if (!sw) return { supported: true, cached: 0, total: 0, ready: false };
    return await new Promise((resolve) => { const ch = new MessageChannel(); const t = setTimeout(() => resolve({ supported: true, cached: 0, total: 0, ready: false }), timeout); ch.port1.onmessage = (e) => { clearTimeout(t); resolve({ supported: true, cached: e.data.cached, total: e.data.total, ready: e.data.total > 0 && e.data.cached === e.data.total }); }; sw.postMessage({ type: "status" }, [ch.port2]); });
  } catch { return { supported: true, cached: 0, total: 0, ready: false }; }
}

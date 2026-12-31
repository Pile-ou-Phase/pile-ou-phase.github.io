/* Garde une copie du site dans le navigateur, pour le lire sans réseau. La version en ligne passe toujours en premier :
   la copie ne sert que si le réseau manque ou met plus de 5 s à répondre. */
const RESERVE = "pile-ou-phase-1";
const cle = u => { const x = new URL(u); return x.origin + x.pathname; };
addEventListener("install", () => skipWaiting());
addEventListener("activate", e => e.waitUntil(clients.claim()));

async function enLigne(demande) {
  const r = await fetch(demande);
  if (r.ok && r.status === 200 && !(r.headers.get("content-length") > 15e6)) {
    const copie = r.clone();
    try { await (await caches.open(RESERVE)).put(cle(demande.url), copie); } catch {}
  }
  return r;
}
addEventListener("fetch", e => {
  const d = e.request;
  if (d.method !== "GET" || new URL(d.url).origin !== location.origin || d.headers.has("range")) return;
  const reseau = enLigne(d);
  e.waitUntil(reseau.catch(() => {}));
  e.respondWith((async () => {
    const copie = await (await caches.open(RESERVE)).match(cle(d.url));
    if (!copie) return reseau;
    return Promise.race([reseau.catch(() => copie), new Promise(ok => setTimeout(ok, 5000, copie))]);
  })());
});
// L'accueil envoie la liste du site : on complète la copie et on retire les pages supprimées
let enCours = false;
addEventListener("message", e => {
  if (enCours || !e.data || !e.data.fichiers) return;
  enCours = true;
  e.waitUntil((async () => {
    const c = await caches.open(RESERVE), racine = registration.scope, voulus = new Map(), marque = racine + "version-gardee";
    const adresse = p => cle(racine + p.split("/").map(encodeURIComponent).join("/"));
    voulus.set(racine, false);
    for (const p of [...e.data.fichiers, "commun/liste.json"]) if (/\.(html?|js|css|json|woff2|svg|png|jpe?g|gif)$/i.test(p)) voulus.set(adresse(p), /^(commun|outils)\//.test(p));
    const avant = await c.match(marque), nouvelle = !avant || await avant.text() !== String(e.data.version);
    const presents = new Set((await c.keys()).map(r => r.url));
    for (const u of presents) if (!voulus.has(u) && u !== marque && !/\.pdf$/i.test(u)) await c.delete(u);
    const aPrendre = [...voulus].filter(([u, moteur]) => !presents.has(u) || (nouvelle && moteur)).map(x => x[0]);
    let manque = 0;
    await Promise.all([1, 2, 3].map(async () => {
      for (let u; (u = aPrendre.shift());) try { const r = await fetch(u, { cache: "no-cache" }); if (r.ok) await c.put(u, r); else manque++; } catch { manque++; }
    }));
    if (!manque) await c.put(marque, new Response(String(e.data.version)));
  })().catch(() => {}).finally(() => { enCours = false; }));
});

/* Briques des outils interactifs : réglages, mesures, graphes, schémas et animation.
   Une page d'outil appelle Banc({...}) puis dessine dans B.scene. Rien à modifier ici pour changer les couleurs (design.css). */
(function () {
  const NS = "http://www.w3.org/2000/svg", borne = (x, a, b) => Math.max(a, Math.min(b, x));
  const nombre = (v, n = 2) => { if (!isFinite(v)) return "–"; const p = 10 ** n; return ((Math.round(v * p) || 0) / p).toLocaleString("fr-FR", { minimumFractionDigits: n, maximumFractionDigits: n }).replace("-", "−"); };
  const html = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.innerHTML = x; return e; };
  const sv = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  function graduations(a, b, n) {
    const brut = (b - a) / n, p = 10 ** Math.floor(Math.log10(brut)), pas = [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= brut * .999), t = [];
    for (let v = Math.ceil(a / pas - 1e-9) * pas; v <= b + pas * 1e-6; v += pas) t.push(Math.abs(v) < pas * 1e-6 ? 0 : v);
    return { t, dec: Math.max(0, -Math.floor(Math.log10(pas) + 1e-9) + (Math.abs(pas / p - 2.5) < .01 ? 1 : 0)) };
  }

  /* Graphe. maj({ x:[min,max], y:[min,max], courbes:[{x,y,c,nom,tirets,fin,aire}], droites:[{y|x,c,nom}], points:[{x,y,c,nom}], barres:[{x,y}] })
     options : titre, h, nx, ny (noms des axes), gx (graduations [[valeur,texte]]), carre, lecture(x) appelée quand on promène le curseur */
  function graphe(o) {
    const f = html("figure", "vue"), h3 = html("h3", "", o.titre), leg = html("div", "legende-gr"), s = sv("svg", { class: "gr", role: "img", "aria-label": o.titre.replace(/<[^>]+>/g, "") });
    f.append(h3, leg, s);
    let D = null, L = 0, H = o.h || 200, xc = o.curseur ?? null, X, Y, inv;
    const G = { el: f, maj(d) { D = d; tracer(); return G; }, curseur(x) { xc = x; if (D) tracer(); }, titre(t) { h3.innerHTML = t; } };
    const interp = (c, x) => { const a = c.x; let i = 0, j = a.length - 1; if (!a.length || x < a[0] || x > a[j]) return NaN; while (j - i > 1) { const m = (i + j) >> 1; a[m] <= x ? i = m : j = m; } return a[j] === a[i] ? c.y[i] : c.y[i] + (c.y[j] - c.y[i]) * (x - a[i]) / (a[j] - a[i]); };
    function tracer() {
      if (!D || !L) return;
            const [x0, x1] = D.x, [y0, y1] = D.y, g = graduations(y0, y1, H < 150 ? 3 : 4), mg = Math.max(...g.t.map(v => nombre(v, g.dec).length)) * 8 + 10, mh = o.ny ? 22 : 8, mb = o.nx ? 38 : 24; let md = 14;
      if (o.carre) { const k = (y1 - y0) / (x1 - x0), l = Math.min(L - mg - md, ((o.hmax || 460) - mh - mb) / k); H = l * k + mh + mb; md = L - mg - l; } // même échelle sur les deux axes
      s.setAttribute("viewBox", `0 0 ${L} ${H}`); s.style.height = H + "px";
      X = x => mg + (x - x0) / (x1 - x0) * (L - mg - md); Y = y => H - mb - (y - y0) / (y1 - y0) * (H - mh - mb); inv = px => x0 + (px - mg) / (L - mg - md) * (x1 - x0);
      let t = "";
      for (const v of g.t) t += `<path class="${v === 0 ? "axe" : "grille"}" d="M${mg} ${Y(v)}H${L - md}"/><text x="${mg - 7}" y="${Y(v) + 5}" text-anchor="end">${D.sansY ? "" : nombre(v, g.dec)}</text>`;
      const gx = graduations(x0, x1, Math.max(3, Math.floor((L - mg) / 80))), marques = (D.gx || o.gx) || gx.t.map(v => [v, nombre(v, gx.dec)]);
      for (const [v, e] of marques) if (v >= x0 - 1e-9 && v <= x1 + 1e-9) t += `<path class="${v === 0 && x0 < 0 ? "axe" : "grille"}" d="M${X(v)} ${mh}V${H - mb}"/><text x="${X(v)}" y="${H - mb + 18}" text-anchor="middle">${e}</text>`;
      const ny = D.ny ?? o.ny, un = D.unite ?? o.unite;
      if (ny) t += `<text x="${mg - 7}" y="12">${ny}</text>`;
      if (o.nx) t += `<text x="${L - md}" y="${H - 3}" text-anchor="end">${o.nx}</text>`;
      const id = "k" + (G.id ||= Math.random().toString(36).slice(2, 8));
      t += `<clipPath id="${id}"><rect x="${mg}" y="${mh - 3}" width="${L - mg - md}" height="${H - mh - mb + 6}"/></clipPath><g clip-path="url(#${id})">`;
      for (const b of D.barres || []) { const l = b.l || Math.min(16, (L - mg - md) / (x1 - x0) * .6), yy = Y(borne(b.y, y0, y1)), h = Y(Math.max(0, y0)) - yy; if (h > .3) t += `<path class="f-${b.c || "tension"}" d="M${X(b.x) - l / 2} ${yy + h}v${-Math.max(0, h - 3)}q0 -3 3 -3h${Math.max(0, l - 6)}q3 0 3 3v${Math.max(0, h - 3)}z"/>`; }
      for (const c of D.courbes || []) {
        let p = "", q = 0, debut = true;
        for (let i = 0; i < c.x.length; i++) { const yy = c.y[i]; if (!isFinite(yy)) { debut = true; continue; } p += (debut ? "M" : "L") + X(c.x[i]).toFixed(1) + " " + Y(borne(yy, y0 - (y1 - y0), y1 + (y1 - y0))).toFixed(1); debut = false; q++; }
        if (c.aire && q) t += `<path class="f-${c.c}" opacity=".14" d="${p}L${X(c.x[c.x.length - 1]).toFixed(1)} ${Y(0)}L${X(c.x[0]).toFixed(1)} ${Y(0)}Z"/>`;
        t += `<path class="c-${c.c}" stroke-width="${c.fin ? 1.4 : 2.6}" ${c.tirets ? `stroke-dasharray="${c.tirets === true || c.tirets === 1 ? "7 6" : c.tirets}"` : ""} ${c.pale ? `opacity="${c.pale}"` : ""} d="${p}"/>`;
      }
      t += "</g>";
      for (const d of D.droites || []) t += d.y != null ? (d.y >= y0 && d.y <= y1 ? `<path class="c-${d.c}" stroke-width="1.8" stroke-dasharray="3 6" d="M${mg} ${Y(d.y)}H${L - md}"/>${d.nom ? `<text class="etq" x="${L - md - 4}" y="${Y(d.y) - 6 < mh + 8 ? Y(d.y) + 17 : Y(d.y) - 6}" text-anchor="end">${d.nom}</text>` : ""}` : "") : (d.x >= x0 && d.x <= x1 ? `<path class="c-${d.c}" stroke-width="1.8" stroke-dasharray="3 6" d="M${X(d.x)} ${mh}V${H - mb}"/>${d.nom ? `<text class="etq" x="${X(d.x) + (X(d.x) > L * .7 ? -6 : 6)}" y="${mh + 13}" text-anchor="${X(d.x) > L * .7 ? "end" : "start"}">${d.nom}</text>` : ""}` : "");
      for (const v of D.vecteurs || []) t += fleche(X(v.x0 || 0), Y(v.y0 || 0), X(v.x), Y(v.y), v.c, v.nom, v.l || 3, v.tirets, v.mi);
      for (const p of D.points || []) if (p.x >= x0 - 1e-9 && p.x <= x1 + 1e-9 && p.y >= y0 && p.y <= y1) t += `<circle class="f-${p.c || "encre"}" cx="${X(p.x)}" cy="${Y(p.y)}" r="6.5" style="stroke:var(--fond);stroke-width:2"/>${p.nom ? `<text class="etq" x="${X(p.x) + (X(p.x) > L * .68 ? -12 : 12)}" y="${Y(p.y) < mh + 24 ? Y(p.y) + 22 : Y(p.y) - 11}" text-anchor="${X(p.x) > L * .68 ? "end" : "start"}">${p.nom}</text>` : ""}`;
      const lire = xc != null && xc >= x0 && xc <= x1 && !o.fixe;
      if (lire) {
        t += `<path class="curseur" d="M${X(xc)} ${mh}V${H - mb}"/>`;
        for (const c of D.courbes || []) if (c.nom && !c.muet) { const y = interp(c, xc); if (y >= y0 && y <= y1) t += `<circle class="f-${c.c}" cx="${X(xc)}" cy="${Y(y)}" r="4.500" style="stroke:var(--fond);stroke-width:1.500"/>`; }
      }
      s.innerHTML = t;
      const noms = (D.courbes || []).filter(c => c.nom);
      leg.innerHTML = noms.map(c => { const y = lire && !c.muet ? interp(c, xc) : NaN; return `<span><svg viewBox="0 0 24 10"><path class="c-${c.c}" stroke-width="3" ${c.tirets ? 'stroke-dasharray="6 5"' : ""} d="M1 5H23"/></svg><bdi>${c.nom}${isFinite(y) ? ` = <b>${nombre(y, D.dec ?? o.dec ?? 1)}</b>${un ? " " + un : ""}` : ""}</bdi></span>`; }).join("");
      leg.hidden = !noms.length;
    }
    if (!o.fixe) {
      const bouge = e => { if (!D || (e.pointerType === "touch" && e.type === "pointerleave")) return; const r = s.getBoundingClientRect(), x = borne(inv(e.clientX - r.left), D.x[0], D.x[1]); xc = x; tracer(); o.lecture && o.lecture(x); };
      s.addEventListener("pointermove", bouge); s.addEventListener("pointerdown", bouge);
    }
    new ResizeObserver(() => { const l = Math.round(f.clientWidth); if (l && l !== L) { L = l; tracer(); } }).observe(f);
    return G;
  }
  // mi : nom écrit au milieu de la flèche, d'un côté (1) ou de l'autre (−1)
  function fleche(x0, y0, x1, y1, c, nom, l = 3, tirets, mi) {
    const d = Math.hypot(x1 - x0, y1 - y0); if (d < 2) return "";
    const u = (x1 - x0) / d, v = (y1 - y0) / d, t = Math.min(12, d * .5), bx = x1 - u * t, by = y1 - v * t, w = t * .42, loin = 15;
    return `<path class="c-${c}" stroke-width="${l}" ${tirets ? 'stroke-dasharray="6 5"' : ""} d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}"/><path class="f-${c}" stroke="none" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(bx - v * w).toFixed(1)} ${(by + u * w).toFixed(1)}L${(bx + v * w).toFixed(1)} ${(by - u * w).toFixed(1)}Z"/>${nom && mi ? `<text class="etq" text-anchor="middle" x="${((x0 + x1) / 2 - v * 17 * mi).toFixed(1)}" y="${((y0 + y1) / 2 + u * 17 * mi + 5).toFixed(1)}">${nom}</text>` : nom ? `<text class="etq" text-anchor="${u > .3 ? "start" : u < -.3 ? "end" : "middle"}" x="${(x1 + u * loin * .6).toFixed(1)}" y="${(y1 + v * loin + 5).toFixed(1)}">${nom}</text>` : ""}`;
  }

  /* Symboles : 60 de long, centrés en (x, y), tournés de r degrés. Le nom reste droit. */
  const FORMES = {
    fil: "M-30 0H30", R: "M-30 0H-20V-8H20V8H-20V0M20 0H30", L: "M-30 0H-20a5 6 0 0 1 10 0a5 6 0 0 1 10 0a5 6 0 0 1 10 0a5 6 0 0 1 10 0H30", C: "M-30 0H-4M4 0H30M-4 -13V13M4 -13V13",
    D: "M-30 0H-10M-10 -11V11L10 0ZM10 -11V11M10 0H30", Th: "M-30 0H-10M-10 -11V11L10 0ZM10 -11V11M10 0H30M10 0L18 14H25",
    T: "M-30 0H-15L-6 11M6 11L15 0H30M-14 11H14M-14 17H14M0 17V25M15 0L5 3.500M15 0L13 9.500", E: "M-30 0H-4M4 0H30M-4 -16V16M4 -8V8", V: "M-30 0H-18A18 18 0 1 1 18 0A18 18 0 1 1 -18 0M18 0H30"
  };
  const symbole = (t, x, y, r = 0, nom = "", o = {}) => `<g ${o.id ? `id="${o.id}"` : ""}><path d="${FORMES[t]}" transform="translate(${x} ${y}) rotate(${r})${o.miroir ? " scale(1 -1)" : ""}"/>${nom ? `<text class="${o.c || ""}" x="${x + (o.dx ?? 0)}" y="${y + (o.dy ?? -18)}" text-anchor="${o.a || "middle"}">${nom}</text>` : ""}</g>`;
  const indice = (a, b) => `${a}<tspan font-size=".7em" dy="4">${b}</tspan>`;

  /* Banc : conf = { reglages:[…], maj(p), anime(p, dt) }. Réglages gardés dans l'adresse (#alpha=0.6), pour y arriver tout réglé depuis un cours. */
  function Banc(conf, ici) {
    // ici : outil glissé dans un cours { hote, fixe, depart }. Les réglages ne vont alors pas dans l'adresse du cours.
    const fixe = ici && ici.fixe || {}, impose = { ...(ici && ici.depart), ...fixe };
    for (const r of conf.reglages) if (r.id in impose) r.val = impose[r.id];
    const hote = ici ? ici.hote : document.getElementById("banc"), cote = html("form", "banc-reglages"), scene = html("div", "banc-scene"), p = {}, ctl = {};
    hote.className = "banc"; cote.setAttribute("aria-label", "Réglages"); cote.addEventListener("submit", e => e.preventDefault());
    hote.append(cote, scene);
    const adr = new URLSearchParams(ici ? "" : location.hash.slice(1));
    let attente = 0, pret = false;
    const demander = () => { if (!attente && pret) attente = requestAnimationFrame(() => { attente = 0; conf.maj(p); }); };
    let garde = 0;
    const retenir = () => { if (ici) return; clearTimeout(garde); garde = setTimeout(() => { const a = new URLSearchParams(); for (const k in ctl) if (p[k] !== ctl[k].r.val) a.set(k, p[k]); try { history.replaceState(null, "", "#" + a); } catch {} }, 400); };
    for (const r of conf.reglages) {
      let regler, bloc;
      if (r.choix) {
        bloc = html("fieldset", "choix", `<legend>${r.nom}</legend>`); const d = html("div"); bloc.append(d);
        const b = r.choix.map(([v, nom]) => { const x = html("button", "", nom); x.type = "button"; x.onclick = () => { regler(v); r.change && r.change(v, p); retenir(); demander(); }; d.append(x); return [v, x]; });
        regler = v => { p[r.id] = v; b.forEach(([w, x]) => x.setAttribute("aria-pressed", w === v)); };
        const v = adr.get(r.id); regler(r.choix.some(c => c[0] === v) ? v : r.val);
      } else {
        bloc = html("label", "reg", `<span>${r.nom}</span><output></output>`); const i = html("input"); Object.assign(i, { type: "range", min: r.min, max: r.max, step: r.pas }); bloc.append(i);
        const out = bloc.querySelector("output"), ecrire = () => { out.innerHTML = r.texte ? r.texte(p[r.id]) : nombre(p[r.id], r.dec ?? 0) + (r.unite ? " " + r.unite : ""); };
        regler = v => { i.value = v; p[r.id] = +i.value; ecrire(); };
        i.addEventListener("input", () => { p[r.id] = +i.value; ecrire(); retenir(); demander(); });
        const v = parseFloat(adr.get(r.id)); regler(isFinite(v) ? v : r.val);
      }
      ctl[r.id] = { r, regler, bloc }; cote.append(bloc); bloc.hidden = r.id in fixe;
    }
    const actions = html("div", "banc-actions"); cote.append(actions);
    const bouton = (nom, f) => { const b = html("button", "", nom); b.type = "button"; b.onclick = () => f(b); actions.append(b); return b; };
    const B = {
      p, scene, demander, bouton,
      regler(id, v) { ctl[id].regler(v); demander(); },
      montrer(id, oui) { ctl[id].bloc.hidden = !oui || id in fixe; },
      ajouter(...e) { for (const x of e) scene.append(x.el || x); return e[0]; },
      cote2(...e) { const d = html("div", "vues2"); d.append(...e.map(x => x.el || x)); scene.append(d); },
      schema(vb, nom, contenu = "") { const f = html("figure", "vue"), s = sv("svg", { class: "sch", viewBox: vb, role: "img", "aria-label": nom }); s.innerHTML = contenu; f.append(s); return { el: f, svg: s, dessin(x) { s.innerHTML = x; }, $: i => s.querySelector("#" + i), allume(ids) { s.querySelectorAll("[id^=k_]").forEach(g => { const a = ids.includes(g.id.slice(2)); g.classList.toggle("actif", a); g.classList.toggle("repos", !a); }); } }; },
      mesures(liste) { const d = html("dl", "mesures"), m = {}; for (const [id, nom] of liste) { const x = html("div", "", `<dt>${nom}</dt><dd>–</dd>`); m[id] = x; d.append(x); } return { el: d, maj(v) { for (const k in v) { const t = v[k], dd = m[k].lastChild; m[k].hidden = t == null; if (t != null && dd.innerHTML !== t) dd.innerHTML = t; } }, nom(k, t) { m[k].firstChild.innerHTML = t; } }; },
      dit() { const e = html("p", "dit"); let av = ""; return { el: e, maj(t, alerte) { const k = t + alerte; if (k === av) return; av = k; e.innerHTML = t; e.classList.toggle("alerte", !!alerte); } }; },
      demarrer() {
        pret = true; conf.maj(p);
        if (!conf.anime) return;
        const calme = matchMedia("(prefers-reduced-motion:reduce)").matches; let marche = !calme, visible = true, avant = 0, n = 0;
        const pas = ms => { const dt = Math.min(.05, Math.max(0, (ms - avant) / 1000)); avant = ms; if (!marche || !visible) { n = 0; return; } conf.anime(p, dt); n = requestAnimationFrame(pas); };
        const go = () => { if (!n && marche && visible) { avant = performance.now(); n = requestAnimationFrame(pas); } };
        const b = bouton("", () => { marche = !marche; nom(); go(); }), nom = () => { b.textContent = marche ? "Pause" : "Lancer"; };
        nom(); new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; go(); }).observe(scene);
      }
    };
    bouton("Réglages de départ", () => { for (const k in ctl) { ctl[k].regler(ctl[k].r.val); ctl[k].r.change && ctl[k].r.change(ctl[k].r.val, p); } conf.depart && conf.depart(p); retenir(); demander(); });
    if (!ici) addEventListener("hashchange", () => { const a = new URLSearchParams(location.hash.slice(1)); for (const k in ctl) if (a.has(k)) { const r = ctl[k].r, v = a.get(k); ctl[k].regler(r.choix ? (r.choix.some(c => c[0] === v) ? v : r.val) : isFinite(+v) ? +v : r.val); } demander(); });
    return B;
  }
  // Harmoniques d'un signal échantillonné sur une période : amplitudes des rangs 0 à n
  function harmoniques(y, n) { const N = y.length, a = []; for (let k = 0; k <= n; k++) { let c = 0, s = 0; for (let i = 0; i < N; i++) { const t = 2 * Math.PI * k * (i + .5) / N; c += y[i] * Math.cos(t); s += y[i] * Math.sin(t); } a.push(k ? 2 * Math.hypot(c, s) / N : c / N); } return a; }
  const moyenne = y => y.reduce((a, b) => a + b, 0) / y.length, efficace = y => Math.sqrt(y.reduce((a, b) => a + b * b, 0) / y.length);
  window.Outil = { Banc, dans: ici => ({ ...window.Outil, Banc: conf => Banc(conf, ici) }), graphe, symbole, indice, fleche, nombre, borne, harmoniques, moyenne, efficace };
})();

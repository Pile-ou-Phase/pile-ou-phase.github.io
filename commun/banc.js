/* Banc d'essai de l'accueil : une pièce « pile » (continu) ou « phase » (alternatif) alimente un moteur à travers un convertisseur.
   Pile : hacheur et moteur à courant continu. Phase : variateur U/f et moteur triphasé. */
let bancActif = null;
window.banc = function () {
  if (bancActif) return bancActif;
  const d = document.createElement("div");
  d.className = "essai";
  d.innerHTML = `<svg viewBox="0 0 640 356" role="group" aria-label="Banc d'essai animé : source, convertisseur et moteur">
    <g id="fils"></g>
    <g class="piece" role="button" tabindex="0"><g id="face"><circle cx="0" cy="0" r="56"/><path id="motif"/></g></g>
    <text x="70" y="156" text-anchor="middle" id="nomSource"></text>
    <rect x="236" y="26" width="150" height="100" rx="8"/><path id="dansBoite"/><text x="311" y="156" text-anchor="middle" id="nomBoite"></text>
    <circle cx="560" cy="76" r="56"/><g id="rotor"></g><text x="560" y="156" text-anchor="middle" id="nomMoteur"></text>
    <path class="fin" d="M0 278H640"/>
    <text x="0" y="190" id="nomTrace"></text>
    <path id="mli" stroke-width="1.6"/><g id="ondes" class="blanc" stroke-width="4"></g></svg>
    <div class="essai-bas"><label><span>Vitesse</span><input type="range" min="0" max="100" value="60"></label><button type="button" class="tourne">Retourner la pièce</button><button type="button" class="pause">Pause</button></div>
    <p class="essai-dit" aria-live="off"></p>`;
  const $ = id => d.querySelector("#" + id), curseur = d.querySelector("input"), piece = d.querySelector(".piece"), pause = d.querySelector(".pause");
  const calme = matchMedia("(prefers-reduced-motion:reduce)").matches, virgule = (x, n) => x.toFixed(n).replace(".", ",");
  let phase = true, t = 0, angle = 0, flip = 1, marche = !calme, visible = true, avant = 0;
  function dessiner() {
    $("motif").setAttribute("d", phase ? "M-34 0C-24 -40 -10 -40 0 0S24 40 34 0" : "M-34 0H-8M-8 -28V28M8 -15V15M8 0H34");
    $("motif").setAttribute("stroke-width", 5);
    $("fils").innerHTML = `<path d="M118 48H236M118 104H236"/><path d="${phase ? "M386 46H514M386 76H504M386 106H514" : "M386 52H510M386 100H510"}"/>`;
    $("dansBoite").setAttribute("d", phase ? "M250 50C256 36 264 36 270 50S284 64 290 50M236 126L386 26M330 104V88H338V104H342V88H356V104H360V88H372V104" : "M250 90V60H272V90H286V60H308V90H322V60H344V90H358V60H372V90");
    $("nomSource").textContent = phase ? "Phase" : "Pile"; $("nomBoite").textContent = phase ? "variateur" : "hacheur"; $("nomMoteur").textContent = phase ? "moteur triphasé" : "moteur continu";
    $("rotor").innerHTML = `<circle cx="560" cy="76" r="34"/><path d="M560 76V44" stroke-width="5"/><circle class="rempli" cx="560" cy="76" r="5"/>`;
    $("nomTrace").textContent = phase ? "tension découpée et courants des trois phases" : "tension découpée et courant du moteur";
    piece.setAttribute("aria-label", phase ? "Pièce côté phase, courant alternatif. Retourner côté pile." : "Pièce côté pile, courant continu. Retourner côté phase.");
    $("ondes").innerHTML = phase ? '<path/><path stroke-width="2" opacity=".75"/><path stroke-width="2" opacity=".75"/>' : "<path/>";
  }
  function image() {
    const v = +curseur.value / 100, W = 640, y0 = 278, A = 52;
    $("face").setAttribute("transform", `translate(70 76) scale(${flip} 1)`);
    $("rotor").setAttribute("transform", `rotate(${angle} 560 76)`);
    let dm = "", haut = null;
    const n = phase ? 40 : 14, w = 2 * Math.PI * (phase ? .5 + 2.4 * v : 0) / W, larg = W / n, dec = (t * 60) % larg, premier = Math.floor(t * 60 / larg);
    // MLI : une impulsion par période, largeur donnée par la référence
    for (let k = 0; k <= n; k++) {
      const x = k * larg - dec, ph = w * ((premier + k + .5) * larg - t * 60) + w * t * 60;
      const a = phase ? .5 + .47 * v * Math.sin(ph) : v, x1 = x + larg * (1 - a) / 2, x2 = x + larg * (1 + a) / 2, bas = phase ? y0 + A + 20 : y0, h = y0 - A - 20, c = z => Math.max(0, Math.min(W, z)).toFixed(1);
      if (x2 - x1 > .3 && x2 > 0 && x1 < W) dm += `${haut === null ? "M0 " + bas : ""}H${c(x1)}V${h}H${c(x2)}V${bas}`, haut = 1;
    }
    $("mli").setAttribute("d", dm ? dm + "H" + W : `M0 ${phase ? y0 + A + 20 : y0}H${W}`);
    [...$("ondes").children].forEach((p, j) => {
      let s = "";
      for (let x = 0; x <= W; x += 4) {
        const ond = 3 * Math.asin(Math.sin(2 * Math.PI * (x + dec) / larg)) / 1.57;
        const y = phase ? A * (.25 + .75 * v) * (v ? 1 : 0) * Math.sin(w * (x + t * 60) - .5 - j * 2.0944) : (A + 10) * v + ond * 2 * Math.sqrt(v * (1 - v)) * 2;
        s += (s ? "L" : "M") + x + " " + (y0 - y).toFixed(1);
      }
      p.setAttribute("d", s);
    });
    const f = 50 * v;
    d.querySelector(".essai-dit").textContent = phase
      ? `Loi U/f : à ${Math.round(f)} Hz, l’onduleur sort ${Math.round(8 * f)} V. Le rapport reste à 8 V/Hz, donc le flux ne change pas.`
      : `Rapport cyclique α = ${virgule(v, 2)} : le moteur reçoit en moyenne ${virgule(v, 2)} E, et sa vitesse suit.`;
  }
  function tick(ms) {
    const dt = Math.min(.05, (ms - avant) / 1000 || 0); avant = ms;
    if (!d.isConnected || !visible || !marche) { boucle = 0; return; }
    t += dt; angle = (angle + dt * 420 * +curseur.value / 100) % 360;
    image(); boucle = requestAnimationFrame(tick);
  }
  let boucle = 0;
  const lancer = () => { if (!boucle && marche && visible) { avant = performance.now(); boucle = requestAnimationFrame(tick); } };
  function retourner() {
    if (calme) { phase = !phase; dessiner(); return image(); }
    const debut = performance.now(); let change = false;
    (function pas(ms) {
      const k = Math.max(0, Math.min(1, (ms - debut) / 520)); flip = Math.abs(Math.cos(3 * Math.PI * k)) || .01;
      if (k > .5 && !change) { change = true; phase = !phase; dessiner(); }
      image(); if (k < 1) requestAnimationFrame(pas);
    })(debut);
  }
  const boutonPause = () => { pause.textContent = marche ? "Pause" : "Lancer"; };
  piece.addEventListener("click", retourner);
  piece.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); retourner(); } });
  d.querySelector(".tourne").addEventListener("click", retourner);
  pause.addEventListener("click", () => { marche = !marche; boutonPause(); lancer(); });
  curseur.addEventListener("input", image);
  new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; lancer(); }).observe(d);
  boutonPause(); dessiner(); image();
  return bancActif = d;
};

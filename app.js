// Teiknar vefinn úr frettir.js, sem ritillinn í ReelNotes skrifar. Breyttu efninu þar, ekki hér.
(() => {
  const G = window.GOGN || { vefur: { nafn: "Skeytið" }, flokkar: [], auglysingar: [], frettir: [] };
  const B = document.body, ROT = B.dataset.rot || "";
  // fréttasíðurnar koma úr ritlinum án vefsíðutákns
  if (!document.querySelector('link[rel="icon"]')) for (const [rel, skra] of [["icon", "favicon.ico"], ["apple-touch-icon", "apple-touch-icon.png"]]) document.head.append(Object.assign(document.createElement("link"), { rel, href: ROT + skra }));
  const q = new URLSearchParams(location.search);
  const STAERDIR = { bordi: [1018, 360], turn: [310, 400], kassi: [300, 250] };
  const e = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slod = s => /^(https?:\/\/|mailto:)/i.test(s) ? s : /^[a-z][a-z0-9+.-]*:|^\/\//i.test(s) ? "#" : ROT + s;
  const nuna = Date.now();
  const frettir = G.frettir.filter(f => new Date(f.dags) <= nuna).sort((a, b) => b.dags.localeCompare(a.dags));
  const flokkur = id => G.flokkar.find(f => f.id === id) || { id: "", nafn: "Fréttir", litur: "#12463f" };

  // Dagsetningar eru ritaðar hér svo þær séu íslenskar í öllum vöfrum.
  const MAN = "janúar febrúar mars apríl maí júní júlí ágúst september október nóvember desember".split(" ");
  const DAG = "sunnudagur mánudagur þriðjudagur miðvikudagur fimmtudagur föstudagur laugardagur".split(" ");
  const kl = d => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const samiDagur = d => d.toDateString() === new Date().toDateString();
  const stutt = s => { const d = new Date(s); return samiDagur(d) ? kl(d) : `${d.getDate()}.${d.getMonth() + 1}.`; };
  const langt = s => { const d = new Date(s); return `${d.getDate()}. ${MAN[d.getMonth()]} ${d.getFullYear()} kl. ${kl(d)}`; };

  // Frétt án myndar fær teiknað landslag í lit flokksins.
  function landslag(f) {
    let s = [...f.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
    const litur = flokkur(f.flokkur).litur;
    let lag = "";
    for (let i = 0; i < 4; i++) {
      const y = 180 + i * 62; let p = `M0 450V${y + r() * 60}`;
      for (let x = 100; x <= 800; x += 100) p += `L${x} ${(y + (r() - .5) * (120 - i * 20)).toFixed()}`;
      lag += `<path d="${p}V450Z" fill="${e(litur)}" opacity="${.28 + i * .2}"/>`;
    }
    return `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#eef2ea" d="M0 0h800v450H0z"/><circle cx="${(120 + r() * 560).toFixed()}" cy="${(80 + r() * 70).toFixed()}" r="${(28 + r() * 34).toFixed()}" fill="#e8a33d"/>${lag}</svg>`;
  }
  const mynd = f => `<span class="mynd">${f.mynd ? `<img src="${e(slod(f.mynd))}" alt="${e(f.myndatexti)}" loading="lazy">` : landslag(f)}</span>`;
  // Myndir fréttar; eldri fréttir eru aðeins með eina.
  const myndir = f => f.myndir && f.myndir.length ? f.myndir : f.mynd ? [{ skra: f.mynd, texti: f.myndatexti }] : [];
  const til = f => `${ROT}frett/${e(f.id)}.html`;
  const merki = f => `<span class="fl">${e(flokkur(f.flokkur).nafn)}<time datetime="${e(f.dags)}">${stutt(f.dags)}</time></span>`;
  const spjald = (f, o = {}) => f ? `<article class="frett ${o.k || ""}" style="--litur:${e(flokkur(f.flokkur).litur)}"><a href="${til(f)}">${mynd(f)}<div class="texti" style="display:grid;gap:7px">${merki(f)}<${o.h || "h3"}>${e(f.titill)}</${o.h || "h3"}>${o.p ? `<p>${e(f.inngangur)}</p>` : ""}</div></a></article>` : "";

  // Auglýsingar: virkar auglýsingar í sömu stærð skiptast á milli plássa.
  const teljari = {}, kyrrt = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function augl(teg) {
    const [b, h] = STAERDIR[teg], virkar = G.auglysingar.filter(a => a.plass === teg && a.virk);
    const n = teljari[teg] = teljari[teg] === undefined ? Math.floor(Math.random() * 1000) : teljari[teg] + 1;
    const a = virkar[n % (virkar.length || 1)];
    // HTML-auglýsing keyrir í lokuðum ramma og nær hvorki í síðuna né gögn lesandans. Með skráðri slóð er öll auglýsingin smellanleg, annars sér hún um smelli sjálf.
    const inn = a && /\.html?$/i.test(a.mynd) ? `<iframe src="${e(slod(a.mynd))}" width="${b}" height="${h}" title="${e(a.nafn || "Auglýsing")}" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" scrolling="no" loading="lazy"${a.slod ? ' tabindex="-1"' : ""}></iframe>` : a && /\.mp4$/i.test(a.mynd) ? `<video src="${e(slod(a.mynd))}" poster="${e(slod(a.mynd.replace(/mp4$/i, "jpg")))}" muted loop playsinline ${kyrrt ? "controls preload=\"none\"" : "autoplay"} aria-label="${e(a.nafn || "Auglýsing")}"></video>` : a && a.mynd ? `<img src="${e(slod(a.mynd))}" alt="${e(a.nafn || "Auglýsing")}">` : `<span class="autt"><b>${b} × ${h}</b>Laust auglýsingapláss</span>`;
    const st = `class="plass" style="--b:${b}px;--b-n:${b};--h-n:${h}"`;
    return `<aside class="augl" aria-label="Auglýsing"><small>Auglýsing</small>${a && a.slod ? `<a ${st} href="${e(slod(a.slod))}"${/^mailto:/i.test(a.slod) ? "" : ' target="_blank"'} rel="sponsored noopener">${inn}</a>` : `<span ${st}>${inn}</span>`}</aside>`;
  }

  const nyjast = () => `<section class="nyjast"><h2>Nýjast</h2><ol>${frettir.slice(0, 9).map(f => `<li><a href="${til(f)}"><time datetime="${e(f.dags)}">${stutt(f.dags)}</time><span>${e(f.titill)}</span></a></li>`).join("")}</ol></section>`;
  // ein 310x400 og ein 300x250 á hverri síðu, undir Nýjast. 1018x360 er tvisvar á forsíðu en einu sinni á undirsíðum
  const hlid = () => `<div class="hlid">${nyjast()}${augl("turn")}<div class="fylgir">${augl("kassi")}</div></div>`;

  function forsida() {
    const adal = frettir.find(f => f.forsida === "adal") || frettir[0];
    if (!adal) return `<p class="tomt">Engar fréttir hafa verið birtar enn. Skrifaðu þá fyrstu í ReelNotes.</p>`;
    const rest = frettir.filter(f => f !== adal);
    const valdar = [...rest.filter(f => f.forsida === "valin"), ...rest.filter(f => f.forsida !== "valin")].slice(0, 2);
    const naestu = rest.filter(f => !valdar.includes(f)).slice(0, 6);
    const synd = new Set([adal, ...valdar, ...naestu]);
    const deildir = G.flokkar.map(fl => {
      const allar = frettir.filter(f => f.flokkur === fl.id);
      const v = [...allar.filter(f => !synd.has(f)), ...allar.filter(f => synd.has(f))].slice(0, 4);
      return v.length < 2 ? "" : `<section class="deild" style="--litur:${e(fl.litur)}"><header><h2>${e(fl.nafn)}</h2><a href="${ROT}index.html?f=${e(fl.id)}">Allar fréttir í flokknum</a></header><div class="innan">${spjald(v[0], { p: 1 })}<div class="linur">${v.slice(1).map(f => spjald(f)).join("")}</div></div></section>`;
    }).filter(Boolean);
    deildir.splice(1, 0, augl("bordi"));
    efst = augl("bordi"); // borðinn er ofan við báða dálka svo Nýjast byrji í sömu línu og aðalfréttin
    return spjald(adal, { k: "opna", h: "h2", p: 1 }) + `<div class="tvaer">${valdar.map(f => spjald(f, { p: 1 })).join("")}</div>` +
      `<div class="thrjar">${naestu.map(f => spjald(f)).join("")}</div>` + deildir.join("");
  }

  // fyrirsögn undirsíðu er ofan við báða dálka svo Nýjast byrji í sömu línu og efsta fréttin
  const titillSidu = (titill, litur, undir = "") => `<header class="titill-sidu" style="--litur:${e(litur)}"><h1>${e(titill)}</h1>${undir && `<h2>${undir}</h2>`}</header>`;
  function listi(titill, v, litur) {
    efst = titillSidu(titill, litur);
    return (v.length ? spjald(v[0], { k: "opna", h: "h2", p: 1 }) + augl("bordi") + `<div class="thrjar">${v.slice(1).map(f => spjald(f, { p: 1 })).join("")}</div>` : `<p class="tomt">Ekkert fannst hér. Prófaðu annað leitarorð eða annan flokk.</p>`);
  }

  // Létt snið í meginmáli: ## millifyrirsögn, > tilvitnun, **feitletrað**, [texti](slóð), ![texti](mynd)
  function meginmal(t) {
    const lina = s => e(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, b) => `<a href="${slod(b)}">${a}</a>`).replace(/\n/g, "<br>");
    const v = String(t || "").replace(/\r/g, "").split(/\n\s*\n/).map(s => s.trim()).filter(Boolean).map(s => {
      const m = s.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (m) return `<figure><img src="${e(slod(m[2]))}" alt="${e(m[1])}"><figcaption>${e(m[1])}</figcaption></figure>`;
      if (s.startsWith("## ")) return `<h2>${lina(s.slice(3))}</h2>`;
      if (s.startsWith("> ")) return `<blockquote>${lina(s.slice(2).replace(/\n> ?/g, "\n"))}</blockquote>`;
      return `<p>${lina(s)}</p>`;
    });
    return v.join("");
  }

  function grein(f) {
    // myndir sem eru hvorki efst né inni í textanum koma saman neðst
    const adrar = myndir(f).filter(m => m.skra !== f.mynd && !String(f.meginmal).includes(`](${m.skra})`));
    const tengt = frettir.filter(x => x.id !== f.id && x.flokkur === f.flokkur).slice(0, 3), fl = flokkur(f.flokkur);
    return `<article class="grein" style="--litur:${e(fl.litur)}"><header class="haus-greinar"><a class="fl" href="${ROT}index.html?f=${e(fl.id)}">${e(fl.nafn)}</a><h1>${e(f.titill)}</h1><p class="inng">${e(f.inngangur)}</p><p class="hofundur">${f.hofundur ? `<b>${e(f.hofundur)}</b> ` : ""}${langt(f.dags)}</p></header>` +
      `<figure>${mynd(f)}${f.myndatexti ? `<figcaption>${e(f.myndatexti)}</figcaption>` : ""}</figure><div class="meginmal">${meginmal(f.meginmal)}</div>${adrar.length ? `<div class="myndasafn">${adrar.map(m => `<figure><img src="${e(slod(m.skra))}" alt="${e(m.texti)}" loading="lazy">${m.texti ? `<figcaption>${e(m.texti)}</figcaption>` : ""}</figure>`).join("")}</div>` : ""}</article>${augl("bordi")}` +
      (tengt.length ? `<section class="deild" style="--litur:${e(fl.litur)}"><header><h2>Meira úr flokknum ${e(fl.nafn)}</h2></header><div class="thrjar">${tengt.map(x => spjald(x)).join("")}</div></section>` : "");
  }

  const drog = window.FORSKODUN, id = B.dataset.id, valinn = q.get("f"), leit = (q.get("leit") || "").trim();
  const frett = drog || (id && frettir.find(f => f.id === id));
  let titill = G.vefur.nafn, efst = "", efni;
  if (id || drog) {
    if (frett) { titill = `${frett.titill} – ${titill}`; efni = grein(frett); }
    else efni = `<p class="tomt">Þessi frétt er ekki birt. <a href="${ROT}index.html"><u>Fara á forsíðu</u></a></p>`;
  } else if (leit) {
    const o = leit.toLocaleLowerCase("is").split(/\s+/);
    efni = listi(`Leit: ${leit}`, frettir.filter(f => { const t = `${f.titill} ${f.inngangur} ${f.meginmal} ${f.hofundur}`.toLocaleLowerCase("is"); return o.every(w => t.includes(w)); }), "#12463f");
  } else if (valinn) {
    const fl = flokkur(valinn); titill = `${fl.nafn} – ${titill}`;
    const v = frettir.filter(f => f.flokkur === valinn);
    // flokkurinn Veður sýnir veðurspá efst; vedur.js fyllir hana út
    if (valinn === "vedur") efst = titillSidu(fl.nafn, fl.litur, "Veðrið á landinu");
    efni = valinn !== "vedur" ? listi(fl.nafn, v, fl.litur) : `<section id="vedur" style="--litur:${e(fl.litur)}"><div id="vedurkort"></div><div id="vidvaranir"></div></section>${augl("bordi")}` +
      (v.length ? `<section class="deild" style="--litur:${e(fl.litur)}"><header><h2>Veðurfréttir</h2></header><div class="thrjar">${v.map(f => spjald(f, { p: 1 })).join("")}</div></section>` : "");
  } else efni = forsida();
  document.title = titill;

  const d = new Date(), nu = valinn || (frett && frett.flokkur);
  const tenglar = G.flokkar.map(f => `<a href="${ROT}index.html?f=${e(f.id)}"${nu === f.id ? ' aria-current="true"' : ""}>${e(f.nafn)}</a>`).join("");
  document.getElementById("vefur").innerHTML = `<a class="sleppa" href="#efni">Beint í efnið</a>${drog ? '<div class="drog">Forskoðun. Þessi síða er ekki á vefnum.</div>' : ""}
  <header class="haus"><div class="rammi haus-efst"><a class="nafn" href="${ROT}index.html">${e(G.vefur.nafn)}</a><p class="dagur">${DAG[d.getDay()]} ${d.getDate()}. ${MAN[d.getMonth()]} ${d.getFullYear()}<br><span>${e(G.vefur.slagord)}</span></p></div></header>
  <div class="val"><div class="rammi"><nav aria-label="Flokkar">${tenglar}</nav><form class="leit" action="${ROT}index.html"><input type="search" name="leit" value="${e(leit)}" placeholder="Leita í fréttum" aria-label="Leita í fréttum"></form></div></div>
  <div class="rammi grind">${efst}<main class="adal" id="efni">${efni}</main>${hlid()}</div>
  <footer><div class="rammi"><span class="nafn">${e(G.vefur.nafn)}</span><nav aria-label="Flokkar í síðufæti">${tenglar}</nav></div></footer>`;

  // HTML-auglýsingar eru í fastri stærð og minnka með plássinu á litlum skjám
  const maela = new ResizeObserver(v => { for (const x of v) x.target.style.setProperty("--k", x.contentRect.width / x.target.firstElementChild.width); });
  document.querySelectorAll(".plass>iframe").forEach(f => maela.observe(f.parentElement));

  // greinin sem .github/workflows/vedur.yml heldur við
  // útgáfa veðurskránna: 8 (hækkaðu töluna þegar aðeins vedur*.js, vidvaranir.js eða kortinu er breytt, svo lesendur fái breytinguna strax)
  window.VEDURGOGN = "https://raw.githubusercontent.com/Jonasunn/skeytid/vedurgogn/";
  for (const n of [...(document.getElementById("vedur") ? ["vedur", "vedurkort"] : []), ...(drog ? [] : ["vidvaranir"])]) {
    const s = document.createElement("script");
    s.async = false;
    s.src = `${ROT}${n}.js?v=${G.utgafa || ""}`;
    document.body.append(s);
  }

  // Vafrar geyma síður í nokkrar mínútur. Ef nýrri útgáfa er komin er hún sótt og síðan endurhlaðin, einu sinni.
  // Rétt eftir sendingu geta þjónar GitHub enn svarað með gömlum skrám; þá er reynt aftur síðar en án þess að trufla lesturinn.
  async function uppfaera(tilraun) {
    const ny = await fetch(`${ROT}utgafa.txt?t=${Date.now()}`, { cache: "no-store" }).then(r => r.ok ? r.text() : "").then(t => t.trim()).catch(() => "");
    if (ny && ny !== G.utgafa && sessionStorage.getItem("skeytid-utgafa") !== ny) {
      const [gogn] = await Promise.all(["frettir.js", "app.js", "style.css", location.href.split("#")[0]].map((u, i) => fetch(i < 3 ? ROT + u : u, { cache: "reload" }).then(r => r.text()).catch(() => "")));
      if (gogn.includes(ny)) {
        if (tilraun) return;
        sessionStorage.setItem("skeytid-utgafa", ny);
        return location.reload();
      }
    }
    if (tilraun < 3) setTimeout(uppfaera, 45000, tilraun + 1);
  }
  if (G.utgafa && !drog && location.protocol.startsWith("http")) uppfaera(0);
})();

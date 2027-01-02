// Teiknar vefinn úr frettir.js, sem ritillinn í ReelNotes skrifar. Breyttu efninu þar, ekki hér.
(() => {
  const G = window.GOGN || { vefur: { nafn: "Skeytið" }, flokkar: [], auglysingar: [], frettir: [] };
  const B = document.body, ROT = B.dataset.rot || "";
  // fréttasíðurnar koma úr ritlinum án vefsíðutákns
  if (!document.querySelector('link[rel="icon"]')) for (const [rel, skra] of [["icon", "favicon.ico"], ["apple-touch-icon", "apple-touch-icon.png"]]) document.head.append(Object.assign(document.createElement("link"), { rel, href: ROT + skra }));
  const q = new URLSearchParams(location.search);
  const STAERDIR = { bordi: [1018, 360], turn: [310, 400], kassi: [300, 250], simi: [1080, 1080] };
  // Símaútgáfur af 1018x360 auglýsingum, eftir auðkenni auglýsingar. Skrárnar eru í auglysingar-simi/ því ritillinn sendir aðeins skrár úr auglysingar/ sem frettir.js vísar í.
  const SIMI = { "skeytid-bordi": "auglysingar-simi/skeytid-1080x1080-a9b21880.html" };
  const simi = matchMedia("(max-width: 600px)");
  const e = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slod = s => /^(https?:\/\/|mailto:)/i.test(s) ? s : /^[a-z][a-z0-9+.-]*:|^\/\//i.test(s) ? "#" : ROT + s;
  // Enska: viðmótið er þýtt hér og í veðurskránum, fréttirnar eru í enska.js (agent/enska.mjs skrifar hana).
  const geymt = { les: () => { try { return localStorage.getItem("skeytid-mal"); } catch { return null; } }, skrifa: m => { try { localStorage.setItem("skeytid-mal", m); } catch { /* lokað */ } } };
  // síðurnar í en/ opnast á ensku; þær eru til svo ensk fyrirsögn fylgi hlekkjum á samfélagsmiðlum
  if (B.dataset.mal) geymt.skrifa(B.dataset.mal);
  if (/^(is|en)$/.test(q.get("mal"))) geymt.skrifa(q.get("mal"));
  // ?telja=nei sleppir þessum vafra úr umferðartölunum, ?telja=ja telur hann aftur
  const telja = q.get("telja"), TELJA = "skeytid-ekki-telja";
  let talinn = true;
  try {
    if (telja === "nei") localStorage.setItem(TELJA, "1");
    if (telja === "ja") localStorage.removeItem(TELJA);
    talinn = !localStorage.getItem(TELJA);
  } catch { /* lokað */ }
  let enska;
  const saekjaEnsku = () => enska ||= new Promise(lokid => {
    const s = document.createElement("script");
    s.src = `${ROT}enska.js?t=${Math.floor(Date.now() / 3e5)}`;
    s.onload = async () => {
      // Nýbirt frétt frá agentinum á þýðinguna í skrá við hliðina á myndinni þar til enska.mjs færir hana í enska.js
      const bidur = G.frettir.filter(f => !window.ENSKA[f.id] && /^myndir\/agent-[a-z0-9-]+\.jpg$/.test(f.mynd));
      await Promise.all(bidur.map(f => new Promise(r => {
        const n = document.createElement("script");
        n.src = `${ROT}${f.mynd.slice(0, -3)}js?v=${f.utgafa}`;
        n.onload = n.onerror = r;
        document.head.append(n);
      })));
      lokid();
    };
    s.onerror = () => { enska = null; lokid(); }; // fréttirnar birtast þá á íslensku
    document.head.append(s);
    setTimeout(lokid, 5000);
  });
  // sama fall er í agent/enska.mjs; þýðing á eldri útgáfu fréttar er ekki sýnd
  const stimpill = f => { let h = 0x811c9dc5; for (const c of `${f.titill}\n${f.inngangur}\n${f.meginmal}`) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0; return h.toString(16); };
  const FLOKKAR_EN = { innlent: "Iceland", althingi: "Parliament", erlent: "World", vidskipti: "Business", taekni: "Technology", ithrottir: "Sport", menning: "Culture", matur: "Food", vedur: "Weather" };

  // Mest lesið: greinin sem .github/workflows/lestur.yml heldur við. Þar eru aðeins auðkenni fréttanna í réttri röð. Listi frá gærdeginum er ekki sýndur.
  let lestur;
  const saekjaLestur = () => lestur ||= fetch("https://raw.githubusercontent.com/Jonasunn/skeytid/lestrargogn/mest-lesid.json", { signal: AbortSignal.timeout(8000) })
    .then(r => r.ok ? r.json() : null).then(x => x && Math.floor(x.sott / 864e5) === Math.floor(Date.now() / 864e5) ? x.v : []).catch(() => []);

  function teikna(EN) {
  const T = (is, en) => EN ? en : is;
  window.MAL = T("is", "en");
  document.documentElement.lang = window.MAL;
  const thydd = f => {
    if (!EN) return f;
    const x = window.ENSKA && window.ENSKA[f.id], texti = m => x.myndir[m.skra] || m.texti;
    if (!x || x.v !== stimpill(f)) return { ...f, othydd: true };
    return { ...f, titill: x.titill, inngangur: x.inngangur, meginmal: x.meginmal, myndatexti: x.myndir[f.mynd] || f.myndatexti, myndir: (f.myndir || []).map(m => ({ ...m, texti: texti(m) })), hofundur: f.hofundur === "Ritstjórn" ? "Editorial team" : f.hofundur };
  };
  const nuna = Date.now();
  const frettir = G.frettir.filter(f => new Date(f.dags) <= nuna).sort((a, b) => b.dags.localeCompare(a.dags)).map(thydd);
  // uppskriftir ýta ekki fréttum niður: þær eru aldrei í Nýjast og aðeins efst á forsíðunni ef ritstjórinn merkir þær Áberandi eða Aðalfrétt
  const nyjar = frettir.filter(f => f.flokkur !== "matur" || f.forsida);
  const flokkar = G.flokkar.map(f => ({ ...f, nafn: T(f.nafn, FLOKKAR_EN[f.id] || f.nafn) }));
  const flokkur = id => flokkar.find(f => f.id === id) || { id: "", nafn: T("Fréttir", "News"), litur: "#12463f" };

  // Dagsetningar eru ritaðar hér svo þær séu íslenskar í öllum vöfrum.
  const MAN = T("janúar febrúar mars apríl maí júní júlí ágúst september október nóvember desember", "January February March April May June July August September October November December").split(" ");
  const DAG = T("sunnudagur mánudagur þriðjudagur miðvikudagur fimmtudagur föstudagur laugardagur", "Sunday Monday Tuesday Wednesday Thursday Friday Saturday").split(" ");
  const kl = d => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const samiDagur = d => d.toDateString() === new Date().toDateString();
  const stutt = s => { const d = new Date(s); return samiDagur(d) ? kl(d) : T(`${d.getDate()}.${d.getMonth() + 1}.`, `${d.getDate()} ${MAN[d.getMonth()].slice(0, 3)}`); };
  const langt = s => { const d = new Date(s); return T(`${d.getDate()}. ${MAN[d.getMonth()]} ${d.getFullYear()} kl. ${kl(d)}`, `${d.getDate()} ${MAN[d.getMonth()]} ${d.getFullYear()}, ${kl(d)}`); };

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
  // Myndband fréttar er í myndalistanum sem kyrrmyndin …-mp4.jpg, með ….mp4 við hliðina. Það spilast aðeins í aðalfréttinni á forsíðunni, annars staðar sést forsíðumyndin.
  const erMyndband = m => /-mp4\.jpg$/.test(m.skra);
  const mynd = (f, mb) => `<span class="mynd">${mb ? `<video src="${e(slod(mb.skra.replace(/jpg$/, "mp4")))}" poster="${e(slod(mb.skra))}" muted loop playsinline autoplay aria-label="${e(mb.texti)}"></video>` : f.mynd ? `<img src="${e(slod(f.mynd))}" alt="${e(f.myndatexti)}" loading="lazy">` : landslag(f)}</span>`;
  // Myndir fréttar; eldri fréttir eru aðeins með eina.
  const myndir = f => f.myndir && f.myndir.length ? f.myndir : f.mynd ? [{ skra: f.mynd, texti: f.myndatexti }] : [];
  const til = f => `${ROT}frett/${e(f.id)}.html`;
  const merki = f => `<span class="fl">${e(flokkur(f.flokkur).nafn)}<time datetime="${e(f.dags)}">${stutt(f.dags)}</time>${f.othydd ? `<small class="othydd">In Icelandic</small>` : ""}</span>`;
  const spjald = (f, o = {}) => f ? `<article class="frett ${o.k || ""}"${f.othydd ? ' lang="is"' : ""} style="--litur:${e(flokkur(f.flokkur).litur)}"><a href="${til(f)}">${mynd(f, o.mb)}<div class="texti" style="display:grid;gap:7px">${merki(f)}<${o.h || "h3"}>${e(f.titill)}</${o.h || "h3"}>${o.p ? `<p>${e(f.inngangur)}</p>` : ""}</div></a></article>` : "";

  // Auglýsingar: virkar auglýsingar í sömu stærð skiptast á milli plássa.
  const teljari = {}, AUGL = T("Auglýsing", "Advertisement");
  function augl(teg) {
    const virkar = G.auglysingar.filter(a => a.plass === teg && a.virk);
    const n = teljari[teg] = teljari[teg] === undefined ? Math.floor(Math.random() * 1000) : teljari[teg] + 1;
    const a = virkar[n % (virkar.length || 1)];
    if (!a) return ""; // engin virk auglýsing: plássið hverfur
    return `<aside class="augl" aria-label="${AUGL}"${a && SIMI[a.id] ? ` data-simi="${e(a.id)}"` : ""}>${auglEfni(a, teg)}</aside>`;
  }
  // Eigi auglýsingin símaútgáfu kemur 1080x1080 í stað 1018x360 á mjóum skjá, annars minnkar sú breiða.
  function auglEfni(a, teg) {
    if (a && SIMI[a.id] && simi.matches) { a = { ...a, mynd: SIMI[a.id] }; teg = "simi"; }
    const [b, h] = STAERDIR[teg];
    // HTML-auglýsing keyrir í lokuðum ramma og nær hvorki í síðuna né gögn lesandans. Með skráðri slóð er öll auglýsingin smellanleg, annars sér hún um smelli sjálf.
    const inn = a && /\.html?$/i.test(a.mynd) ? `<iframe src="${e(slod(a.mynd))}" width="${b}" height="${h}" title="${e(a.nafn || AUGL)}" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" scrolling="no" loading="lazy"${a.slod ? ' tabindex="-1"' : ""}></iframe>` : a && /\.mp4$/i.test(a.mynd) ? `<video src="${e(slod(a.mynd))}" poster="${e(slod(a.mynd.replace(/mp4$/i, "jpg")))}" muted loop playsinline ${kyrrt ? "controls preload=\"none\"" : "autoplay"} aria-label="${e(a.nafn || AUGL)}"></video>` : a && a.mynd ? `<img src="${e(slod(a.mynd))}" alt="${e(a.nafn || AUGL)}">` : `<span class="autt"><b>${b} × ${h}</b>${T("Laust auglýsingapláss", "Advertising space available")}</span>`;
    const st = `class="plass" style="--b:${b}px;--b-n:${b};--h-n:${h}"`;
    return `<small>${AUGL}</small>${a && a.slod ? `<a ${st} href="${e(slod(a.slod))}"${/^mailto:/i.test(a.slod) ? "" : ' target="_blank"'} rel="sponsored noopener">${inn}</a>` : `<span ${st}>${inn}</span>`}`;
  }

  // Birtist aðeins ef minnst fjórar fréttir eru á listanum
  async function mestLesid() {
    const v = (await saekjaLestur()).map(id => frettir.find(f => f.id === id)).filter(Boolean).slice(0, 4), s = document.getElementById("mestlesid");
    if (!s || v.length < 4 || window.MAL !== T("is", "en")) return;
    s.innerHTML = `<h2>${T("Mest lesið", "Most read")}</h2><ol>${v.map(f => `<li>${spjald(f)}</li>`).join("")}</ol>`;
    s.hidden = false;
  }

  const nyjast = () => `<section class="nyjast"><h2>${T("Nýjast", "Latest")}</h2><ol>${nyjar.filter(f => f.flokkur !== "matur").slice(0, 9).map(f => `<li><a href="${til(f)}"><time datetime="${e(f.dags)}">${stutt(f.dags)}</time><span>${e(f.titill)}</span></a></li>`).join("")}</ol></section>`;
  // ein 310x400 og ein 300x250 á hverri síðu, undir Nýjast. 1018x360 er tvisvar á forsíðu en einu sinni á undirsíðum
  const hlid = () => `<div class="hlid">${nyjast()}${augl("turn")}<div class="fylgir">${augl("kassi")}</div></div>`;

  function forsida() {
    const adal = nyjar.find(f => f.forsida === "adal") || nyjar[0];
    if (!adal) return `<p class="tomt">${T("Engar fréttir hafa verið birtar enn. Skrifaðu þá fyrstu í ReelNotes.", "No stories have been published yet.")}</p>`;
    const rest = nyjar.filter(f => f !== adal);
    const valdar = [...rest.filter(f => f.forsida === "valin"), ...rest.filter(f => f.forsida !== "valin")].slice(0, 2);
    const naestu = rest.filter(f => !valdar.includes(f)).slice(0, 6);
    const synd = new Set([adal, ...valdar, ...naestu]);
    const deildir = flokkar.map(fl => {
      const allar = frettir.filter(f => f.flokkur === fl.id);
      const v = [...allar.filter(f => !synd.has(f)), ...allar.filter(f => synd.has(f))].slice(0, 5);
      return v.length < 2 ? "" : `<section class="deild" style="--litur:${e(fl.litur)}"><header><h2>${e(fl.nafn)}</h2><a href="${ROT}${e(fl.id)}.html">${T("Allar fréttir í flokknum", "All stories")}</a></header><div class="innan">${spjald(v[0], { p: 1 })}<div class="linur">${v.slice(1).map(f => spjald(f)).join("")}</div></div></section>`;
    }).filter(Boolean);
    deildir.splice(1, 0, `<section class="mestlesid" id="mestlesid" hidden></section>`, augl("bordi"));
    efst = augl("bordi"); // borðinn er ofan við báða dálka svo Nýjast byrji í sömu línu og aðalfréttin
    return spjald(adal, { k: "opna", h: "h2", p: 1, mb: !kyrrt && myndir(adal).find(erMyndband) }) + `<div class="tvaer">${valdar.map(f => spjald(f, { p: 1 })).join("")}</div>` +
      `<div class="thrjar">${naestu.map(f => spjald(f)).join("")}</div>` + deildir.join("");
  }

  // fyrirsögn undirsíðu er ofan við báða dálka svo Nýjast byrji í sömu línu og efsta fréttin
  const titillSidu = (titill, litur, undir = "") => `<header class="titill-sidu" style="--litur:${e(litur)}"><h1>${e(titill)}</h1>${undir && `<h2>${undir}</h2>`}</header>`;
  function listi(titill, v, litur) {
    efst = titillSidu(titill, litur);
    return (v.length ? spjald(v[0], { k: "opna", h: "h2", p: 1 }) + augl("bordi") + `<div class="thrjar">${v.slice(1).map(f => spjald(f, { p: 1 })).join("")}</div>` : `<p class="tomt">${T("Ekkert fannst hér. Prófaðu annað leitarorð eða annan flokk.", "Nothing was found. Try another search term or category.")}</p>`);
  }

  // Atkvæðagreiðsla á Alþingi. Taflan kemur úr agent/althingi.mjs og stendur í meginmáli sem línurnar „já | Flokkur | Nafn, Nafn“ milli ::: og :::
  const FLOKKAR_THING = { "Samfylkingin": "Social Democratic Alliance", "Sjálfstæðisflokkur": "Independence Party", "Viðreisn": "Viðreisn (Liberal Reform)", "Miðflokkurinn": "Centre Party", "Flokkur fólksins": "People's Party", "Framsóknarflokkur": "Progressive Party", "Utan þingflokka": "Independent" };
  const KOSID = { lg: ["Lokaatkvæðagreiðsla um frumvarpið í heild", "Final vote on the whole bill"], þa: ["Lokaatkvæðagreiðsla um þingsályktunartillögu", "Final vote on a parliamentary resolution"], ft: ["Tillaga um að vísa málinu til ríkisstjórnarinnar", "Motion to refer the matter to the government"], bt: ["Breytingartillaga", "Amendment"], fy: ["Breytingartillaga", "Amendment"], gr: ["Einstakar greinar", "Individual articles"] };
  function atkvaedi(s) {
    const l = s.split("\n").slice(1, -1), gildi = n => (l.find(x => x.startsWith(n + ": ")) || "").slice(n.length + 2);
    const radir = l.map(x => x.split(" | ")).filter(x => x.length === 3).map(([svar, fl, menn]) => ({ svar, fl, menn: menn.split(", ") }));
    const SVOR = [["já", T("Já", "Yes"), "ja"], ["nei", T("Nei", "No"), "nei"], ["sat hjá", T("Sátu hjá", "Abstained"), "hja"], ["boðaði fjarvist", T("Boðuðu fjarvist", "Excused"), "burt"], ["fjarverandi", T("Fjarverandi", "Absent"), "burt"]];
    const fj = (svar, fl) => radir.filter(r => svar.includes(r.svar) && (!fl || r.fl === fl)).reduce((a, r) => a + r.menn.length, 0);
    const DALKAR = [["ja", ["já"], SVOR[0][1]], ["nei", ["nei"], SVOR[1][1]], ["hja", ["sat hjá"], SVOR[2][1]], ["burt", ["boðaði fjarvist", "fjarverandi"], T("Ekki í salnum", "Not present")]];
    const heiti = f => T(f, FLOKKAR_THING[f] || f), oll = SVOR.map(x => x[0]);
    const fl = [...new Set(radir.map(r => r.fl))].sort((a, b) => fj(oll, b) - fj(oll, a)), k = KOSID[gildi("tegund")] || ["Atkvæðagreiðsla", "Vote"], ja = /^samþ/.test(gildi("úrslit"));
    return `<section class="atkv" aria-label="${T("Atkvæðagreiðsla á Alþingi", "Vote in Althingi")}"><header><b class="${ja ? "ja" : "nei"}">${ja ? T("Samþykkt", "Passed") : T("Fellt", "Rejected")}</b><p>${T(`<strong>${e(gildi("mál").replace(/^./, c => c.toUpperCase()))}</strong><br>`, "")}${T(...k)}, ${langt(gildi("tími"))}</p></header>
      <ul class="a-tolur">${DALKAR.map(([c, sv, n]) => `<li class="${c}"><b>${fj(sv)}</b>${n}</li>`).join("")}</ul>
      <div class="a-sula" aria-hidden="true">${DALKAR.map(([c, sv]) => fj(sv) ? `<i class="${c}" style="flex:${fj(sv)}"></i>` : "").join("")}</div>
      <h3>${T("Eftir flokkum", "By party")}</h3><table><thead><tr><th scope="col">${T("Flokkur", "Party")}</th>${DALKAR.map(d => `<th scope="col">${d[2]}</th>`).join("")}</tr></thead><tbody>${fl.map(f => `<tr><th scope="row">${e(heiti(f))}</th>${DALKAR.map(([c, sv]) => { const n = fj(sv, f); return `<td${n ? ` class="${c}"` : ""}>${n || "–"}</td>`; }).join("")}</tr>`).join("")}</tbody></table>
      ${SVOR.map(([sv, n, c]) => fj([sv]) ? `<div class="a-hopur ${c}"><h3>${n} <span>${fj([sv])}</span></h3><dl>${radir.filter(r => r.svar === sv).map(r => `<div><dt>${e(heiti(r.fl))} <span>${r.menn.length}</span></dt><dd><ul>${r.menn.map(m => `<li>${e(m)}</li>`).join("")}</ul></dd></div>`).join("")}</dl></div>` : "").join("")}</section>`;
  }

  // Létt snið í meginmáli: ## millifyrirsögn, > tilvitnun, **feitletrað**, [texti](slóð), ![texti](mynd)
  // línur sem byrja á "- " eða "1. " verða að lista. Ein "1. " lína er bara listi í uppskriftum (listar), annars gæti hún verið dagsetning
  function meginmal(t, listar) {
    const lina = s => e(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, b) => `<a href="${slod(b)}">${a}</a>`).replace(/\n/g, "<br>");
    const v = String(t || "").replace(/\r/g, "").split(/\n\s*\n/).map(s => s.trim()).filter(Boolean).map(s => {
      const m = s.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (m) return `<figure><img src="${e(slod(m[2]))}" alt="${e(m[1])}"><figcaption>${e(m[1])}</figcaption></figure>`;
      if (/^::: atkvæði \d+\n[\s\S]*\n:::$/.test(s)) return atkvaedi(s);
      if (s.startsWith("## ")) return `<h2>${lina(s.slice(3))}</h2>`;
      if (s.startsWith("> ")) return `<blockquote>${lina(s.slice(2).replace(/\n> ?/g, "\n"))}</blockquote>`;
      for (const [n, r] of [["ul", /^- /], ["ol", listar || s.includes("\n") ? /^\d+\. /  : /^$/]]) if (s.split("\n").every(l => r.test(l))) return `<${n}>${s.split("\n").map(l => `<li>${lina(l.replace(r, ""))}</li>`).join("")}</${n}>`;
      return `<p>${lina(s)}</p>`;
    });
    return v.join("");
  }

  const FB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.8v8.4A12 12 0 0 0 24 12z"/></svg>';
  function deila(f) {
    if (window.FORSKODUN || !G.vefur.slod) return "";
    const u = `${G.vefur.slod.replace(/\/+$/, "")}/${EN && !f.othydd ? "en" : "frett"}/${f.id}.html`;
    return `<p class="deila"><a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}" target="_blank" rel="noopener">${FB}${T("Deila á Facebook", "Share on Facebook")}</a><button type="button" data-afrita="${e(u)}" aria-live="polite">${T("Afrita hlekk", "Copy link")}</button></p>`;
  }

  function grein(f) {
    // myndir sem eru hvorki efst né inni í textanum koma saman neðst
    const adrar = myndir(f).filter(m => m.skra !== f.mynd && !erMyndband(m) && !String(f.meginmal).includes(`](${m.skra})`));
    const tengt = frettir.filter(x => x.id !== f.id && x.flokkur === f.flokkur).slice(0, 3), fl = flokkur(f.flokkur);
    return `<article class="grein"${f.othydd ? ' lang="is"' : ""} style="--litur:${e(fl.litur)}">${f.othydd ? `<p class="othydd" lang="en">This story has not been translated yet and is shown in Icelandic.</p>` : ""}<header class="haus-greinar"><a class="fl" href="${ROT}${e(fl.id)}.html">${e(fl.nafn)}</a><h1>${e(f.titill)}</h1><p class="inng">${e(f.inngangur)}</p><p class="hofundur">${f.hofundur ? `<b>${e(f.hofundur)}</b> ` : ""}${langt(f.dags)}</p></header>` +
      `<figure>${mynd(f)}${f.myndatexti ? `<figcaption>${e(f.myndatexti)}</figcaption>` : ""}</figure><div class="meginmal">${meginmal(f.meginmal, f.flokkur === "matur")}</div>${deila(f)}${adrar.length ? `<div class="myndasafn">${adrar.map(m => `<figure><img src="${e(slod(m.skra))}" alt="${e(m.texti)}" loading="lazy">${m.texti ? `<figcaption>${e(m.texti)}</figcaption>` : ""}</figure>`).join("")}</div>` : ""}</article>${augl("bordi")}` +
      (tengt.length ? `<section class="deild" style="--litur:${e(fl.litur)}"><header><h2>${T("Meira úr flokknum", "More in")} ${e(fl.nafn)}</h2></header><div class="thrjar">${tengt.map(x => spjald(x)).join("")}</div></section>` : "");
  }

  const drog = window.FORSKODUN, id = B.dataset.id, valinn = B.dataset.flokkur || q.get("f"), leit = (q.get("leit") || "").trim();
  const frett = drog || (id && frettir.find(f => f.id === id));
  let titill = G.vefur.nafn, efst = "", efni;
  if (window.SIDA) { // stök síða með eigin texta, svo sem personuvernd.html
    const s = window.SIDA[T("is", "en")];
    titill = `${s.titill} – ${titill}`;
    efni = `<article class="grein"><header class="haus-greinar"><h1>${e(s.titill)}</h1><p class="inng">${e(s.inngangur)}</p><p class="hofundur">${e(s.dagur)}</p></header><div class="meginmal">${meginmal(s.meginmal)}</div></article>`;
  } else if (id || drog) {
    if (frett) { titill = `${frett.titill} – ${titill}`; efni = grein(frett); }
    else efni = `<p class="tomt">${T("Þessi frétt er ekki birt.", "This story is not published.")} <a href="${ROT}index.html"><u>${T("Fara á forsíðu", "Go to the front page")}</u></a></p>`;
  } else if (leit) {
    const o = leit.toLocaleLowerCase("is").split(/\s+/);
    efni = listi(`${T("Leit", "Search")}: ${leit}`, frettir.filter(f => { const t = `${f.titill} ${f.inngangur} ${f.meginmal} ${f.hofundur}`.toLocaleLowerCase("is"); return o.every(w => t.includes(w)); }), "#12463f");
  } else if (valinn) {
    const fl = flokkur(valinn); titill = `${fl.nafn} – ${titill}`;
    const v = frettir.filter(f => f.flokkur === valinn);
    // flokkurinn Veður sýnir veðurspá efst; vedur.js fyllir hana út
    if (valinn === "vedur") efst = titillSidu(fl.nafn, fl.litur, T("Veðrið á landinu", "Weather across Iceland"));
    efni = valinn !== "vedur" ? listi(fl.nafn, v, fl.litur) : `<section id="vedur" style="--litur:${e(fl.litur)}"><div id="vedurkort"></div><div id="vidvaranir"></div></section>${augl("bordi")}` +
      (v.length ? `<section class="deild" style="--litur:${e(fl.litur)}"><header><h2>${T("Veðurfréttir", "Weather news")}</h2></header><div class="thrjar">${v.map(f => spjald(f, { p: 1 })).join("")}</div></section>` : "");
  } else efni = forsida();
  document.title = titill;
  // eldri slóð flokks (index.html?f=vedur) breytist í síðu flokksins, svo hlekkur sem er afritaður sýni rétta forskoðun
  if (q.has("f") && !B.dataset.flokkur && location.protocol.startsWith("http") && flokkar.some(f => f.id === valinn)) {
    const u = new URL(`${valinn}.html${location.search}${location.hash}`, location.href);
    u.searchParams.delete("f");
    history.replaceState(null, "", u);
  }

  const d = new Date(), nu = valinn || (frett && frett.flokkur);
  // visit.html er aðeins á ensku, svo hlekkurinn er aðeins í ensku útgáfunni
  const tenglar = T("", `<a href="${ROT}visit.html"${B.dataset.sida === "visit" ? ' aria-current="true"' : ""}>Visiting Iceland</a>`) + flokkar.filter(f => f.id !== "matur" || nu === "matur" || frettir.some(x => x.flokkur === "matur")).map(f => `<a href="${ROT}${e(f.id)}.html"${nu === f.id ? ' aria-current="true"' : ""}>${e(f.nafn)}</a>`).join("");
  document.getElementById("vefur").innerHTML = `<a class="sleppa" href="#efni">${T("Beint í efnið", "Skip to content")}</a>${drog ? '<div class="drog">Forskoðun. Þessi síða er ekki á vefnum.</div>' : ""}${/^(ja|nei)$/.test(telja) ? `<div class="drog" role="status">Þessi vafri er ${talinn ? "" : "ekki "}talinn með í umferðartölum Skeytisins.</div>` : ""}
  <header class="haus"><div class="rammi haus-efst"><a class="nafn" href="${ROT}index.html">${e(G.vefur.nafn)}</a><div class="haus-hlid"><button class="mal" type="button" data-mal="${window.MAL}" lang="${T("en", "is")}" aria-label="${T("IS / EN: Switch to English", "IS / EN: Skipta yfir á íslensku")}"><i></i><span>IS</span><span>EN</span></button><p class="dagur">${DAG[d.getDay()]} ${d.getDate()}${T(".", "")} ${MAN[d.getMonth()]} ${d.getFullYear()}<br><span>${e(G.vefur.slagord)}</span></p></div></div></header>
  <div class="val"><div class="rammi"><nav aria-label="${T("Flokkar", "Categories")}">${tenglar}</nav><form class="leit" action="${ROT}index.html"><input type="search" name="leit" value="${e(leit)}" placeholder="${T("Leita í fréttum", "Search stories")}" aria-label="${T("Leita í fréttum", "Search stories")}"></form></div></div>
  <div class="rammi grind">${efst}<main class="adal" id="efni">${efni}</main>${hlid()}</div>
  <footer><div class="rammi"><span class="nafn">${e(G.vefur.nafn)}</span><nav aria-label="${T("Flokkar í síðufæti", "Categories in footer")}">${tenglar}</nav><a class="pv" href="${ROT}personuvernd.html">${T("Persónuvernd", "Privacy")}</a><a class="fb" href="https://www.facebook.com/profile.php?id=61598477091624" target="_blank" rel="noopener">${FB}${T("Skeytið á Facebook", "Skeytið on Facebook")}</a></div></footer>`;

  rofi(EN);
  document.querySelector("[data-afrita]")?.addEventListener("click", async ({ currentTarget: h }) => {
    const tokst = await navigator.clipboard?.writeText(h.dataset.afrita).then(() => true, () => false);
    h.textContent = tokst ? T("Hlekkur afritaður", "Link copied") : T("Tókst ekki að afrita", "Could not copy");
    setTimeout(() => { h.textContent = T("Afrita hlekk", "Copy link"); }, 2500);
  });
  if (document.getElementById("mestlesid")) mestLesid();

  // HTML-auglýsingar eru í fastri stærð og minnka með plássinu á litlum skjám
  const maela = new ResizeObserver(v => { for (const x of v) x.target.style.setProperty("--k", x.contentRect.width / x.target.firstElementChild.width); });
  const maelaRamma = () => document.querySelectorAll(".plass>iframe").forEach(f => maela.observe(f.parentElement));
  maelaRamma();
  simi.onchange = () => { // síma snúið eða glugga breytt
    maela.disconnect();
    document.querySelectorAll(".augl[data-simi]").forEach(x => { x.innerHTML = auglEfni(G.auglysingar.find(a => a.id === x.dataset.simi), "bordi"); });
    maelaRamma();
  };

  // greinin sem .github/workflows/vedur.yml heldur við
  // útgáfa veðurskránna: 10 (hækkaðu töluna þegar aðeins vedur*.js, vidvaranir.js eða kortinu er breytt, svo lesendur fái breytinguna strax)
  window.VEDURGOGN = "https://raw.githubusercontent.com/Jonasunn/skeytid/vedurgogn/";
  document.querySelectorAll("script[data-vedur]").forEach(s => s.remove());
  for (const n of [...(document.getElementById("vedur") ? ["vedur", "vedurkort"] : []), ...(drog ? [] : ["vidvaranir"])]) {
    const s = document.createElement("script");
    s.async = false;
    s.dataset.vedur = n;
    s.src = `${ROT}${n}.js?v=${G.utgafa || ""}`;
    document.body.append(s);
  }
  }

  // Tungumálarofinn. Hnappurinn dregur sig saman, teygist á ferðinni og kremst við endann (squash and stretch).
  const kyrrt = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function hreyfa(p, tilEnsku) {
    if (kyrrt || !p.animate) return;
    const D = 41, s = tilEnsku ? 1 : -1, a = tilEnsku ? 0 : D, b = D - a, x = (px, sx, sy) => `translateX(${px}px) scale(${sx},${sy})`;
    return p.animate([
      { offset: 0, transform: x(a, 1, 1), easing: "ease-out" },
      { offset: .2, transform: x(a - s * 4, .8, 1.16), easing: "ease-in" },
      { offset: .45, transform: x(D / 2, 1.55, .7), easing: "ease-out" },
      { offset: .64, transform: x(b + s * 5, .74, 1.2), easing: "ease-in-out" },
      { offset: .8, transform: x(b - s * 2, 1.12, .9), easing: "ease-in-out" },
      { offset: .91, transform: x(b + s, .95, 1.04), easing: "ease-in-out" },
      { offset: 1, transform: x(b, 1, 1) },
    ], { duration: 620 }).finished.catch(() => {});
  }
  function rofi(EN) {
    const t = document.querySelector(".mal");
    t.addEventListener("pointerenter", saekjaEnsku, { once: true });
    t.addEventListener("click", async () => {
      if (t.dataset.skiptir) return;
      const en = !EN;
      t.dataset.skiptir = "1";
      t.dataset.mal = en ? "en" : "is";
      geymt.skrifa(t.dataset.mal);
      await Promise.all([en && saekjaEnsku(), hreyfa(t.querySelector("i"), en)]);
      const y = scrollY, u = new URL(location.href);
      if (u.searchParams.has("mal")) { u.searchParams.delete("mal"); history.replaceState(null, "", u); }
      teikna(en);
      stillaSlod();
      scrollTo({ top: y, behavior: "instant" });
      document.querySelector(".mal").focus({ preventScroll: true });
    });
  }
  // Slóð fréttar fylgir tungumálinu, svo hlekkur sem er afritaður sýni rétta fyrirsögn á samfélagsmiðlum
  async function stillaSlod() {
    const id = B.dataset.id, mal = window.MAL, x = mal === "en" && window.ENSKA && window.ENSKA[id], f = G.frettir.find(f => f.id === id);
    if (!f || window.FORSKODUN || !location.protocol.startsWith("http") || (mal === "en" && (!x || x.v !== stimpill(f)))) return;
    const u = new URL(`${ROT}${mal === "en" ? "en" : "frett"}/${id}.html`, location.href);
    if (u.pathname === location.pathname) return;
    // ný þýðing getur verið komin á undan ensku síðunni sinni
    if (mal === "en" && !await fetch(u, { method: "HEAD" }).then(r => r.ok, () => false)) return;
    if (window.MAL !== mal) return;
    const nu = new URL(location.href);
    nu.searchParams.delete("mal");
    history.replaceState(null, "", u.pathname + nu.search + nu.hash);
  }
  if ((geymt.les() || B.dataset.mal) === "en") saekjaEnsku().then(() => { teikna(true); stillaSlod(); }); else { teikna(false); stillaSlod(); }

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
  if (G.utgafa && !window.FORSKODUN && location.protocol.startsWith("http")) uppfaera(0);

  // Heimsóknir eru taldar með Cloudflare Web Analytics, án vafrakaka. Lykillinn er opinber. Aðeins er talið á vefnum sjálfum, ekki í forskoðun eða á eigin tölvu.
  const TALNING = "b97d7f925da644c6899d50524bd6c1ae";
  if (TALNING && talinn && !window.FORSKODUN && /(^|\.)skeytid\.is$/.test(location.hostname)) {
    const s = Object.assign(document.createElement("script"), { type: "module", src: "https://static.cloudflareinsights.com/beacon.min.js" });
    s.dataset.cfBeacon = JSON.stringify({ token: TALNING, spa: false });
    document.body.append(s);
  }
})();

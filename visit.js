// Síða fyrir erlenda ferðamenn (visit.html). Hún er á ensku og fyllir <main> eftir að app.js hefur teiknað hausinn og hliðardálkinn.
// Viðvaranirnar koma úr vidvaranir.js, sem fyllir #vidvaranir.
(() => {
  const ROT = document.body.dataset.rot || "", KLST = 36e5;
  const e = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const kl = t => new Date(t).toISOString().slice(11, 16); // Ísland er alltaf á UTC
  const tengill = (u, t) => `<a href="${e(u)}">${e(t)}</a>`;
  // [heiti, vegkaflar (IdButur hjá Vegagerðinni) í réttri röð]
  const LEIDIR = [
    ["Keflavík Airport – Reykjavík", [341190037, 903200037, 301030037, 1441610037, 301000037, 1441620037, 1441160037, 903140037, 341630037, 914360037, 1441640037, 903110037]],
    ["Golden Circle", [903040037, 903050037, 903070037, 902220037, 902250037, 902290037, 902180037, 902170037, 902160037]],
    ["Reykjavík – Vík (south coast)", [1410010037, 903010037, 253020037, 902010037, 252090037, 902020037, 902030037, 902040037, 901130037, 901230037, 901220037, 901210037, 901050037, 901040037, 801100037]],
    ["Vík – Jökulsárlón – Höfn", [901030037, 801040037, 901020037, 901010037, 912090037, 812090037, 912080037, 912070037, 912060037, 812050037, 1298720037, 912050037]],
    ["Höfn – Egilsstaðir (Eastfjords)", [912040037, 912030037, 912020037, 912010037, 911080037, 911400037, 911270037, 911440037, 911260037, 911430037, 911210037, 911040037]],
    ["Egilsstaðir – Mývatn – Akureyri", [911030037, 911020037, 911010037, 911000037, 910460037, 910040037, 810040037, 910030037, 910020037, 910010037, 909060037, 909000037, 909350037]],
    ["Akureyri – Reykjavík", [909360037, 909030037, 909020037, 909010037, 908040037, 908030037, 908020037, 908010037, 907210037, 770040037, 907160037, 907150037, 904060037, 904050037, 904040037, 804020037, 904010037, 904000037, 904690037, 814700037, 903030037, 903020037]],
    ["Snæfellsnes Peninsula", [904260037, 454040037, 904270037, 904280037, 904290037, 904300037, 904310037, 904330037, 904320037]],
  ];
  const UMFERDIN = tengill("https://umferdin.is/en", "umferdin.is"), CC = tengill("https://creativecommons.org/licenses/by/4.0/deed.en", "CC BY 4.0");

  // Leiðbeiningar: [fyrirsögn, texti, heimildir]. Allt var staðfest á síðunum sem vísað er í 31. desember 2026.
  const YFIRFARID = "31 December 2026";
  const RAD = [
    ["In an emergency, call 112", "One number for police, ambulance, fire and rescue. If you cannot get through, call +354 599 0112. For medical advice that is not an emergency, call 513 1700, open all day and night.", [["https://www.112.is/en/calling-112", "112 Iceland"], ["https://www.heilsuvera.is/information-for-travellers-in-iceland/", "Heilsuvera"]]],
    ["Check the road before you drive", "Look at weather and road conditions in the morning and again during the day. In winter they change fast. The speed limit is for the best conditions, so slow down on ice and snow. If it gets worse, wait somewhere safe.", [["https://safetravel.is/driving/winter-driving/", "Safetravel"]]],
    ["“Lokað” means closed", "Never drive past a road closure. Driving off the road or track is illegal everywhere in Iceland. Headlights and rear lights must be on day and night, and the “Auto” setting may leave the rear lights off.", [["https://safetravel.is/driving/top-12-tips/", "Safetravel"]]],
    ["Do not stop on the road", "Not for photos and not for the northern lights. Find a proper parking spot. At a single-lane bridge, slow down: the car that gets there first goes first.", [["https://safetravel.is/driving/top-12-tips/", "Safetravel"], ["https://safetravel.is/northern-lights-safety/", "Northern lights safety"]]],
    ["The black beach can kill", "At Reynisfjara, near Vík, sudden waves reach much further than the ones before and can pull an adult out to sea. Check the warning light at the entrance, stay well back and never turn your back on the sea. On red, the beach is closed.", [["https://safetravel.is/travel-conditions/blackbeach-safety/", "Safetravel"]]],
    ["At the swimming pool", "Shower without your swimsuit before you get in. Everyone does. Leave your towel in the shower area. In Reykjavík's pools, phones and cameras are not allowed in the changing rooms or the pool area.", [["https://reykjavik.is/en/swimming-pools/rules-on-safety-and-conduct", "City of Reykjavík"], ["https://www.visiticeland.com/article/swimming-pool-culture-in-iceland/", "Visit Iceland"]]],
    ["Drink the tap water", "Cold water from the tap is as good as bottled water, and free. Hot water can smell of sulphur because it comes straight from the ground.", [["https://www.visiticeland.com/article/quality-of-life-in-iceland-the-secrets-to-know-before-visiting/", "Visit Iceland"]]],
    ["Get tax back on shopping", "If you live outside Iceland and spend at least 12,000 krónur on one receipt, ask the shop for a tax free form. Have it stamped at the airport before you check in, and be ready to show the goods. They must leave Iceland within three months.", [["https://island.is/en/tax-free-shopping-in-iceland", "Iceland Revenue and Customs"]]],
    ["See where the bus is", "Strætó runs buses in the Reykjavík area and between many towns. On its website, choose “Map” and then “Bus locations”, and pick your route to see where the buses are right now. You can also plan your trip there.", [["https://www.straeto.is/en", "Strætó"]]],
    ["From the airport to Reykjavík", "The drive takes about 45 minutes. Buses run in connection with all arriving and departing flights.", [["https://www.visiticeland.com/article/practical-information1/", "Visit Iceland"]]],
  ];
  // Fréttir síðustu viku sem gagnast ferðamönnum, fundnar eftir orðum í enskri fyrirsögn og undirfyrirsögn
  const ORD = /\b(tourists?|visitors?|travell?ers?|bonfires?|fireworks|whales?|northern lights|aurora|erupti\w+|volcan\w+|earthquakes?|avalanches?|swimming pools?|airports?|road closures?|closed to cars)\b/i;
  const FLOKKAR = ["innlent", "menning", "althingi"];

  // Kóðar Vegagerðarinnar: [alvarleiki, enska]. Enski textinn í gögnunum er ekki notaður við þekkta kóða, hann segir „Spots of ice“ þar sem sá íslenski segir „Hált/éljagangur“.
  const ASTAND = { GREIDFAERT: [0, "Clear"], HALKUBLETTIR: [1, "Icy patches"], HALKA: [2, "Icy"], SNJOTHEKJA: [2, "Snow-covered"], THAEFINGUR: [3, "Difficult, deep snow"], OFAERT_VEDUR: [4, "Impassable"], OFAERT_ANNAD: [4, "Impassable"], LOKAD: [4, "Closed"] };
  const VIDBOT = { SKAFRENNINGUR: "blowing snow", ELJAGANGUR: "snow showers", STORHRID: "blizzard", MOKSTUR: "being cleared" };
  const astand = k => {
    if (/^(OTHEKKT|EKKI_I_THJONUSTU)$/.test(k.astand) || !k.astand) return [-1, "No information"];
    return ASTAND[k.astand] || [-1, k.en || "No information"]; // nýr kóði sést með texta Vegagerðarinnar
  };
  const merki = ([stig, t]) => `<span class="st st${stig < 0 ? "x" : stig}">${e(t)}</span>`;
  const heiti = s => s.replace(/^Hringvegur(?: um)?\s*[:.]*:?\s*/, "").replace(/^./, c => c.toUpperCase());
  // [bær, breidd, lengd, hvar nafnið er: h/v = til hægri/vinstri, u/n = fyrir ofan/neðan, s = upp til vinstri]
  const NAFN = { h: [7, 5, "start"], v: [-7, 5, "end"], u: [0, -9, "middle"], n: [0, 20, "middle"], s: [-4, -9, "end"] };
  const BAEIR = [["Reykjavík", 64.146, -21.94, "s"], ["Ísafjörður", 66.075, -23.13, "h"], ["Akureyri", 65.683, -18.09, "u"], ["Mývatn", 65.6, -17, "n"], ["Egilsstaðir", 65.26, -14.39, "v"], ["Höfn", 64.254, -15.21, "h"], ["Vík", 63.419, -19.006, "h"]];
  // Vegkaflar án línu sjást ekki á kortinu; saekja-faerd.mjs lætur vita af þeim
  function vegakort(F) {
    const V = window.VEGIR;
    if (!V) return "";
    const helstu = new Set(F.leidir.flatMap(l => l.kaflar.map(k => k.id)));
    const linur = Object.entries(F.kort).filter(([i]) => V.linur[i]).map(([i, [nafn, a, vidbot, en]]) => ({ i, nafn, vidbot, a: astand({ astand: a, en }), adal: helstu.has(+i) }))
      .sort((x, y) => x.adal - y.adal || x.a[0] - y.a[0]); // helstu leiðir og versta færðin efst
    const texti = `Map of Iceland with road conditions. ${F.leidir.map(l => `${l.nafn}: ${versta(l.kaflar)[1]}`).join(". ")}.`;
    return `<figure class="vi-vegakort"><svg viewBox="0 10 580 410" role="img" aria-label="${e(texti)}"><path class="vi-land" d="${V.land}"/>${linur.map(x => `<path class="vg vg${x.a[0] < 0 ? "x" : x.a[0]}${x.adal ? " adal" : ""}" d="${V.linur[x.i]}"><title>${e(`${x.nafn}: ${x.a[1]}${VIDBOT[x.vidbot] ? `, ${VIDBOT[x.vidbot]}` : ""}`)}</title></path>`).join("")}${BAEIR.map(([n, b, l, hlid]) => {
      const x = (l + 24.8) * 50, y = (66.75 - b) * 118, [dx, dy, hvar] = NAFN[hlid];
      return `<circle cx="${x}" cy="${y}" r="3.5"/><text x="${x + dx}" y="${y + dy}" text-anchor="${hvar}">${n}</text>`;
    }).join("")}</svg><figcaption>${[["0", "Clear"], ["1", "Icy patches"], ["2", "Icy or snow-covered"], ["3", "Difficult, deep snow"], ["4", "Impassable or closed"], ["x", "No information"]].map(([k, t]) => `<span><svg viewBox="0 0 28 8" aria-hidden="true"><path class="vg vg${k} adal" d="M0 4H28"/></svg>${t}</span>`).join("")}</figcaption></figure>`;
  }
  const versta = kaflar => kaflar.map(astand).reduce((a, x) => x[0] > a[0] ? x : a);
  function faerd(G) {
    // gömul færð er verri en engin
    if (!G || !(Date.now() - G.sott < 3 * KLST)) return `<p class="vi-ovist"><b>Current road conditions could not be loaded.</b> Check ${UMFERDIN} before you drive, or call 1777.</p>`;
    const F = { kort: G.kaflar, leidir: LEIDIR.map(([nafn, id]) => ({ nafn, kaflar: id.map(i => {
      const [heiti, a, vidbot, en] = G.kaflar[i] || [`Section ${i}`]; // kafli sem vantar sést sem óþekktur
      return { id: i, heiti, astand: a, vidbot, en };
    }) })) }, aldur = Date.now() - G.sott, uppf = `${kl(G.sott)} on ${dagur(G.sott)}`;
    const timi = aldur > 1.5 * KLST ? `<p class="vi-ovist"><b>This information is from ${uppf} and may be out of date.</b> Check ${UMFERDIN} before you drive.</p>` : `<p><b>Updated at ${uppf}.</b> Conditions can change quickly: check ${UMFERDIN} before you set off.</p>`;
    return `${timi}${vegakort(F)}<ul class="vi-leidir">${F.leidir.map(l => {
      const k = l.kaflar.map(x => ({ ...x, a: astand(x) })), verst = k.reduce((a, x) => x.a[0] > a.a[0] ? x : a), ovist = k.filter(x => x.a[0] < 0).length;
      const n = k.filter(x => x.a[0] === verst.a[0]).length;
      const undir = verst.a[0] < 0 ? "No report for this route." : verst.a[0] === 0 ? "Clear on all reported sections." : `This is the worst condition on the route, on ${n} of ${k.length} sections.`;
      // talið yfir alla kafla, svo skafrenningur á einum kafla týnist ekki
      const vidbot = Object.entries(VIDBOT).map(([kodi, t]) => [t, k.filter(x => x.vidbot === kodi).length]).filter(x => x[1]).map(([t, f]) => ` ${t[0].toUpperCase() + t.slice(1)} on ${f}.`).join("");
      return `<li><details><summary><b>${e(l.nafn)}</b>${merki(verst.a)}<small>${undir}${vidbot}${ovist && verst.a[0] >= 0 ? ` No information for ${ovist}.` : ""}</small></summary><ul>${k.map(x => `<li><span lang="is">${e(heiti(x.heiti))}</span><span>${e(x.a[1])}${VIDBOT[x.vidbot] ? `, ${VIDBOT[x.vidbot]}` : ""}</span></li>`).join("")}</ul></details></li>`;
    }).join("")}</ul><p class="vi-heimild">Source: road conditions (retrieved at ${uppf}) and road lines (retrieved on ${dagur(window.VEGIR?.sott || G.sott)}) from the Icelandic Road and Coastal Administration, ${CC}. Map, routes and wording by Skeytið.</p>`;
  }

  const dagur = t => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  // Sólarupprás og sólsetur, skekkjan er mest um 3 mínútur. Skilar null þegar sólin sest ekki eða rís ekki.
  function sol(t, b, l) {
    const r = Math.PI / 180, n = Math.floor(t / 864e5) - 10957 + 0.0008 - l / 360; // dagar frá 1. janúar 2000
    const M = (357.5291 + 0.98560028 * n) % 360, C = 1.9148 * Math.sin(M * r) + 0.02 * Math.sin(2 * M * r) + 0.0003 * Math.sin(3 * M * r), L = (M + C + 282.9372) % 360;
    const hadegi = n + 0.0053 * Math.sin(M * r) - 0.0069 * Math.sin(2 * L * r), halli = Math.asin(Math.sin(L * r) * Math.sin(23.44 * r));
    const w = (Math.sin(-0.833 * r) - Math.sin(b * r) * Math.sin(halli)) / (Math.cos(b * r) * Math.cos(halli));
    if (Math.abs(w) > 1) return null;
    const h = Math.acos(w) / r / 360, ms = d => (d + 10957.5) * 864e5;
    return [ms(hadegi - h), ms(hadegi + h)];
  }
  window.VISIT_PROF = { sol, faerd }; // fyrir visit-prof.mjs
  const birta = () => [["Reykjavík", 64.146, -21.9422], ["Akureyri", 65.6826, -18.0913]].map(([n, b, l]) => {
    const s = sol(Date.now(), b, l);
    if (!s) return `<b>${n}:</b> no sunrise or sunset today`;
    const m = Math.round((s[1] - s[0]) / 6e4);
    return `<b>${n}:</b> sunrise ${kl(s[0])}, sunset ${kl(s[1])} (${Math.floor(m / 60)} h ${m % 60} min)`;
  }).join("<br>");

  const STADIR = { reykjavik: "Reykjavík", klaustur: "Kirkjubæjarklaustur", hofn: "Höfn", egilsstadir: "Egilsstaðir", akureyri: "Akureyri", isafjordur: "Ísafjörður" };
  const tala = n => { const h = Math.round(n); return h < 0 ? `−${-h}` : `${h}`; };
  const ord = k => k.replace(/_.*/, "").replace("lightss", "lights").replace(/^(light|heavy|clear|partly)(?=[a-z])/, "$1 ").replace("showers", " showers").replace("andthunder", " and thunder");
  // skrár á greininni „vedurgogn“, sjá VEDURGOGN í app.js
  const na = async skra => {
    const s = await fetch(window.VEDURGOGN + skra, { signal: AbortSignal.timeout(10000) });
    if (!s.ok) throw new Error(s.status);
    return s.json();
  };
  async function vegir() {
    const G = await na("faerd.json").catch(() => null), reitur = document.getElementById("vi-faerd");
    if (!reitur) return;
    const opnar = [...reitur.querySelectorAll("details")].map(d => d.open);
    try { reitur.innerHTML = faerd(G); } catch { reitur.innerHTML = faerd(null); } // óvænt snið
    reitur.querySelectorAll("details").forEach((d, i) => { d.open = !!opnar[i]; });
  }
  async function vedur() {
    const reitur = document.getElementById("vi-vedur");
    let html;
    try {
      const g = await na("kort.json"), nu = Date.now();
      if (nu - g.sott > 6 * KLST) throw new Error("gömul spá");
      html = `<ul class="vi-vedur">${Object.entries(STADIR).map(([id, nafn]) => {
        const v = g.stadir.find(x => x.id === id).spa.filter(x => x[0] + x[1] * KLST > nu), n = v[0], mest = Math.max(...v.filter(x => x[0] < nu + 12 * KLST).map(x => x[4]));
        return `<li><strong>${nafn}</strong><b>${tala(n[2])}°C</b>${/^[a-z_]+$/.test(n[3]) ? `<img src="${ROT}vedur/${n[3]}.svg" alt="${e(ord(n[3]))}" width="48" height="48">` : ""}<small>Wind ${Math.round(n[4])} m/s now<br><span${mest >= 15 ? ' class="vi-hvasst"' : ""}>Up to ${Math.round(mest)} m/s (${Math.round(mest * 3.6)} km/h) in the next 12 hours</span></small></li>`;
      }).join("")}</ul><p class="vi-heimild">Forecast retrieved at ${kl(g.sott)}. Gusts can be much stronger, and weather warnings come first. ${tengill(`${ROT}vedur.html?mal=en`, "Full forecast and map")}. Based on data from ${tengill("https://www.met.no/en", "MET Norway")}, ${CC}.</p>`;
    } catch { html = `<p class="vi-ovist"><b>The forecast could not be loaded.</b> See ${tengill("https://en.vedur.is/", "the Icelandic Met Office")}.</p>`; }
    if (reitur?.isConnected) reitur.innerHTML = html;
  }

  function frettir() {
    const nu = Date.now(), EN = window.ENSKA || {};
    const v = window.GOGN.frettir.filter(f => { const t = new Date(f.dags), x = EN[f.id]; return x && f.mynd && FLOKKAR.includes(f.flokkur) && t <= nu && nu - t < 7 * 24 * KLST && ORD.test(`${x.titill} ${x.inngangur}`); }).sort((a, b) => b.dags.localeCompare(a.dags)).slice(0, 6);
    return v.length ? `<section id="news"><h2>News for visitors</h2><div class="thrjar">${v.map(f => `<article class="frett"><a href="${ROT}en/${e(f.id)}.html"><span class="mynd"><img src="${ROT}${e(f.mynd)}" alt="${e(EN[f.id].myndir?.[f.mynd])}" loading="lazy"></span><h3>${e(EN[f.id].titill)}</h3></a></article>`).join("")}</div></section>` : "";
  }

  function teikna() {
    const m = document.getElementById("efni");
    if (!m || m.querySelector(".visit")) return;
    const nyjar = frettir();
    m.innerHTML = `<div class="visit" lang="en"><header>${window.MAL === "is" ? `<p lang="is">Þessi síða er aðeins til á ensku.</p>` : ""}<h1>Visiting Iceland</h1><p>What you need to know today: weather warnings, roads and daylight, and a few things that are good to know before you go.</p>
      <nav class="vi-hopp" aria-label="On this page"><a class="neyd" href="tel:112">Emergency: 112</a><a href="#warnings">Warnings</a><a href="#roads">Roads</a><a href="#weather">Weather</a><a href="#good-to-know">Good to know</a>${nyjar && `<a href="#news">News</a>`}</nav></header>
      <section id="warnings"><div id="vidvaranir"></div></section>
      <section id="roads"><h2>Road conditions</h2><div id="vi-faerd"><p>Loading road conditions…</p></div></section>
      <section id="weather"><h2>Weather and daylight</h2><div id="vi-vedur"><p>Loading forecast…</p></div><p>${birta()}</p></section>
      <section id="good-to-know"><h2>Good to know</h2><div class="vi-kortin">${RAD.map(([t, p, h]) => `<article class="vi-kort"><h3>${e(t)}</h3><p>${e(p)}</p><p class="vi-heimild">Source: ${h.map(x => tengill(...x)).join(", ")}</p></article>`).join("")}</div><p class="vi-heimild">Checked against the sources on ${YFIRFARID}. Rules and prices can change.</p></section>
      ${nyjar}</div>`;
    vedur();
    vegir();
  }
  // síða sem er lengi opin í síma má ekki sýna gamla færð
  setInterval(() => { vedur(); vegir(); }, 10 * 6e4);
  // app.js teiknar allt aftur þegar skipt er um tungumál
  new MutationObserver(teikna).observe(document.getElementById("vefur"), { childList: true });
})();

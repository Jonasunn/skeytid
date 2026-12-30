// Veðurspá á síðunni Veður. Gögn: MET Norway (sama spá og á yr.no), CC BY 4.0. Tákn: MIT, sjá vedur/LICENSE.txt.
(() => {
  const H = document.getElementById("vedur");
  if (!H) return;
  const EN = window.MAL === "en", T = (is, en) => EN ? en : is;
  // [auðkenni, heiti, breidd, lengd]. Þjónustan hafnar hnitum með fleiri en 4 aukastöfum. Hnit: © OpenStreetMap.
  const STADIR = [
    ["Höfuðborgarsvæðið", [
      ["reykjavik", "Reykjavík", 64.1460, -21.9422],
      ["seltjarnarnes", "Seltjarnarnes", 64.1527, -21.9880],
      ["kopavogur", "Kópavogur", 64.1114, -21.9048],
      ["gardabaer", "Garðabær", 64.0880, -21.9194],
      ["hafnarfjordur", "Hafnarfjörður", 64.0695, -21.9576],
      ["mosfellsbaer", "Mosfellsbær", 64.1675, -21.6971],
    ]],
    ["Suðurnes", [
      ["gardur", "Garður", 64.0704, -22.6512],
      ["grindavik", "Grindavík", 63.8442, -22.4317],
      ["reykjanesbaer", "Reykjanesbær", 63.9833, -22.5561],
      ["sandgerdi", "Sandgerði", 64.0388, -22.7059],
      ["vogar", "Vogar", 63.9832, -22.3874],
    ]],
    ["Vesturland", [
      ["akranes", "Akranes", 64.3171, -22.0834],
      ["borgarnes", "Borgarnes", 64.5383, -21.9202],
      ["budardalur", "Búðardalur", 65.1098, -21.7668],
      ["grundarfjordur", "Grundarfjörður", 64.9250, -23.2593],
      ["hellissandur", "Hellissandur", 64.9172, -23.8825],
      ["olafsvik", "Ólafsvík", 64.8959, -23.7084],
      ["stykkisholmur", "Stykkishólmur", 65.0743, -22.7303],
    ]],
    ["Vestfirðir", [
      ["bildudalur", "Bíldudalur", 65.6859, -23.5989],
      ["bolungarvik", "Bolungarvík", 66.1576, -23.2507],
      ["flateyri", "Flateyri", 66.0488, -23.5130],
      ["holmavik", "Hólmavík", 65.7065, -21.6692],
      ["isafjordur", "Ísafjörður", 66.0727, -23.1194],
      ["patreksfjordur", "Patreksfjörður", 65.5973, -24.0009],
      ["reykholar", "Reykhólar", 65.4486, -22.2015],
      ["sudureyri", "Suðureyri", 66.1296, -23.5268],
      ["talknafjordur", "Tálknafjörður", 65.6274, -23.8249],
      ["thingeyri", "Þingeyri", 65.8791, -23.4924],
    ]],
    ["Norðurland vestra", [
      ["blonduos", "Blönduós", 65.6601, -20.2810],
      ["hofsos", "Hofsós", 65.8975, -19.4110],
      ["hvammstangi", "Hvammstangi", 65.3970, -20.9440],
      ["saudarkrokur", "Sauðárkrókur", 65.7443, -19.6386],
      ["skagastrond", "Skagaströnd", 65.8233, -20.3006],
      ["varmahlid", "Varmahlíð", 65.5532, -19.4475],
    ]],
    ["Norðurland eystra", [
      ["akureyri", "Akureyri", 65.6826, -18.0913],
      ["dalvik", "Dalvík", 65.9711, -18.5304],
      ["grenivik", "Grenivík", 65.9475, -18.1801],
      ["hrisey", "Hrísey", 65.9797, -18.3772],
      ["husavik", "Húsavík", 66.0433, -17.3410],
      ["kopasker", "Kópasker", 66.3009, -16.4466],
      ["olafsfjordur", "Ólafsfjörður", 66.0720, -18.6480],
      ["raufarhofn", "Raufarhöfn", 66.4530, -15.9509],
      ["reykjahlid", "Mývatn (Reykjahlíð)", 65.6416, -16.9100],
      ["siglufjordur", "Siglufjörður", 66.1505, -18.9096],
      ["thorshofn", "Þórshöfn", 66.1981, -15.3359],
    ]],
    ["Austurland", [
      ["breiddalsvik", "Breiðdalsvík", 64.7929, -14.0064],
      ["djupivogur", "Djúpivogur", 64.6558, -14.2821],
      ["egilsstadir", "Egilsstaðir", 65.2620, -14.4035],
      ["eskifjordur", "Eskifjörður", 65.0713, -14.0124],
      ["faskrudsfjordur", "Fáskrúðsfjörður", 64.9300, -14.0084],
      ["neskaupstadur", "Neskaupstaður", 65.1487, -13.6889],
      ["reydarfjordur", "Reyðarfjörður", 65.0341, -14.2085],
      ["seydisfjordur", "Seyðisfjörður", 65.2598, -14.0049],
      ["stodvarfjordur", "Stöðvarfjörður", 64.8338, -13.8737],
      ["vopnafjordur", "Vopnafjörður", 65.7541, -14.8295],
    ]],
    ["Suðurland", [
      ["eyrarbakki", "Eyrarbakki", 63.8630, -21.1481],
      ["fludir", "Flúðir", 64.1306, -20.3209],
      ["hella", "Hella", 63.8355, -20.3987],
      ["hveragerdi", "Hveragerði", 63.9976, -21.1868],
      ["hvolsvollur", "Hvolsvöllur", 63.7508, -20.2238],
      ["hofn", "Höfn í Hornafirði", 64.2533, -15.2080],
      ["kirkjubaejarklaustur", "Kirkjubæjarklaustur", 63.7931, -18.0419],
      ["laugarvatn", "Laugarvatn", 64.2172, -20.7334],
      ["selfoss", "Selfoss", 63.9368, -21.0035],
      ["stokkseyri", "Stokkseyri", 63.8370, -21.0612],
      ["vestmannaeyjabaer", "Vestmannaeyjar", 63.4401, -20.2786],
      ["vik", "Vík í Mýrdal", 63.4188, -19.0055],
      ["thorlakshofn", "Þorlákshöfn", 63.8562, -21.3866],
    ]],
  ];
  const SVAEDI_EN = { "Höfuðborgarsvæðið": "Capital Region", "Suðurnes": "Reykjanes Peninsula", "Vesturland": "West Iceland", "Vestfirðir": "Westfjords", "Norðurland vestra": "Northwest Iceland", "Norðurland eystra": "Northeast Iceland", "Austurland": "East Iceland", "Suðurland": "South Iceland" };
  const allir = STADIR.flatMap(s => s[1]);
  const MAN = T("janúar febrúar mars apríl maí júní júlí ágúst september október nóvember desember", "January February March April May June July August September October November December").split(" ");
  const DAG = T("sunnudagur mánudagur þriðjudagur miðvikudagur fimmtudagur föstudagur laugardagur", "Sunday Monday Tuesday Wednesday Thursday Friday Saturday").split(" ");
  const TIMABIL = T(["Nótt", "Morgunn", "Síðdegi", "Kvöld"], ["Night", "Morning", "Afternoon", "Evening"]);
  const KLST = 36e5;

  const tala = (n, a = 0) => { const s = Math.abs(n).toFixed(a); return (n < 0 && +s ? "−" : "") + (EN ? s : s.replace(".", ",")); };
  const hiti = n => { const h = Math.round(n); return `<span class="${h < 0 ? "frost" : "hlyindi"}">${tala(h)}°</span>`; };
  const tvo = n => String(n).padStart(2, "0");
  const dagsetning = d => `${d.getUTCDate()}${T(".", "")} ${MAN[d.getUTCMonth()]}`;
  const attir = T(["norðan", "norðaustan", "austan", "suðaustan", "sunnan", "suðvestan", "vestan", "norðvestan"], ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"]);
  const att = g => attir[Math.round(g / 45) % 8];
  const VINDSTIG = [[.3, "logn"], [1.6, "andvari"], [3.4, "kul"], [5.5, "gola"], [8, "stinningsgola"], [10.8, "kaldi"], [13.9, "stinningskaldi"], [17.2, "allhvass vindur"], [20.8, "hvassviðri"], [24.5, "stormur"], [28.5, "rok"], [32.7, "ofsaveður"], [Infinity, "fárviðri"]];
  const VINDSTIG_EN = ["calm", "light air", "light breeze", "gentle breeze", "moderate breeze", "fresh breeze", "strong breeze", "near gale", "gale", "strong gale", "storm", "violent storm", "hurricane force"];
  const vindheiti = m => { const i = VINDSTIG.findIndex(v => m < v[0]); return T(VINDSTIG[i][1], VINDSTIG_EN[i]); };
  const vindur = v => `<span class="vindur"><i style="transform:rotate(${Math.round(v.att)}deg)" aria-hidden="true">↓</i>${tala(v.hradi)} m/s</span>`;
  const urkoma = mm => mm >= .05 ? `${tala(mm, 1)} mm` : "–";

  const ORD = {
    clearsky: "heiðskírt", fair: "léttskýjað", partlycloudy: "hálfskýjað", cloudy: "skýjað", fog: "þoka",
    lightrain: "lítils háttar rigning", rain: "rigning", heavyrain: "mikil rigning",
    lightrainshowers: "lítils háttar skúrir", rainshowers: "skúrir", heavyrainshowers: "miklar skúrir",
    lightsleet: "lítils háttar slydda", sleet: "slydda", heavysleet: "mikil slydda",
    lightsleetshowers: "lítils háttar slydduél", sleetshowers: "slydduél", heavysleetshowers: "mikil slydduél",
    lightsnow: "lítils háttar snjókoma", snow: "snjókoma", heavysnow: "mikil snjókoma",
    lightsnowshowers: "lítils háttar él", snowshowers: "él", heavysnowshowers: "mikil él",
  };
  const ORD_EN = {
    clearsky: "clear sky", fair: "fair", partlycloudy: "partly cloudy", cloudy: "cloudy", fog: "fog",
    lightrain: "light rain", rain: "rain", heavyrain: "heavy rain",
    lightrainshowers: "light rain showers", rainshowers: "rain showers", heavyrainshowers: "heavy rain showers",
    lightsleet: "light sleet", sleet: "sleet", heavysleet: "heavy sleet",
    lightsleetshowers: "light sleet showers", sleetshowers: "sleet showers", heavysleetshowers: "heavy sleet showers",
    lightsnow: "light snow", snow: "snow", heavysnow: "heavy snow",
    lightsnowshowers: "light snow showers", snowshowers: "snow showers", heavysnowshowers: "heavy snow showers",
  };
  function lysing(kodi) {
    const k = kodi.replace(/_.*/, "").replace("lightss", "lights"), thruma = k.includes("andthunder");
    const o = T(ORD, ORD_EN)[k.replace("andthunder", "")] || "";
    return o && thruma ? `${o} ${T("og þrumuveður", "and thunder")}` : o;
  }
  window.VEDURLYSING = lysing;
  const takn = (kodi, st) => /^[a-z_]+$/.test(kodi || "") ? `<img src="vedur/${kodi}.svg" alt="${lysing(kodi)}" title="${lysing(kodi)}" width="${st}" height="${st}">` : `<span class="ekkert" aria-label="${T("engin spá", "no forecast")}">–</span>`;

  // Spáin er á klukkustundar fresti fyrstu dagana en svo á sex stunda fresti.
  function lesa(gogn) {
    const r = gogn.properties.timeseries;
    return r.map((x, i) => {
      const d = x.data, t = Date.parse(x.time), bil = i + 1 < r.length ? (Date.parse(r[i + 1].time) - t) / KLST : 0;
      const n = bil === 1 ? d.next_1_hours : bil ? d.next_6_hours : null, inst = d.instant.details, s = d.next_6_hours;
      return {
        t, bil, dagur: x.time.slice(0, 10), klst: new Date(t).getUTCHours(), hiti: inst.air_temperature, finnst: inst.apparent_air_temperature,
        hradi: inst.wind_speed, att: inst.wind_from_direction, raki: inst.relative_humidity, thrystingur: inst.air_pressure_at_sea_level,
        takn: n && n.summary.symbol_code, takn6: s && s.summary.symbol_code, urkoma: n ? n.details.precipitation_amount || 0 : 0,
        mork: bil === 6 && s ? [s.details.air_temperature_max, s.details.air_temperature_min].filter(Number.isFinite) : [],
      };
    }).filter(x => x.bil && x.t + x.bil * KLST > Date.now());
  }

  function dagar(r) {
    const m = new Map();
    for (const x of r) m.set(x.dagur, [...(m.get(x.dagur) || []), x]);
    return [...m.values()].map(v => {
      const h = v.flatMap(x => [x.hiti, ...x.mork]);
      return {
        v, d: new Date(v[0].t), max: Math.max(...h), min: Math.min(...h), urkoma: v.reduce((a, x) => a + x.urkoma, 0),
        vindur: v.reduce((a, x) => x.hradi > a.hradi ? x : a),
        takn: [0, 1, 2, 3].map(p => {
          const i = v.filter(x => Math.floor(x.klst / 6) === p);
          return i.length && (i[0].klst === p * 6 && i[0].takn6 || i[Math.floor(i.length / 2)].takn);
        }),
      };
    });
  }

  function dagheiti(d) {
    const munur = Math.floor(d / 864e5) - Math.floor(Date.now() / 864e5);
    return munur === 0 ? T("Í dag", "Today") : munur === 1 ? T("Á morgun", "Tomorrow") : DAG[d.getUTCDay()];
  }

  function teikna(stadur, s) {
    const r = lesa(s.gogn);
    if (!r.length) throw new Error("tóm spá");
    const n = r[0], sott = new Date(s.sott);
    return `<div class="v-nuna"><div class="v-adal">${takn(n.takn || n.takn6, 112)}<p><b>${hiti(n.hiti)}</b><span>${lysing(n.takn || n.takn6 || "")}</span></p></div>
      <dl><div><dt>${T("Vindur", "Wind")}</dt><dd>${vindur(n)}<small>${n.hradi < .3 ? T("logn", "calm") : T(`${att(n.att)}átt, ${vindheiti(n.hradi)}`, `from the ${att(n.att)}, ${vindheiti(n.hradi)}`)}</small></dd></div>
      ${Number.isFinite(n.finnst) ? `<div><dt>${T("Finnst eins og", "Feels like")}</dt><dd>${hiti(n.finnst)}</dd></div>` : ""}
      <div><dt>${T("Úrkoma", "Precipitation")}</dt><dd>${tala(n.urkoma, 1)} mm<small>${n.bil === 1 ? T("næstu klukkustund", "next hour") : T("næstu sex stundir", "next six hours")}</small></dd></div>
      <div><dt>${T("Raki", "Humidity")}</dt><dd>${tala(n.raki)}%</dd></div><div><dt>${T("Loftþrýstingur", "Air pressure")}</dt><dd>${tala(n.thrystingur)} hPa</dd></div></dl></div>
      <h2>${T("Næstu dagar", "Coming days")}</h2>
      <div class="v-dagar"><div class="v-lina v-haus" aria-hidden="true"><span></span><span class="v-takn">${TIMABIL.map(t => `<span>${t}</span>`).join("")}</span><span>${T("Hiti", "Temperature")}</span><span>${T("Úrkoma", "Precipitation")}</span><span>${T("Mesti vindur", "Strongest wind")}</span></div>
      ${dagar(r).map(d => `<details><summary class="v-lina"><span class="v-dagur"><b>${dagheiti(d.d)}</b>${dagsetning(d.d)}</span>
        <span class="v-takn">${d.takn.map((t, i) => `<span><small>${TIMABIL[i]}</small>${takn(t, 44)}</span>`).join("")}</span>
        <span class="v-hiti">${hiti(d.max)} / ${hiti(d.min)}</span><span class="v-urkoma" data-heiti="${T("Úrkoma", "Precipitation")}: ">${urkoma(d.urkoma)}</span><span>${vindur(d.vindur)}</span></summary>
        <table><thead><tr>${T(["Kl.", "Veður", "Hiti", "Finnst eins og", "Úrkoma", "Vindur"], ["Time", "Weather", "Temp.", "Feels like", "Precip.", "Wind"]).map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${d.v.map(x => `<tr><td>${tvo(x.klst)}${x.bil > 1 ? `–${tvo(x.klst + x.bil)}` : ""}</td><td>${takn(x.takn, 32)}</td><td>${hiti(x.hiti)}</td><td>${Number.isFinite(x.finnst) ? hiti(x.finnst) : "–"}</td><td>${urkoma(x.urkoma)}</td><td>${vindur(x)} <small>${att(x.att)}</small></td></tr>`).join("")}</tbody></table></details>`).join("")}</div>
      <p class="v-heimild">${s.gamalt ? `<b>${T("Ekki náðist í nýja spá. Þetta er síðasta spá sem var sótt.", "A new forecast could not be loaded. This is the last one retrieved.")}</b> ` : ""}<b>${stadur[1]}:</b> ${T("Spá sótt", "Forecast retrieved")} ${dagsetning(sott)} ${T("kl.", "at")} ${tvo(sott.getUTCHours())}:${tvo(sott.getUTCMinutes())}. ${T("Byggt á gögnum frá", "Based on data from")} <a href="https://www.met.no/en">${T("norsku veðurstofunni (MET Norway)", "MET Norway")}</a>, ${T("sem einnig birtast á", "also shown on")} <a href="https://www.yr.no/en">yr.no</a>, ${T("með leyfinu", "licensed under")} <a href="https://creativecommons.org/licenses/by/4.0/deed.${T("is", "en")}">CC BY 4.0</a>. ${T("Samantekt og þýðing er okkar. Vafrinn þinn sækir spána beint þangað.", "The summary is ours. Your browser retrieves the forecast directly from them.")}</p>`;
  }

  // Skilmálar: ekki má sækja sömu spá aftur fyrr en hún rennur út.
  const minni = { les: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, skrifa: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* fullt eða lokað */ } } };
  const iVinnslu = {};
  async function spa([id, , lat, lon]) {
    const lykill = `skeytid-vedur-${id}`, g = minni.les(lykill);
    if (g && g.rennur > Date.now()) return g;
    try {
      const svar = await (iVinnslu[id] ||= fetch(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${lat}&lon=${lon}`).then(async s => {
        if (!s.ok) throw new Error(s.status);
        const nytt = { gogn: await s.json(), sott: Date.now(), rennur: Math.max(Date.parse(s.headers.get("expires")) || 0, Date.now() + KLST / 2) };
        minni.skrifa(lykill, nytt);
        return nytt;
      }).finally(() => { delete iVinnslu[id]; }));
      return svar;
    } catch (villa) {
      if (g && Date.now() - g.sott < 24 * KLST) return { ...g, gamalt: true };
      throw villa;
    }
  }

  const finna = id => allir.find(s => s[0] === id);
  let valinn = finna(new URLSearchParams(location.search).get("stadur")) || finna(minni.les("skeytid-stadur")) || allir[0];
  H.insertAdjacentHTML("beforeend", `<label class="v-val"><span>${T("Spá fyrir", "Forecast for")}</span> <select aria-label="${T("Veldu stað", "Choose a place")}">${STADIR.map(([svaedi, v]) => `<optgroup label="${T(svaedi, SVAEDI_EN[svaedi])}">${v.map(s => `<option value="${s[0]}"${s === valinn ? " selected" : ""}>${s[1]}</option>`).join("")}</optgroup>`).join("")}</select></label><div class="v-spa" aria-live="polite"></div>`);
  const val = H.querySelector("select"), reitur = H.querySelector(".v-spa");
  async function syna() {
    const s = valinn;
    reitur.setAttribute("aria-busy", "true");
    if (!reitur.children.length) reitur.innerHTML = `<p class="tomt">${T("Sæki veðurspá…", "Loading forecast…")}</p>`;
    let html;
    try { html = teikna(s, await spa(s)); } catch { html = `<p class="tomt">${T(`Ekki náðist í veðurspána fyrir ${s[1]}. Reyndu aftur eftir smástund.`, `The forecast for ${s[1]} could not be loaded. Please try again shortly.`)}</p>`; }
    if (s !== valinn) return;
    reitur.innerHTML = html;
    reitur.removeAttribute("aria-busy");
  }
  val.addEventListener("change", () => {
    valinn = finna(val.value);
    minni.skrifa("skeytid-stadur", valinn[0]);
    const u = new URL(location.href);
    u.searchParams.set("stadur", valinn[0]);
    history.replaceState(null, "", u);
    syna();
  });
  let teiknad = Date.now();
  document.addEventListener("visibilitychange", () => { if (H.isConnected && !document.hidden && Date.now() - teiknad > KLST / 2) { teiknad = Date.now(); syna(); } });
  syna();
})();

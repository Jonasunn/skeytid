// Íslandskort með veðurtáknum og tímalínu á síðunni Veður. Gögn: MET Norway, CC BY 4.0,
// sótt af GitHub á um 15 mínútna fresti (.github/saekja-vedur.mjs) svo lesendur þurfi ekki að sækja spá fyrir hvern stað.
// Tímasettar keyrslur á GitHub geta tafist um margar klukkustundir. Sé spáin eldri en 90 mínútna er hún því sótt beint frá MET Norway.
// Táknin í vedur/kort/ eru þau sömu og í vedur/ nema tungl og rigning eru ljósari, svo þau sjáist á dökku landinu.
(() => {
  const H = document.getElementById("vedurkort");
  if (!H) return;
  const EN = window.MAL === "en", T = (is, en) => EN ? en : is;
  const KLST = 36e5, FALDIR = ["selfoss", "myvatn", "holmavik", "nyidalur"]; // komast ekki fyrir í síma
  const HNIKA = { reykjavik: -2, selfoss: .5, vestmannaeyjar: 1.6, isafjordur: 1.6, patreksfjordur: 1, myvatn: 1.4 }; // of nálægt hvort öðru, % af breidd kortsins
  const DAG = T("sunnudagur mánudagur þriðjudagur miðvikudagur fimmtudagur föstudagur laugardagur", "Sunday Monday Tuesday Wednesday Thursday Friday Saturday").split(" ");
  const MAN = T("janúar febrúar mars apríl maí júní júlí ágúst september október nóvember desember", "January February March April May June July August September October November December").split(" ");
  const tvo = n => String(n).padStart(2, "0");
  const e = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lysing = k => window.VEDURLYSING ? window.VEDURLYSING(k) : "";
  const dagur = t => Math.floor(t / 864e5);
  const dagheiti = t => { const m = dagur(t) - dagur(Date.now()); return m === 0 ? T("Í dag", "Today") : m === 1 ? T("Á morgun", "Tomorrow") : DAG[new Date(t).getUTCDay()]; };

  function teikna(g) {
    const nu = Date.now(), fyrsti = g.stadir[0].spa;
    const nuna = fyrsti.find(([t, bil]) => t <= nu && nu < t + bil * KLST);
    if (!nuna || nu - g.sott > 6 * KLST) throw new Error("gömul spá");
    // núna, svo á þriggja stunda fresti og loks sex stunda fresti, fjóra daga fram í tímann
    const skref = [nuna, ...fyrsti.filter(([t, bil]) => t > nuna[0] && t <= nu + 96 * KLST && (bil > 1 || new Date(t).getUTCHours() % 3 === 0))];
    const stadir = g.stadir.map(s => ({ ...s, vid: new Map(s.spa.map(x => [x[0], x])) }));
    const dagar = [];
    for (const [t] of skref) dagar.at(-1)?.d === dagur(t) ? dagar.at(-1).n++ : dagar.push({ d: dagur(t), t, n: 1, i: skref.findIndex(x => x[0] === t) });
    // miðja hnappsins á stikunni í þrepi i (hnappurinn er 16 px breiður)
    const hlutf = i => i / (skref.length - 1), stadsetning = i => `calc(8px + (100% - 16px) * ${hlutf(i).toFixed(4)})`;
    const sott = new Date(g.sott);
    H.innerHTML = `<div class="vk-rammi"><div class="vk-efst"><p class="vk-timi" id="vk-timi"></p><p class="vk-skyring">${T("Hiti í °C og vindur í m/s. Örin sýnir hvert vindurinn blæs.", "Temperature in °C, wind in m/s. The arrow shows where the wind is blowing.")}</p></div>
      <div class="vk-kort"><img class="vk-land" src="vedur/island.svg?6" alt="">${stadir.map(s => `<span class="vk-stadur${FALDIR.includes(s.id) ? " vk-stor" : ""}" style="left:${(((s.l + 24.8) * 50 + 15) / 6.1).toFixed(2)}%;top:${(((66.75 - s.b) * 118 + 20) / 4.8).toFixed(2)}%;margin-left:${HNIKA[s.id] || 0}%"><img alt=""><span class="vk-midi"><b></b><span class="vk-vindur"><i aria-hidden="true">↓</i><b></b></span><small>${e(s.nafn)}</small></span></span>`).join("")}</div>
      <div class="vk-lina"><input type="range" min="0" max="${skref.length - 1}" value="0" step="1" aria-label="${T("Tími spár", "Forecast time")}"><div class="vk-klst" aria-hidden="true">${skref.map(([t], i) => { const k = new Date(t).getUTCHours(); return `<span data-i="${i}"${i && k % 12 === 0 ? "" : ' class="vk-auka"'} style="left:${stadsetning(i)}">${tvo(k)}</span>`; }).join("")}</div><div class="vk-dagar" aria-hidden="true">${dagar.map((d, n) => `<span style="left:${stadsetning(d.i)};width:calc((100% - 16px) * ${(hlutf(dagar[n + 1]?.i ?? skref.length - 1) - hlutf(d.i)).toFixed(4)})">${d.n > 2 ? dagheiti(d.t) : ""}</span>`).join("")}</div></div>
      </div><p class="v-heimild">${T("Spá sótt kl.", "Forecast retrieved at")} ${tvo(sott.getUTCHours())}:${tvo(sott.getUTCMinutes())}. ${T("Byggt á gögnum frá", "Based on data from")} <a href="https://www.met.no/en">${T("norsku veðurstofunni (MET Norway)", "MET Norway")}</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.${T("is", "en")}">CC BY 4.0</a>.</p>`;
    const stika = H.querySelector("input"), reitir = [...H.querySelectorAll(".vk-stadur")], klst = [...H.querySelectorAll(".vk-klst span")];
    function syna() {
      const i = +stika.value, [t, bil] = skref[i], d = new Date(t), k = d.getUTCHours();
      const texti = i ? `${dagheiti(t)}, ${d.getUTCDate()}${T(".", "")} ${MAN[d.getUTCMonth()]}, ${T("kl. ", "")}${bil > 1 ? `${tvo(k)}–${tvo(k + bil)}` : `${tvo(k)}:00`}` : T("Núna", "Now");
      H.querySelector(".vk-timi").textContent = texti;
      stika.setAttribute("aria-valuetext", texti);
      klst.forEach((x, n) => {
        const kl = tvo(new Date(skref[n][0]).getUTCHours());
        x.classList.toggle("vk-valin", n === i);
        x.textContent = n !== i ? kl : n ? `${kl}:00` : T("Núna", "Now");
      });
      stadir.forEach((s, n) => {
        const x = s.vid.get(t), r = reitir[n], h = x && Math.round(x[2]);
        r.hidden = !x || !/^[a-z_]+$/.test(x[3]);
        if (r.hidden) return;
        const m = r.querySelector("img"), b = r.querySelector("b"), v = r.querySelector(".vk-vindur");
        m.src = `vedur/kort/${x[3]}.svg`;
        m.alt = lysing(x[3]);
        v.hidden = !Number.isFinite(x[4]);
        const hradi = Math.round(x[4]), logn = !hradi || !Number.isFinite(x[5]);
        v.querySelector("b").textContent = hradi;
        v.querySelector("i").hidden = logn;
        v.querySelector("i").style.transform = `rotate(${logn ? 0 : Math.round(x[5])}deg)`;
        r.title = `${s.nafn}: ${lysing(x[3])}${v.hidden ? "" : `, ${T("vindur", "wind")} ${hradi} m/s`}`;
        b.textContent = `${h < 0 ? "−" : ""}${Math.abs(h)}°`;
        b.className = h < 0 ? "frost" : "hlyindi";
      });
    }
    stika.addEventListener("input", syna);
    H.querySelector(".vk-klst").addEventListener("click", a => { if (a.target.dataset.i) { stika.value = a.target.dataset.i; syna(); } });
    syna();
    // sækja öll táknin strax svo þau blikki ekki þegar stikan er dregin
    for (const k of new Set(stadir.flatMap(s => skref.map(([t]) => s.vid.get(t)?.[3])).filter(Boolean))) new Image().src = `vedur/kort/${k}.svg`;
  }
  async function beint(g) {
    const LYKILL = "skeytid-kort-2", nu = Date.now();
    try { const m = JSON.parse(localStorage.getItem(LYKILL)); if (m.rennur > nu && m.sott > g.sott - KLST) return m; } catch { /* ekkert geymt */ }
    const stadir = [...g.stadir], rod = stadir.map((_, i) => i);
    // fjórar sóknir í einu; sama snið og í .github/saekja-vedur.mjs
    await Promise.all([1, 2, 3, 4].map(async () => {
      for (let i; (i = rod.shift()) !== undefined;) {
        const { id, nafn, b, l } = stadir[i];
        const s = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${b}&lon=${l}`, { signal: AbortSignal.timeout(15000) });
        if (!s.ok) throw new Error(s.status);
        const r = (await s.json()).properties.timeseries;
        stadir[i] = { id, nafn, b, l, spa: r.flatMap((x, n) => {
          const t = Date.parse(x.time), bil = n + 1 < r.length && Date.parse(r[n + 1].time) - t === KLST ? 1 : 6, v = bil === 1 ? x.data.next_1_hours : x.data.next_6_hours, d = x.data.instant.details;
          return v && t < nu + 102 * KLST ? [[t, bil, d.air_temperature, v.summary.symbol_code, d.wind_speed, d.wind_from_direction]] : [];
        }) };
      }
    }));
    const nytt = { sott: nu, rennur: nu + KLST, stadir };
    try { localStorage.setItem(LYKILL, JSON.stringify(nytt)); } catch { /* fullt eða lokað */ }
    return nytt;
  }
  fetch(`${window.VEDURGOGN}kort.json`, { signal: AbortSignal.timeout(15000) }).then(s => { if (!s.ok) throw new Error(s.status); return s.json(); })
    .then(g => Date.now() - g.sott > 1.5 * KLST || !(g.stadir[0].spa[0]?.length > 5) ? beint(g).catch(() => g) : g).then(teikna)
    .catch(() => { H.innerHTML = `<p class="vv-engin">${T("Ekki náðist í kortið. Spá fyrir einstaka staði er hér fyrir neðan.", "The map could not be loaded. Forecasts for individual places are below.")}</p>`; });
})();

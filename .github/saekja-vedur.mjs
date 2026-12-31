// Keyrt á GitHub: sækir viðvaranir, spá fyrir Íslandskortið og færð á vegum og skrifar í möppuna sem gefin er upp.
// Vefurinn les útkomuna af greininni „vedurgogn“. Notkun: node saekja-vedur.mjs <mappa með eldri gögnum>
import fs from "node:fs";
const MAPPA = process.argv[2] || ".", KLST = 36e5, nu = Date.now();
const UA = process.env.VEDUR_UA || "news-site-weather/1.0";
// [auðkenni, heiti, breidd, lengd]
const STADIR = [
  ["reykjavik", "Reykjavík", 64.146, -21.9422], ["selfoss", "Selfoss", 63.9368, -21.0035], ["stykkisholmur", "Stykkishólmur", 65.0743, -22.7303],
  ["patreksfjordur", "Patreksfjörður", 65.5973, -24.0009], ["isafjordur", "Ísafjörður", 66.0727, -23.1194], ["holmavik", "Hólmavík", 65.7065, -21.6692],
  ["blonduos", "Blönduós", 65.6601, -20.281], ["akureyri", "Akureyri", 65.6826, -18.0913], ["myvatn", "Mývatn", 65.6416, -16.91],
  ["raufarhofn", "Raufarhöfn", 66.453, -15.9509], ["egilsstadir", "Egilsstaðir", 65.262, -14.4035], ["hofn", "Höfn", 64.2533, -15.208],
  ["klaustur", "Klaustur", 63.7931, -18.0419], ["vestmannaeyjar", "Vestmannaeyjar", 63.4401, -20.2786], ["hveravellir", "Hveravellir", 64.8667, -19.5667], ["nyidalur", "Nýidalur", 64.7333, -18.0667],
];
const lesa = n => { try { return JSON.parse(fs.readFileSync(`${MAPPA}/${n}`, "utf8")); } catch { return null; } };
const skrifa = (n, v) => fs.writeFileSync(`${MAPPA}/${n}`, JSON.stringify(v));
const saekja = (u, h = {}) => fetch(u, { headers: { "User-Agent": UA, ...h }, signal: AbortSignal.timeout(20000) });

async function vidvaranir() {
  const s = await saekja("https://feeds.meteoalarm.org/api/v1/warnings/feeds-iceland");
  if (!s.ok) throw new Error(`Meteoalarm svaraði ${s.status}`);
  const { warnings } = await s.json();
  if (!Array.isArray(warnings)) throw new Error("Meteoalarm: óvænt snið");
  const allar = warnings.map(w => w.alert).filter(a => a.status === "Actual");
  const urelt = new Set(allar.flatMap(a => String(a.references || "").split(/\s+/).map(r => r.split(",")[1])));
  // sama snið og hjá Veðurstofunni, svo vefurinn lesi bæði eins
  const v = allar.filter(a => a.msgType !== "Cancel" && !urelt.has(a.identifier)).flatMap(a => {
    const i = a.info.find(x => /^is/i.test(x.language)) || a.info[0], n = a.info.find(x => /^en/i.test(x.language));
    if (Date.parse(i.expires) <= nu) return [];
    return i.area.map(o => ({
      identifier: a.identifier, msgtype: a.msgType, severity: i.severity, event_is: i.event, headline_is: i.headline, description_is: i.description,
      event_en: n?.event, headline_en: n?.headline, description_en: n?.description,
      onset: i.onset || i.effective, expires: i.expires, parameter: Object.fromEntries((i.parameter || []).map(p => [p.valueName, [p.value]])),
      geocode_is: { [o.areaDesc]: (o.geocode || []).map(g => g.value) }, polygon: o.polygon || [],
    }));
  });
  skrifa("vidvaranir.json", { sott: nu, v });
  console.log(`Viðvaranir: ${v.length}`);
}

async function spa() {
  const eldri = lesa("kort.json");
  const medVindi = g => g?.spa?.[0]?.length > 5; // eldra snið var án vinds
  if (eldri && eldri.rennur > nu && eldri.stadir.every(medVindi)) return console.log("Spáin er enn í gildi, ekkert sótt.");
  let rennur = nu + KLST / 2;
  const stadir = [];
  for (const [id, nafn, b, l] of STADIR) {
    const g = eldri?.stadir.find(x => x.id === id);
    const s = await saekja(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${b}&lon=${l}`, g?.breytt && medVindi(g) ? { "If-Modified-Since": g.breytt } : {});
    rennur = Math.max(rennur, Date.parse(s.headers.get("expires")) || 0);
    if (s.status === 304) stadir.push(g);
    else if (!s.ok) throw new Error(`MET Norway svaraði ${s.status} fyrir ${nafn}`);
    else {
      const r = (await s.json()).properties.timeseries;
      // [tími, klukkustundir sem táknið nær yfir, hiti, tákn, vindhraði í m/s, vindátt í gráðum]
      const spa = r.flatMap((x, i) => {
        const t = Date.parse(x.time), bil = i + 1 < r.length && Date.parse(r[i + 1].time) - t === KLST ? 1 : 6, n = bil === 1 ? x.data.next_1_hours : x.data.next_6_hours, d = x.data.instant.details;
        return n && t < nu + 102 * KLST ? [[t, bil, d.air_temperature, n.summary.symbol_code, d.wind_speed, d.wind_from_direction]] : [];
      });
      stadir.push({ id, nafn, b, l, breytt: s.headers.get("last-modified"), spa });
    }
    await new Promise(q => setTimeout(q, 200));
  }
  skrifa("kort.json", { sott: nu, rennur, stadir });
  console.log(`Spá: ${stadir.length} staðir`);
}

// Færð frá Vegagerðinni (CC BY 4.0) fyrir visit.html; þjónustan leyfir ekki sókn beint úr vafra
async function faerd() {
  const s = await saekja("https://gagnaveita.vegagerdin.is/api/faerd2017_1");
  if (!s.ok) throw new Error(`Vegagerðin svaraði ${s.status}`);
  const g = await s.json();
  if (!Array.isArray(g) || g.length < 300 || !g.every(x => x.IdButur && x.AstandYfirbord)) throw new Error("Vegagerðin: óvænt snið");
  // [heiti, ástand, viðbót, enska]
  skrifa("faerd.json", { sott: nu, kaflar: Object.fromEntries(g.map(x => [x.IdButur, [x.FulltNafnButs, x.AstandYfirbord, x.AstandVidbotaruppl, x.AstandLysingEn]])) });
  console.log(`Færð: ${g.length} vegkaflar`);
}

// eitt má ekki stöðva annað; mislukkuð sókn skilur eldri skrá eftir með sínum tíma
const u = await Promise.allSettled([vidvaranir(), spa(), faerd()]);
for (const x of u) if (x.status === "rejected") console.log(`::warning::${x.reason.message}`);
if (u.every(x => x.status === "rejected")) process.exit(1);

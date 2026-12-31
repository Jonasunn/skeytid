// Keyrt á GitHub: spyr Cloudflare hvaða fréttir eru mest lesnar og skrifar mest-lesid.json í möppuna sem gefin er upp.
// Skráin er opinber og í henni er aðeins röðin, engar tölur. Notkun: node saekja-lestur.mjs <mappa>
import fs from "node:fs";
const LYKILL = (process.env.CLOUDFLARE_LYKILL || "").trim(), API = process.env.LESTUR_API || "https://api.cloudflare.com/client/v4/graphql";
// auðkenni, ekki leyndarmál (sömu og í vidbot/src/umferd.rs)
const REIKNINGUR = "9eeb06fb2ecb7e41ba80dacdb1aaf5a6", VEFUR = "e46de0ae0db44a95ad5a14be46d49da4";
const KLST = 36e5, MINNST = 1, MEST = 12;
// vandi er skráður sem viðvörun en fellir ekki keyrsluna, annars sendir GitHub tölvupóst í hvert sinn
const haetta = t => { console.log(`::warning::${t}`); process.exit(0); };
if (!LYKILL) haetta("Leyndarmálið CLOUDFLARE_LYKILL vantar. Mest lesið er ekki sótt.");

const nu = Date.now(), t = ms => new Date(ms).toISOString().replace(/\.\d+Z$/, "Z");
const sia = klst => ({ AND: [{ datetime_geq: t(nu - klst * KLST), datetime_leq: t(nu) }, { siteTag_in: [VEFUR] }, { bot: 0 }] });
const S = "rumPageloadEventsAdaptiveGroups", TEG = "AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject";
const query = `query Skeytid($accountTag: string, $d: ${TEG}, $v: ${TEG}) { viewer { accounts(filter: {accountTag: $accountTag}) { ${["d", "v"].map(n => `${n}: ${S}(filter: $${n}, limit: 500, orderBy: [count_DESC]) { count dimensions { a: requestPath } }`).join(" ")} } } }`;
let a;
try {
  const s = await fetch(API, { method: "POST", headers: { Authorization: `Bearer ${LYKILL}`, "Content-Type": "application/json" }, body: JSON.stringify({ query, variables: { accountTag: REIKNINGUR, d: sia(24), v: sia(24 * 7) } }), signal: AbortSignal.timeout(30000) });
  const j = await s.json().catch(() => null);
  a = j?.data?.viewer?.accounts?.[0];
  if (!s.ok || j?.errors?.length || !Array.isArray(a?.d) || !Array.isArray(a?.v)) haetta(`Cloudflare svaraði ${s.status}: ${j?.errors?.[0]?.message || "óvænt snið eða enginn aðgangur"}`);
} catch (e) { haetta(`Ekki náðist í Cloudflare: ${e.message}`); }

// íslensk og ensk útgáfa sömu fréttar teljast saman
const rada = l => {
  const m = new Map();
  for (const x of l) {
    const id = /^\/(?:frett|en)\/([a-z0-9-]+)(?:\.html)?$/.exec(x.dimensions?.a || "")?.[1];
    if (id) m.set(id, (m.get(id) || 0) + x.count);
  }
  return [...m].filter(x => x[1] >= MINNST).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).map(x => x[0]);
};
// síðasti sólarhringur ræður; vikan fyllir upp í ef fáar fréttir voru lesnar
const v = [...new Set([...rada(a.d), ...rada(a.v)])].slice(0, MEST);
fs.writeFileSync(`${process.argv[2] || "."}/mest-lesid.json`, JSON.stringify({ sott: nu, v }));
console.log(`Mest lesið: ${v.length} fréttir`);

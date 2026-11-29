// KÖZPONTI KONFIGURÁCIÓ – az árak, csomagok, funkciók, GYIK és demóadatok itt módosíthatók.
window.CONFIG = {
  BRAND: "Webműhely",
  FORM_WEBHOOK_URL: "", // ← ide jön a webhook / API végpont. Üresen szimulált beküldés fut.
  PRIORITY_PRICE: 269000, // a veszteség-kalkulátor megtérülési számításához
  packages: [
    { id: "alap", name: "Alap", sub: "Digitális Névjegy", setup: 149000, monthly: 14900,
      option: "Alap csomag (149 000 Ft)" },
    { id: "ajanlott", name: "0–24 Ügyfélszerző", sub: "Ajánlott", setup: 269000, monthly: 24900, featured: true,
      option: "0–24 Ügyfélszerző csomag (269 000 Ft) — Ajánlott" },
    { id: "premium", name: "Prémium", sub: "Automatizált Gépezet", setup: 420000, monthly: 39900,
      option: "Prémium csomag (420 000 Ft)" }
  ],
  freeSampleOption: "Ingyenes 2 perces minta kérése",
  // [funkció, [Alap, Ajánlott, Prémium]]
  features: [
    ["1 aloldalas, konverzióra optimalizált landing oldal", [1, 1, 1]],
    ["Kattintható azonnali telefonhívás", [1, 1, 1]],
    ["Ajánlatkérő űrlap azonnali e-mail értesítéssel", [1, 1, 1]],
    ["Google Cégprofil alapbeállítása", [1, 1, 1]],
    ["Tárhely, domain, SSL és napi biztonsági mentés", [1, 1, 1]],
    ["Teljes értékesítési oldal (Google-vélemények, garanciák, GYIK)", [0, 1, 1]],
    ["Interaktív 3 lépéses irányár-kalkulátor", [0, 1, 1]],
    ["Online időpontfoglaló naptár, Google Naptár szinkronnal", [0, 1, 1]],
    ["Azonnali ügyfél-adatlap értesítés (e-mail, opcionálisan SMS)", [0, 1, 1]],
    ["Google Cégprofil teljes optimalizálása, értékelés-QR kóddal", [0, 1, 1]],
    ["Havi 1 óra módosítás és havi riport", [0, 1, 0]],
    ["Szolgáltatásonként és településenként bontott aloldalak (helyi SEO)", [0, 0, 1]],
    ["Automatikus e-mail és SMS emlékeztető (24 és 2 órával előtte)", [0, 0, 1]],
    ["Online előlegfizetés (Barion vagy Stripe)", [0, 0, 1]],
    ["Automatikus számlázás (Számlázz.hu vagy Billingo)", [0, 0, 1]],
    ["Aktív Google Cégprofil menedzsment, havi posztokkal", [0, 0, 1]],
    ["Korlátlan kisebb módosítás és részletes konverziós riport", [0, 0, 1]]
  ],
  steps: [
    ["10 perces adatbekérés", "Kitöltesz egy rövid kérdőívet a szolgáltatásaidról, irányáraidról és a szabad idősávjaidról."],
    ["7 munkanapos kivitelezés", "Megírjuk az értékesítési szövegeket, felépítjük az oldalt, bekötjük az időpontfoglalót, a Google-profilodat és az értesítéseket."],
    ["0–24-es automata ügyfélszerzés", "Az érdeklődők látják az irányárakat és lefoglalják az időpontot, te pedig kész adatlapot kapsz minden megrendelőről."]
  ],
  industries: [
    ["Épületgépészet és szakipar", "klímaszerelők, villanyszerelők, fűtésszerelők", "Terepen, létrán állva nem veszik el a sürgős telepítési és karbantartási megkeresés."],
    ["Autóipar", "autószervizek, gumiszervizek, autókozmetikák", "Szezonális csúcsidőszakban is automatikusan telik meg a beállási naptár."],
    ["Egészségügy és szépségipar", "fogászatok, magánrendelők, esztétikai szalonok", "A páciensek este, munkaidő után is tudnak konzultációs időpontot foglalni."],
    ["Személyes szolgáltatások", "magánedzők, gyógytornászok, masszőrök", "Óra közbeni telefoncsörgés nélkül, automatikus emlékeztetőkkel működő naptár."]
  ],
  faq: [
    ["Mi történik, ha már van meglévő weboldalam?", "Nem kell kidobni a meglévőt: a 0–24-es foglaló- és kalkulátorrendszert aldomainre is beköthetjük, vagy lecseréljük a régi, nem konvertáló oldalt egy ügyfélszerző felületre."],
    ["Nekem kell megírnom a szövegeket és összeraknom a képeket?", "Nem. A 10 perces kérdőív válaszai alapján minden értékesítési szöveget mi írunk meg, és ha nincs saját fotód, jogtiszta iparági referenciafotókat biztosítunk."],
    ["Miért van havi üzemeltetési díj?", "A havi díj fedezi a gyors szerverinfrastruktúrát, a biztonsági mentéseket, a foglalási naptár és a Google Cégprofil folyamatos működését, valamint a havi tartalommódosításokat."],
    ["Milyen gyorsan készül el a rendszer?", "A bekérő kérdőív kitöltésétől és az 50%-os előleg beérkezésétől számított 7 munkanapon belül élőben átadjuk."],
    ["Mi van, ha nem tetszik vagy nem válik be?", "Nincs hűségidő, a havi díjat bármikor lemondhatod, az elkészült weboldalt és domaint pedig átadjuk neked."]
  ],
  marquee: {
    row1: ["Amikor te dolgozol, az oldal ügyfelet szerez", "Minden fel nem vett hívás egy elvesztett megrendelés", "Havi 5–15 új megrendelés telefonálgatás nélkül", "Éjjel 2-kor is időpontot foglalnak nálad", "Kész ügyfél-adatlap minden megrendelőről", "7 munkanap alatt élesben"],
    row2: ["Nincs hűségidő", "50% fizetés csak kész átadáskor", "Felmondáskor az oldal és a domain átadásra kerül", "Google Cégprofil teljes optimalizálás", "Azonnali e-mail és SMS értesítés", "Dupla foglalás elleni védelem", "Google Naptár szinkron", "Automatikus emlékeztetők a meg nem jelenések ellen"]
  },
  industryOptions: ["Klíma / Épületgépészet", "Autószerviz / Gumiszerviz", "Fogászat / Magánrendelő", "Szépségipar / Egészségmegőrzés", "Egyéb helyi szolgáltatás"],
  timeOptions: ["Délelőtt (9–12)", "Délután (12–16)", "Késő délután (16–19)"],
  // /demo (demo.html) iparági adatok; az ?ipar= paraméterrel választható
  demo: {
    klima: { title: "Klímaszerelés", services: [
      ["Új telepítés", [[75000, 90000], [140000, 170000], [200000, 250000]]],
      ["Karbantartás / tisztítás", [[15000, 20000], [28000, 36000], [40000, 55000]]],
      ["Hibajavítás", [[12000, 35000], [20000, 55000], [30000, 80000]]],
      ["Helyszíni felmérés", [[0, 0], [0, 0], [0, 0]]]
    ], unit: "klíma" },
    auto: { title: "Autószerviz", services: [
      ["Olajcsere és szűrők", [[24000, 38000], [24000, 38000], [24000, 38000]]],
      ["Műszaki vizsga felkészítés", [[18000, 30000], [18000, 30000], [18000, 30000]]],
      ["Fék- és futóműjavítás", [[35000, 90000], [60000, 150000], [90000, 220000]]],
      ["Hibakeresés, diagnosztika", [[0, 0], [0, 0], [0, 0]]]
    ], unit: "munkafolyamat" }
  }
};
// KÖZPONTI KONFIGURÁCIÓ – az árak, csomagok, funkciók, GYIK és demóadatok itt módosíthatók.
window.CONFIG = {
  BRAND: "OnlineVevő",
  FORM_WEBHOOK_URL: "https://script.google.com/macros/s/AKfycbyamfxH4uZ7I-e_MRo28RVmeaD8ETZ2RtSQDg08yCD-3X_Hj4I6hvdFEssm1l3_Fz21/exec", // ← ide jön a webhook / API végpont. Üresen szimulált beküldés fut.
  PRIORITY_PRICE: 229000, // a veszteség-kalkulátor megtérülési számításához
  packages: [
    {
      id: "alap",
      name: "Alap",
      sub: "Digitális Névjegy",
      setup: 149000,
      monthly: 9900,
      option: "Alap csomag (149 000 Ft + 9 900 Ft/hó)"
    },
    {
      id: "ajanlott",
      name: "0–24 Ügyfélszerző",
      sub: "Ajánlott",
      setup: 229000,
      monthly: 14900,
      featured: true,
      option: "0–24 Ügyfélszerző csomag (229 000 Ft + 14 900 Ft/hó) — Ajánlott"
    },
    {
      id: "premium",
      name: "Prémium",
      sub: "Kulcsrakész Piacvezető",
      setup: 349000,
      monthly: 24900,
      option: "Prémium csomag (349 000 Ft + 24 900 Ft/hó)"
    }
  ],
  freeSampleOption: "Ingyenes 2 perces minta kérése",
  // [funkció, [Alap, Ajánlott, Prémium]]
  features: [
    ["Mobilbarát, konverzióra optimalizált landing oldal", [1, 1, 1]],
    ["Kattintható azonnali telefonhívás és gyors visszahívás-kérő űrlap", [1, 1, 1]],
    ["Azonnali e-mail értesítés minden beérkező érdeklődőről", [1, 1, 1]],
    ["Tárhely, domain, SSL és napi biztonsági mentés", [1, 1, 1]],
    ["Teljes értékesítési oldal (folyamatábra, ügyfélvélemények, GYIK)", [0, 1, 1]],
    ["Interaktív 3 lépéses irányár-kalkulátor", [0, 1, 1]],
    ["0–24 online időpontfoglaló naptár, Google Naptár szinkronnal", [0, 1, 1]],
    ["Azonnali strukturált ügyfél-adatlap értesítés (e-mail és SMS)", [0, 1, 1]],
    ["Helyi SEO beállítás a fő városra / kerületre + havi 1 óra módosítás", [0, 1, 1]],
    ["Márkázott portál (Előtte–Utána referencia-galéria, csomag-összehasonlító, élő Telítettség-jelző)", [0, 0, 1]],
    ["Automatikus visszatérő karbantartás- / kontroll-emlékeztető + kétirányú ügyfél-SMS (havi 100 db)", [0, 0, 1]],
    ["Évi 3x szezonális vagy kampány alapú átállítás (aktuális kiemelt szolgáltatásokra hangolva)", [0, 0, 1]],
    ["Google Cégprofil rendbetétele + értékelésgyűjtő + 5–8 környező település SEO aloldala", [0, 0, 1]],
    ["Offline arculati csomag: 100 db QR-kódos névjegykártya + 100 db QR-kódos szerviz-/eszközmatrica + 2 db mágneses autómatrica", [0, 0, 1]],
    ["15 perces interjú alapú kulcsrakész szövegírás + info@ céges e-mail", [0, 0, 1]]
  ],
  steps: [
    ["10 perces adatbekérés", "Kitöltesz egy rövid kérdőívet a szolgáltatásaidról, irányáraidról és a szabad idősávjaidról."],
    ["7 munkanapos kivitelezés", "Megírjuk az értékesítési szövegeket, felépítjük az oldalt, bekötjük az időpontfoglalót és az azonnali értesítéseket."],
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
    ["Nekem kell megírnom a szövegeket és összeraknom a képeket?", "Nem. A rövid egyeztetés alapján minden értékesítési szöveget mi írunk meg, és ha nincs saját fotód, jogtiszta iparági referenciafotókat biztosítunk."],
    ["Miért van havi üzemeltetési díj?", "A havi díj fedezi a gyors szerverinfrastruktúrát, a napi biztonsági mentéseket, az időpontfoglaló naptár és az értesítések folyamatos működését, valamint a Prémium csomagnál a havi 100 db SMS-t és az évi 3x szezonális átállítást."],
    ["Milyen gyorsan készül el a rendszer?", "Az Alap csomag 4–5, az Ajánlott csomag 7, a Prémium csomag pedig (a nyomdai arculati elemekkel együtt) 10 munkanapon belül élőben átadásra kerül."],
    ["Mi van, ha nem tetszik vagy nem válik be?", "Nincs hűségidő, a havi díjat bármikor lemondhatod, az elkészült weboldalt és domaint pedig átadjuk neked."]
  ],
  marquee: {
    row1: ["Amikor te dolgozol, az oldal ügyfelet szerez", "Minden fel nem vett hívás egy elvesztett megrendelés", "Havi 5–15 új megrendelés telefonálgatás nélkül", "Éjjel 2-kor is időpontot foglalnak nálad", "Kész ügyfél-adatlap minden megrendelőről", "7 munkanap alatt élesben"],
    row2: ["Nincs hűségidő", "50% fizetés csak kész átadáskor", "Felmondáskor az oldal és a domain átadásra kerül", "Azonnali e-mail és SMS értesítés", "Dupla foglalás elleni védelem", "Google Naptár szinkron", "Automatikus emlékeztetők a meg nem jelenések ellen"]
  },
  industryOptions: ["Épületgépészet / Szakipar", "Autószerviz / Gumiszerviz", "Fogászat / Magánrendelő", "Szépségipar / Egészségmegőrzés", "Egyéb helyi szolgáltatás"],
  timeOptions: ["Délelőtt (9–12)", "Délután (12–16)", "Késő délután (16–19)"]
};
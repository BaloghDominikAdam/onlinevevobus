// Demóoldal iparági adatai. Új iparág: új kulcs ide, majd /demo/?ipar=kulcs
window.DEMO = {
  klima: { title: "Klímaszerelés", unit: "klíma", services: [
    ["Új telepítés", [[75000, 90000], [140000, 170000], [200000, 250000]]],
    ["Karbantartás / tisztítás", [[15000, 20000], [28000, 36000], [40000, 55000]]],
    ["Hibajavítás", [[12000, 35000], [20000, 55000], [30000, 80000]]],
    ["Helyszíni felmérés", [[0, 0], [0, 0], [0, 0]]]
  ] },
  auto: { title: "Autószerviz", unit: "munkafolyamat", services: [
    ["Olajcsere és szűrők", [[24000, 38000], [24000, 38000], [24000, 38000]]],
    ["Műszaki vizsga felkészítés", [[18000, 30000], [18000, 30000], [18000, 30000]]],
    ["Fék- és futóműjavítás", [[35000, 90000], [60000, 150000], [90000, 220000]]],
    ["Hibakeresés, diagnosztika", [[0, 0], [0, 0], [0, 0]]]
  ] }
};
// Generates src/data/cities.ts: the Indonesian cities offered in the prayer-time
// location picker, bundled so choosing a city works offline.
// Coordinates come from GeoNames (CC BY 4.0) through the `all-the-cities` package,
// which is only needed here:
//   npm install --no-save all-the-cities && node scripts/build-cities.mjs
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const source = require(process.argv[2] ?? "all-the-cities").filter((c) => c.country === "ID");

const WIB = "Asia/Jakarta";
const WITA = "Asia/Makassar";
const WIT = "Asia/Jayapura";

/**
 * [province, time zone, GeoNames admin code, cities].
 *   "Label=GeoNames name"  where the two differ
 *   "Label@code"           filed under another admin code in GeoNames
 *   "Label#lat/lng"        missing from the package; position given by hand
 */
const PROVINCES = [
  ["Aceh", WIB, "01", "Banda Aceh, Lhokseumawe, Langsa, Sabang, Meulaboh, Bireuen=Bireun, Sigli, Takengon, Singkil, Sinabang"],
  ["Sumatera Utara", WIB, "26", "Medan, Binjai, Pematangsiantar, Tebing Tinggi=Tebingtinggi, Tanjungbalai, Kisaran, Rantauprapat, Padangsidimpuan=Padangsidempuan, Sibolga, Kabanjahe, Gunungsitoli"],
  ["Sumatera Barat", WIB, "24", "Padang, Bukittinggi, Payakumbuh, Pariaman, Solok, Sijunjung"],
  ["Riau", WIB, "37", "Pekanbaru, Dumai, Tembilahan, Rengat, Siak=Siak Sri Indrapura, Selatpanjang=Selat Panjang"],
  ["Kepulauan Riau", WIB, "40", "Tanjungpinang=Tanjung Pinang, Batam@37, Ranai"],
  ["Jambi", WIB, "05", "Jambi=Jambi City, Sungai Penuh, Kuala Tungkal, Sarolangun"],
  ["Sumatera Selatan", WIB, "32", "Palembang, Lubuklinggau, Prabumulih, Pagar Alam, Baturaja, Lahat"],
  ["Bengkulu", WIB, "03", "Bengkulu, Curup, Manna, Mukomuko"],
  ["Lampung", WIB, "15", "Bandar Lampung, Metro, Kotabumi, Pringsewu"],
  ["Bangka Belitung", WIB, "35", "Pangkalpinang, Sungailiat, Tanjung Pandan, Muntok"],
  ["DKI Jakarta", WIB, "04", "Jakarta, Kepulauan Seribu=Pulau Pramuka"],
  ["Banten", WIB, "33", "Tangerang, Tangerang Selatan=South Tangerang, Serang, Rangkasbitung, Pandeglang"],
  ["Jawa Barat", WIB, "30", "Bandung, Bekasi, Depok, Bogor, Cimahi, Sukabumi, Tasikmalaya, Cirebon, Purwakarta, Sumedang, Garut, Karawang, Cianjur, Indramayu, Kuningan, Majalengka, Ciamis, Banjar#-7.3707/108.5342, Subang#-6.5694/107.7606"],
  ["Jawa Tengah", WIB, "07", "Semarang, Surakarta, Pekalongan, Tegal, Purwokerto, Salatiga, Magelang, Kudus, Pati, Klaten, Pemalang, Batang#-6.9061/109.7317, Cilacap, Kebumen, Purworejo, Wonosobo, Temanggung, Boyolali, Sragen, Wonogiri, Demak, Jepara, Rembang, Blora, Purwodadi, Kendal, Brebes, Ungaran"],
  ["DI Yogyakarta", WIB, "10", "Yogyakarta, Sleman, Bantul, Wonosari"],
  ["Jawa Timur", WIB, "08", "Surabaya, Malang, Kediri, Madiun, Jember, Probolinggo, Pasuruan, Blitar, Mojokerto, Batu, Sidoarjo, Gresik, Lamongan, Tuban, Bojonegoro, Ngawi#-7.4039/111.4461, Magetan, Ponorogo, Pacitan, Trenggalek, Tulungagung, Jombang, Nganjuk, Lumajang, Bondowoso, Situbondo, Banyuwangi, Bangkalan, Sampang, Pamekasan, Sumenep"],
  ["Bali", WITA, "02", "Denpasar, Singaraja, Tabanan, Negara, Ubud, Amlapura"],
  ["Nusa Tenggara Barat", WITA, "17", "Mataram, Praya, Sumbawa Besar, Dompu, Bima"],
  ["Nusa Tenggara Timur", WITA, "18", "Kupang, Labuan Bajo, Ruteng, Ende, Maumere, Waingapu, Atambua, Soe"],
  ["Kalimantan Barat", WIB, "11", "Pontianak, Singkawang, Sintang, Sekadau"],
  ["Kalimantan Tengah", WIB, "13", "Palangka Raya=Palangkaraya, Sampit, Pangkalan Bun=Pangkalanbuun, Kuala Kapuas=Kualakapuas"],
  ["Kalimantan Selatan", WITA, "12", "Banjarmasin, Martapura, Barabai, Amuntai, Tanjung"],
  ["Kalimantan Timur", WITA, "14", "Samarinda, Balikpapan, Bontang, Sangatta, Penajam"],
  ["Kalimantan Utara", WITA, "42", "Tarakan, Tanjung Selor, Malinau"],
  ["Sulawesi Utara", WITA, "31", "Manado, Tomohon, Tondano, Bitung"],
  ["Gorontalo", WITA, "34", "Gorontalo, Limboto, Marisa"],
  ["Sulawesi Tengah", WITA, "21", "Palu, Luwuk, Poso, Tolitoli"],
  ["Sulawesi Barat", WITA, "41", "Mamuju, Majene, Polewali"],
  ["Sulawesi Selatan", WITA, "38", "Makassar, Parepare, Palopo, Watampone, Sengkang, Sinjai, Rantepao, Maros"],
  ["Sulawesi Tenggara", WITA, "22", "Kendari, Baubau#-5.4667/122.6333, Kolaka, Raha"],
  ["Maluku", WIT, "28", "Ambon, Tual, Namlea"],
  ["Maluku Utara", WIT, "29", "Ternate, Sofifi, Tobelo, Labuha"],
  ["Papua & sekitarnya", WIT, "36", "Jayapura, Nabire, Biak, Wamena, Serui, Merauke#-8.4932/140.4018, Timika#-4.5285/136.887"],
  ["Papua Barat & sekitarnya", WIT, "39", "Sorong, Manokwari, Fakfak@36, Kaimana"],
];

/**
 * Highland cities. Kemenag's schedule puts Terbit 4 minutes earlier and Maghrib
 * 4 minutes later here than sea level would give (checked against its October
 * 2026 schedule for every city in the list).
 */
const HIGHLAND_MINUTES = 4;
const HIGHLAND = new Set(
  "Bandung, Batu, Bogor, Bukittinggi, Cimahi, Curup, Garut, Kabanjahe, Kuningan, Pagar Alam, Rantepao, Ruteng, Salatiga, Soe, Sukabumi, Sungai Penuh, Takengon, Temanggung, Tomohon, Tondano, Wamena, Wonosobo".split(", ")
);

const missing = [];
const rows = [];
for (const [province, tz, adminCode, list] of PROVINCES) {
  for (const entry of list.split(",").map((s) => s.trim())) {
    const [manualLabel, position] = entry.split("#");
    if (position) {
      const [lat, lng] = position.split("/").map(Number);
      rows.push([manualLabel, province, lat, lng, tz]);
      continue;
    }
    const [spec, code = adminCode] = entry.split("@");
    const [label, name = label] = spec.split("=");
    const matches = source.filter((c) => c.adminCode === code && c.name.toLowerCase() === name.toLowerCase());
    const hit = matches.sort((a, b) => b.population - a.population)[0];
    if (!hit) {
      const near = source.filter((c) => (c.name + " " + c.altName).toLowerCase().includes(name.toLowerCase()));
      missing.push(`${province}: ${name}  (candidates: ${near.map((c) => `${c.name}@${c.adminCode}`).join(", ") || "none"})`);
      continue;
    }
    const [lng, lat] = hit.loc.coordinates;
    rows.push([label, province, Number(lat.toFixed(4)), Number(lng.toFixed(4)), tz]);
  }
}
if (missing.length) {
  console.error("Not found in GeoNames:\n  " + missing.join("\n  "));
  process.exit(1);
}
for (const row of rows) if (HIGHLAND.has(row[0])) row.push(HIGHLAND_MINUTES);
rows.sort((a, b) => a[0].localeCompare(b[0], "id"));

const file = `// AUTO-GENERATED by scripts/build-cities.mjs — do not edit by hand.
// Coordinates: GeoNames (https://www.geonames.org), CC BY 4.0.
export type IndonesianTimeZone = "${WIB}" | "${WITA}" | "${WIT}";

/** [city, province, latitude, longitude, time zone, altitude correction in minutes] */
export const CITY_ROWS: readonly (readonly [string, string, number, number, IndonesianTimeZone, number?])[] = [
${rows.map((r) => `  ${JSON.stringify(r)},`).join("\n")}
];
`;
writeFileSync(new URL("../src/data/cities.ts", import.meta.url), file);
console.log(`Wrote ${rows.length} cities`);

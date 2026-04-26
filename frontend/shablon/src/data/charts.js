export const MONTHS = [
  "Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun",
  "Iyul", "Avgust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr",
];

export const LINE_DATA = MONTHS.map((m, i) => ({
  month: m,
  ijobiy: 120 + Math.round(Math.sin(i * 0.6) * 60),
  salbiy: 140 + Math.round(Math.cos(i * 0.5) * 60),
}));

export const PIE_DATA = [
  { name: "Sayyor Ijobiy",  value: 15, color: "#22C55E", colorLight: "#86EFAC", colorDark: "#15803D" },
  { name: "Kameral Salbiy", value: 35, color: "#F97316", colorLight: "#FDBA74", colorDark: "#C2410C" },
  { name: "Sayyor Salbiy",  value: 15, color: "#E11D48", colorLight: "#FB7185", colorDark: "#9F1239" },
  { name: "Kameral Ijobiy", value: 35, color: "#14B8A6", colorLight: "#5EEAD4", colorDark: "#0F766E" },
];

export const REGS = [
  { name: "Qoraqalpog'iston Resp.", s: 77.3,  i: 77.3,  sa: 77.3,  sum: 77.3 },
  { name: "Andijon",                s: 70.6,  i: 70.6,  sa: 70.6,  sum: 70.6 },
  { name: "Buxoro",                 s: 130.7, i: 130.7, sa: 130.7, sum: 130.7 },
  { name: "Jizzax",                 s: 9.6,   i: 9.6,   sa: 9.6,   sum: 9.6 },
  { name: "Qashqadaryo",            s: 11.3,  i: 11.3,  sa: 11.3,  sum: 11.3 },
  { name: "Navoiy",                 s: 10.8,  i: 10.8,  sa: 10.8,  sum: 10.8 },
  { name: "Namangan",               s: 16.4,  i: 16.4,  sa: 16.4,  sum: 16.4 },
  { name: "Samarqand",              s: 39.4,  i: 39.4,  sa: 39.4,  sum: 39.4 },
  { name: "Surxondaryo",            s: 178.3, i: 178.3, sa: 178.3, sum: 178.3 },
  { name: "Sirdaryo",               s: 63.3,  i: 63.3,  sa: 63.3,  sum: 63.3 },
  { name: "Toshkent shahri",        s: 318.6, i: 318.6, sa: 318.6, sum: 318.6 },
];

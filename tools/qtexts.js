// Liest die zusammengefügten Fragendaten (stdin) und gibt {id: Fragetext} als JSON aus (für den KI-Schiedsrichter im Worker)
const vm = require("vm");
const code = require("fs").readFileSync(0, "utf8") + `
;globalThis.__o = [];
for (const name of ["RAW", "RAW_NEU", "DE_K", "DE_N2", "DE_N3_1", "DE_N3_2", "DE_N3_3", "DE_N3_4", "DE_N3_5", "DE_N3_6", "DE_N3_7", "DE_N4_1", "DE_N4_2", "EU_Q", "EU_K", "EU_N2", "EU_N3_1", "EU_N3_2", "EU_N3_3", "EU_N3_4", "EU_N3_5", "EU_N4_1", "EU_N4_2", "EU_N4_3", "EU_N4_4"]) {
  try { const arr = eval(name); if (Array.isArray(arr)) arr.forEach(q => globalThis.__o.push([q[0], q[1]])); } catch (e) {}
}`;
const g = {}; vm.createContext(g); vm.runInContext(code, g);
process.stdout.write(JSON.stringify(Object.fromEntries(g.__o)));

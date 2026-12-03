import fs from "node:fs";
import { REMOVALS } from "./removals.mjs";
let removed = 0, emptied = 0;
for (const d of REMOVALS) {
  const p = `data/${d.match.instance}.json`;
  if (!fs.existsSync(p)) { console.log(`MISS instance ${d.match.instance}`); continue; }
  const inst = JSON.parse(fs.readFileSync(p, "utf8"));
  const hit = r => r.method === d.match.method && (d.match.energy == null || Math.abs(r.energy - d.match.energy) < 1e-9);
  const n = inst.rows.filter(hit).length;
  if (n !== 1) { console.log(`MISS ${n} rows match ${d.match.instance} "${d.match.method}"`); continue; }
  inst.rows = inst.rows.filter(r => !hit(r));
  removed++;
  // An instance whose only rows are held is not in the table, as an instance whose rows were all
  // relabelled away is not (apply_relabels.mjs); a held row brings it back when it lands.
  if (!inst.rows.length && !inst.spectrum?.length) { fs.rmSync(p); emptied++; continue; }
  fs.writeFileSync(p, JSON.stringify(inst, null, 2) + "\n");
}
console.log(`removed ${removed} of ${REMOVALS.length} rows listed in scripts/removals.mjs${emptied ? `; ${emptied} instances left with no row are not in the table` : ""}`);

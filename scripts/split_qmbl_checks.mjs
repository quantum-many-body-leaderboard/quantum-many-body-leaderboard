// QMBL's own exact energies (`computed_by: "qmbl"`, computed before 2026-11-24) leave the table for
// data/_checks.json, a record of checks that is not ranked (RULES.md 8.2, 2026-12-01). The
// validator has already compared every row with them, which is what they are kept for: a
// published energy below the ground state of its instance shows up there. collect() does not read
// the file, so no best value, figure or count includes them; site.mjs lists them on their
// instance's page under QMBL's own checks.
import fs from "node:fs";
import path from "node:path";

const out = [];
for (const m of fs.readdirSync("data").sort()) {
  const dir = path.join("data", m);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const f of fs.readdirSync(dir).sort()) {
    const p = path.join(dir, f);
    const inst = JSON.parse(fs.readFileSync(p, "utf8"));
    const own = inst.rows.filter(r => r.computed_by === "qmbl");
    if (!own.length) continue;
    inst.rows = inst.rows.filter(r => r.computed_by !== "qmbl");
    if (!inst.rows.length) throw new Error(`${inst.instance_id}: only QMBL's own rows; it would be left empty`);
    fs.writeFileSync(p, JSON.stringify(inst, null, 2) + "\n");
    for (const row of own) out.push({ instance_id: inst.instance_id, row });
  }
}
fs.writeFileSync("data/_checks.json", JSON.stringify(out, null, 2) + "\n");
console.log(`QMBL's own exact rows: ${out.length} moved from the table to data/_checks.json (not ranked)`);

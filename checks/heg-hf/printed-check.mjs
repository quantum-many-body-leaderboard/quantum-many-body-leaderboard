// hf.mjs against the Hartree-Fock energies its sources print, for the 14-electron simple-cubic cell
// at the Gamma point (RULES.md 5, 12.3, 2026-12-01). QMBL's Hartree-Fock energy only converts a
// printed correlation energy to a total; this records how closely it reproduces the printed ones.
//
// - Spencer & Thom's data archive (doi:10.5281/zenodo.33883, NECI output files) prints the energy
//   of the plane-wave determinant, <D0|H|D0>, total for the cell and without the Madelung term:
//   compared with N (kinetic + exchange) of hf.mjs.
// - Cassella et al., Phys. Rev. Lett. 130, 036401 (2023), Supplemental Material Table IV, print
//   E_HF of the same cell, total and with the Madelung term: compared with N E_HF of hf.mjs.
//
//   node checks/heg-hf/printed-check.mjs   (prints one line per value and the largest difference)
import { execFileSync } from "node:child_process";

const ARCHIVE = "Spencer & Thom, doi:10.5281/zenodo.33883, data_dump/output_files/";
const D0 = [ // [rs, printed <D0|H|D0>, file:line in the archive]
  [0.1, "1548.38578672612", "table2/table_data/0.6639/x2n14iE25n1Mnw500kia1kt100mu/neci.out:1206 (RS 0.1 at line 58)"],
  [0.2, "381.873389649038", "fig8/E36/rs0.2/neci.out:2081"],
  [0.5, "58.5926749682501", "fig8/E36/rs0.5/neci.out:2081"],
  [1, "13.6035573355642", "fig8/E36/rs1/neci.out:2083"],
  [2, "2.87858363064189", "fig8/E16/rs2/neci.out:745"],
  [3, "1.04723463439677", "fig8/E13/rs3/neci.out:637"],
  [5, "0.209866643343103", "fig8/E16/rs5/neci.out:745"],
];
const CASSELLA = [[0.5, "48.368516"], [1, "8.491476"], [2, "0.322545"], [5, "-0.812549"]];

const N = 14;
const hf = rs => JSON.parse(execFileSync("node", [new URL("./hf.mjs", import.meta.url).pathname, "3", "sc", "7", "7", String(rs)], { encoding: "utf8" }));
let maxD0 = 0, maxC = 0;
for (const [rs, s, where] of D0) {
  const h = hf(rs), ours = N * (h.kinetic_per_electron + h.exchange_per_electron), d = ours - +s;
  maxD0 = Math.max(maxD0, Math.abs(d));
  console.log(`rs ${rs}: <D0|H|D0> printed ${s}, hf.mjs ${ours.toFixed(11)}, difference ${d.toExponential(2)} (${ARCHIVE}${where})`);
}
for (const [rs, s] of CASSELLA) {
  const ours = N * hf(rs).E_HF_per_electron, d = ours - +s;
  maxC = Math.max(maxC, Math.abs(d));
  console.log(`rs ${rs}: E_HF printed ${s} (Cassella et al., SM Table IV), hf.mjs ${ours.toFixed(7)}, difference ${d.toExponential(2)}`);
}
console.log(`largest difference: ${maxD0.toExponential(2)} Ha against the archive, ${maxC.toExponential(2)} Ha against Cassella et al. (totals for 14 electrons)`);

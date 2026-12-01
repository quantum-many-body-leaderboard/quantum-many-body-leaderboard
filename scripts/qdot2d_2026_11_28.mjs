// Generator of passes/rows/sweep-rows-2026-11-28-qdot2d.json: the first rows of track 5, the
// two-dimensional harmonic quantum dots (RULES.md 16, 2026-11-11; SWEEP.md, 2026-11-28).
//
// - Nordhagen, Kim, Fore, Lovato & Hjorth-Jensen, Front. Phys. 11, 1061580 (2023), arXiv:2210.00365.
//   Table I: N = 2 to 90 at ω = 0.1, 0.28, 0.5 and 1.0, the paper's own VMC columns RBM, RBM+PJ,
//   Slater-Jastrow and 'Ref.' (the reference ansatz); Sec. III.D: N = 30, ω = 0.5 with sorted inputs.
// - Perez Fadon, Cassella, Sutterud & Foulkes, J. Chem. Phys. 162, 154305 (2025), arXiv:2410.01652.
//   Table I: the unpolarized (S_z = 0) FermiNet energies, N = 2 to 20 at ω = 0.28, 0.5 and 1.0.
// - Freitas, Abreu & Vitiello, Phys. Rev. B 112, 165109 (2025), arXiv:2411.02257. Tables II and III
//   at ħω = 0.28 E*_H: the harmonic-oscillator trial function and the paper's NN-VMC, N = 6 to 30.
//
// Every row is closed-shell with N_up = N_dn = N/2: arXiv:2210.00365 assumes 'the total spin of the
// system to be zero', arXiv:2410.01652 Table I is 'unpolarized (S_z = 0)', and arXiv:2411.02257
// builds its trial state from two N/2 x N/2 determinants (Eq. 3). None fixes the angular momentum L.
//
// Not here (SWEEP.md, 2026-11-28): the quoted columns (DMC, CCSD(T), PIMC, CCSD, IM-SRG and Taut's
// semi-analytical N = 2 values) wait for their primaries; ω = 1/6 waits for an id at a
// non-terminating ω (added 2026-11-29, scripts/qdot2d_2026_11_29.mjs); arXiv:2411.02257's NN-VMC value at N = 30 is printed as 123.9372(1) in Table III
// and as 123.9469(2) in the text of both versions; the spin-polarized tables of arXiv:2410.01652
// (Table III, in units of ħω at log10 λ) and arXiv:2603.02346 and the C = 4 dot of arXiv:2601.06939
// wait for the same id ruling.
//
// Numbers are read from the committed text (sources/<id>.txt) as printed; the script stops unless
// it finds each printed string on its cited line (± 5). It fixes only the instance, the printed error
// bar and the method string. Table I of arXiv:2210.00365 is read row by row from its text lines.
//
// usage: node scripts/qdot2d_2026_11_28.mjs   (writes the pass file; the build applies it)
import fs from "node:fs";

const OUT = "passes/rows/sweep-rows-2026-11-28-qdot2d.json";
const REF = {
  "2210.00365": { pr: true, ref: "Nordhagen, Kim, Fore, Lovato & Hjorth-Jensen, Efficient solutions of fermionic systems using artificial neural networks, Front. Phys. 11, 1061580 (2023), doi:10.3389/fphy.2023.1061580, arXiv:2210.00365" },
  "2410.01652": { pr: true, ref: "Perez Fadon, Cassella, Sutterud & Foulkes, Interaction-induced symmetry breaking in circular quantum dots, J. Chem. Phys. 162, 154305 (2025), doi:10.1063/5.0256827, arXiv:2410.01652" },
  "2411.02257": { pr: true, ref: "Freitas, Abreu & Vitiello, Neural network based nodal structure optimization for interacting fermionic systems, Phys. Rev. B 112, 165109 (2025), doi:10.1103/x6cj-b6lj, arXiv:2411.02257" },
};
const JOURNAL = "journal version read 2026-11-28 (publisher PDF), the same digits";
const VERSION = {
  "2210.00365": `version read: arXiv text (sources/2210.00365.txt); ${JOURNAL}: Front. Phys. 11, 1061580 (2023), Table 2`,
  "2410.01652": "version read: arXiv v1 text (sources/2410.01652.txt); journal version read 2026-11-29 (publisher PDF), the same digits: J. Chem. Phys. 162, 154305 (2025), Table I",
  "2411.02257": `version read: arXiv text (sources/2411.02257.txt); ${JOURNAL}: Phys. Rev. B 112, 165109 (2025), Tables I and II`,
};
const CONV = {
  "2210.00365": "Eq. (4): H = 1/2 sum_i [ -nabla_i^2 + ω^2 r_i^2 + sum_{j≠i} 1/r_ij ] (the bracket encloses the pair sum, PDF p. 3), the instance's Hamiltonian; 'natural units' (ref. [15]); Table I caption: 'The energy is given in Hartree units, and the numbers in parenthesis are the statistical uncertainties in the last digit'; total energies, no conversion.",
  "2410.01652": "Eq. (4): H = sum_i (-ħ^2/2m nabla_i^2 + 1/2 m ω^2 r_i^2) + sum_{i<j} e^2/(4πε0 |r_i - r_j|), a 2D circular dot without field; Table I caption: 'NNVMC energies of unpolarized (S_z = 0) quantum dots ... All energies are expressed in Hartrees', ω in Hartree; total energies, no conversion.",
  "2411.02257": "Eq. (2): H = -1/2 sum nabla^2 + 1/(2λ^2) sum r^2 + sum 1/r_pq in effective Hartree E*_H, λ = E*_H/ħω, 'we chose ħω = 0.28 E*_H' (so the trap is 1/2 ω^2 r^2 at ω = 0.28); Tables II and III: 'Total energies for QDs with N electrons ... in units of E*_H'; no conversion.",
};

const fmt = w => String(+w);
const inst = (N, w) => ({ id: `QDot2D/harmonic_${N}_O_${N / 2}_${N / 2}_w${fmt(w)}`, model: "QDot2D", lattice: "harmonic", n_sites: N, boundary: "O", params: { omega: +w, N_up: N / 2, N_dn: N / 2 } });

// [source, N, ω, txt line, as printed, method, where, extra]
const R = [];

// arXiv:2210.00365 Table I: 'N ω RBM RBM+PJ Slater-Jastrow Ref. DMC (Ref. [22]) Semi-analytical (Ref. [23])'.
// The first four numbers of a line are the paper's own; DMC is quoted (held), the semi-analytical
// column prints no error bar and is quoted too. Sec. IV: 'the number of hidden nodes was set to 6 ...
// For ω = 1.0, we used H = 12 hidden nodes'.
{
  const L = fs.readFileSync("sources/2210.00365.txt", "utf8").split("\n");
  const COLS = [["RBM", "RBM"], ["RBM+PJ", "RBM+PJ"], ["Slater-Jastrow", "Slater-Jastrow"], ["Ref.", "reference ansatz"]];
  let N = null, n = 0;
  for (let k = 895; k <= 939; k++) {
    const m = L[k - 1].match(/^\s+(?:(\d+)\s+)?(0\.1|1\/6|0\.28|0\.5|1\.0)\s+(.*)$/);
    if (!m) continue;
    if (m[1]) N = +m[1];
    if (m[2] === "1/6") continue; // waits for an id at a non-terminating ω
    const cells = m[3].match(/\d+\.\d+\(\d+\)/g);
    if (!cells || cells.length < 4) throw new Error(`2210.00365 line ${k}: ${cells?.length} cells`);
    COLS.forEach(([col, name], c) => {
      n++;
      // At N = 2, ω = 1.0 the RBM+PJ 2.999587(5) and Slater-Jastrow 2.99936(1) cells lie below the exact 3
      // the same table prints (Ref. [23]); held until the exact row landed, they carry a below-exact defect
      // (scripts/defects.mjs, ruled 2026-11-29). The reference ansatz is Eq. (6), one variational width α
      // (α = 1 is the RBM's initial state, Sec. IV); at N = 2 its five cells lie below the ansatz's own
      // minimum and carry a below-ansatz-minimum defect (ruled 2026-12-01).
      const H = m[2] === "1.0" ? 12 : 6, rbm = /^RBM/.test(name);
      R.push(["2210.00365", N, m[2], k, cells[c], rbm ? `${name}, H = ${H} hidden nodes` : name === "reference ansatz" ? "Slater determinant (reference ansatz, variational Gaussian width α)" : "Slater-Jastrow (Padé-Jastrow)",
        `Table I, row N = ${N}, ω = ${m[2]}, column ${col}`, {}]);
    });
  }
  if (n !== 144) throw new Error(`2210.00365 Table I: ${n} cells, expected 144 (9 sizes x 4 ω x 4 columns)`);
}
R.push(["2210.00365", 30, "0.5", 463, "187.311(1)", "RBM+PJ, H = 6 hidden nodes, sorted inputs", "Sec. III.D text: 'the RBM+PJ ansatz found the ground state energy of a system with N = 30 electrons and ω = 0.5 to be 187.311(1)' with sorted network inputs", {}]);

// arXiv:2410.01652 Table I (lines 364-374): 'N ω FermiNet CCSD(T) DMC'; CCSD(T) and DMC are quoted from its Ref. 28.
for (const [N, w, line, v] of [[2, "0.5", 364, "1.659 768(5)"], [2, "1.0", 365, "3.000 00(2)"], [6, "0.28", 366, "7.597 44(5)"], [6, "0.5", 367, "11.781 3(1)"],
  [6, "1.0", 368, "20.154 8(1)"], [12, "0.28", 369, "25.626 34(8)"], [12, "0.5", 370, "39.146 7(1)"], [12, "1.0", 371, "65.684 6(2)"],
  [20, "0.28", 372, "61.910 3(2)"], [20, "0.5", 373, "93.852 6(3)"], [20, "1.0", 374, "155.849 2(4)"]])
  R.push(["2410.01652", N, w, line, v, "FermiNet", `Table I, row N = ${N}, ω = ${w}, column FermiNet`, {}]);

// arXiv:2411.02257 Table II (line 212, E_HO) and Table III (line 224, 'This work'), ħω = 0.28 E*_H.
// Text, lines 221-223: 'For systems with N ≥ 12 electrons, typical hyperparameter values are ... 4 neural
// network layers, a width of 128 for the one-electron stream, a width of 32 for the two-electron stream,
// and 8 determinants'; 'typical', so the method string names the network only.
for (const [N, v] of [[6, "8.070(1)"], [12, "26.670(1)"], [20, "63.817(6)"], [30, "127.14(3)"]])
  R.push(["2411.02257", N, "0.28", 212, v, "Slater determinant of harmonic-oscillator orbitals (variational frequency)", `Table II, row E_HO, column N = ${N}`, {}]);
for (const [N, v] of [[6, "7.59703(9)"], [12, "25.62599(6)"], [20, "61.9073(1)"]])
  R.push(["2411.02257", N, "0.28", 224, v, "NN-VMC (FermiNet-type, KFAC)", `Table III, row 'This work', column N = ${N}`, {}]);

// --- conversion --------------------------------------------------------------------------
const clean = s => s.replace(/[−–]/g, "-").replace(/[\s  ]+/g, "");
const lines = {};
const out = [];
for (const [a, N, w, at0, printed, method, where, extra] of R) {
  const L = (lines[a] ??= fs.readFileSync(`sources/${a}.txt`, "utf8").split("\n"));
  const want = clean(printed);
  const at = [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5].map(d => at0 + d).find(k => clean(L[k - 1] ?? "").includes(want));
  if (at == null) throw new Error(`${a}: '${printed}' not found at line ${at0}`);
  const m = want.match(/^(\d*\.(\d+))\((\d+)\)$/);
  if (!m) throw new Error(`cannot parse ${printed}`);
  const def = inst(N, w);
  out.push({
    instance_id: def.id, eps: +m[1], tol: +(0.5 * 10 ** -m[2].length).toPrecision(3),
    sigma_per_site: +(+m[3] * 10 ** -m[2].length).toPrecision(6), var_per_site: null,
    arxiv: a, peer_reviewed: REF[a].pr, origin: "own", bound_type: "variational", method,
    reference: REF[a].ref,
    evidence: [`${where}; sources/${a}.txt line ${at}`, extra.note, VERSION[a]].filter(Boolean).join("; "),
    convention_check: CONV[a], reported_as: printed, confidence: "high",
    verified_by: "single reading (2026-11-28)", variance_as_reported: null, defect: null, sampled: true,
    create: { model: def.model, lattice: def.lattice, n_sites: def.n_sites, boundary: def.boundary, params: def.params },
  });
}
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
console.log(`${out.length} rows on ${new Set(out.map(r => r.instance_id)).size} instances -> ${OUT}`);

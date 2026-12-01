// Generator of passes/rows/sweep-rows-2026-11-29-qdot2d.json: the track 5 rows held on 2026-11-28 for
// an id at a non-terminating ω (RULES.md 16.1; ruled 2026-11-29: ω to 6 significant digits in the id,
// the exact value in params).
//
// - Nordhagen, Kim, Fore, Lovato & Hjorth-Jensen, Front. Phys. 11, 1061580 (2023), arXiv:2210.00365.
//   Table I, N = 2 at ω = 1/6: the paper's own columns RBM, Slater-Jastrow and 'Ref.'.
// - Zaklama, Geier & Fu, arXiv:2603.02346. Table I (N = 6, 7, 8 at λ = 8 and 10), Table II (N = 10 at
//   λ = 1, 3, 5, 7) and the Fig. S2 caption (N = 7, λ = 1): the paper's own Fermi Sets, NN-SJ and HF
//   energies of 'N spin-polarized interacting electrons' at ω = 1 with Coulomb strength λ.
// - Dai & Soljačić, arXiv:2601.06939. Table I: two independently trained Psiformer minima of 'the
//   spin-polarized 2D quantum dot with six electrons' at coupling C = 4.
//
// Conversion (RULES.md 16.2): a source at trap ½ r² with Coulomb strength λ (or C) is the instance at
// ω = 1/λ² with every energy λ² times the instance's (lengths rescaled by λ), so `scale` is λ² and
// the loader divides. Both sources print that Hamiltonian (arXiv:2603.02346 Eqs. 12-13 with ω = 1;
// arXiv:2601.06939 Eq. 11). Every row is spin-polarized (N_up = N, N_dn = 0) or closed-shell; no
// source fixes L for these rows (the Fig. S2 single-system state finds |L| = 3 by itself).
//
// Not here (SWEEP.md, 2026-11-29): the RBM+PJ cell 0.666665(1) at N = 2, ω = 1/6, below the 2/3
// the same table prints, as at ω = 1.0; the quoted DMC [28] and FermiNet [29] columns of
// arXiv:2603.02346 Table I; the spin-polarized Table III of arXiv:2410.01652 (Table I of its JCP
// supplement), whose printed log10(λ) labels do not match its N = 2 energies (the energies labelled
// log10 λ = 0, 0.25, 0.5, 0.75, 1 are the two-electron triplet energies at λ = 0.1, 10^-0.5, 1,
// 10^0.5, 10).
//
// Numbers are read from the committed text (sources/<id>.txt) as printed; the script stops unless
// it finds each printed string on its cited line (± 5).
//
// usage: node scripts/qdot2d_2026_11_29.mjs   (writes the pass file; the build applies it)
import fs from "node:fs";

const OUT = "passes/rows/sweep-rows-2026-11-29-qdot2d.json";
const REF = {
  "2210.00365": { pr: true, ref: "Nordhagen, Kim, Fore, Lovato & Hjorth-Jensen, Efficient solutions of fermionic systems using artificial neural networks, Front. Phys. 11, 1061580 (2023), doi:10.3389/fphy.2023.1061580, arXiv:2210.00365" },
  "2603.02346": { pr: false, ref: "Zaklama, Geier & Fu, Large Electron Model: A Universal Ground State Predictor, arXiv:2603.02346" },
  "2601.06939": { pr: false, ref: "Dai & Soljačić, Essentially No Energy Barrier Between Independent Fermionic Neural Quantum State Minima, arXiv:2601.06939" },
};
const VERSION = {
  "2210.00365": "version read: arXiv text (sources/2210.00365.txt); journal version read 2026-11-28 (publisher PDF), the same digits: Front. Phys. 11, 1061580 (2023), Table 2",
  "2603.02346": "version read: arXiv v2 text (sources/2603.02346.txt); no journal version (arXiv listing, 2026-11-29)",
  "2601.06939": "version read: arXiv v1 text (sources/2601.06939.txt); no journal version (arXiv listing, 2026-11-29)",
};
const CONV = {
  "2210.00365": "Eq. (4): H = 1/2 sum_i [ -nabla_i^2 + ω^2 r_i^2 + sum_{j≠i} 1/r_ij ] (the bracket encloses the pair sum, PDF p. 3), the instance's Hamiltonian; 'natural units' (ref. [15]); Table I caption: 'The energy is given in Hartree units, and the numbers in parenthesis are the statistical uncertainties in the last digit'; total energies, no conversion.",
  "2603.02346": "Eqs. (12)-(13): H = -1/2 sum_i nabla_i^2 + 1/2 ω sum_i |r_i|^2 + λ sum_{i<j} 1/|r_i - r_j| in atomic units, 'In all calculations in this work, we set ω = 1'; 'N spin-polarized interacting electrons in d = 2'. With lengths rescaled by λ this is λ^2 times the instance's Hamiltonian at ω = 1/λ^2, so the printed total energy divided by λ^2 is the instance's (scale).",
  "2601.06939": "Eq. (11): H = -1/2 sum_i nabla_i^2 + sum_{i<j} C/|r_i - r_j| + 1/2 sum_i r_i^2 with 'coupling C = 4', 'the spin-polarized 2D quantum dot with six electrons'; Table I in Ha. With lengths rescaled by C this is C^2 = 16 times the instance's Hamiltonian at ω = 1/C^2 = 1/16, so the printed total energy divided by 16 is the instance's (scale).",
};

// RULES.md 16.1 (ruled 2026-11-29): ω to 6 significant digits in the id, trailing zeros dropped.
const fmt = w => String(+w.toPrecision(6));
const inst = (Nu, Nd, w) => ({ id: `QDot2D/harmonic_${Nu + Nd}_O_${Nu}_${Nd}_w${fmt(w)}`, model: "QDot2D", lattice: "harmonic", n_sites: Nu + Nd, boundary: "O", params: { omega: w, N_up: Nu, N_dn: Nd } });

// [source, N_up, N_dn, ω, scale, coupling, txt line, as printed, method, where, extra]
const R = [];

// arXiv:2210.00365 Table I, row 'N = 2, ω = 1/6' (the line after N = 2, ω = 0.1): RBM, RBM+PJ,
// Slater-Jastrow, Ref., then the semi-analytical 2/3. H = 6 hidden nodes below ω = 1.0 (Sec. IV).
{
  const L = fs.readFileSync("sources/2210.00365.txt", "utf8").split("\n");
  const k = L.findIndex((s, i) => i >= 894 && i < 939 && /^\s+1\/6\s/.test(s)) + 1;
  const cells = L[k - 1].match(/\d+\.\d+\(\d+\)/g);
  if (!k || cells?.length !== 4 || !/\s2\/3\s*$/.test(L[k - 1])) throw new Error(`2210.00365 ω = 1/6 row: line ${k}`);
  const where = col => `Table I, row N = 2, ω = 1/6, column ${col}`;
  R.push(["2210.00365", 1, 1, 1 / 6, 1, null, k, cells[0], "RBM, H = 6 hidden nodes", where("RBM"), {}]);
  // Held: RBM+PJ cells[1] = 0.666665(1) lies below the semi-analytical 2/3 of the same row.
  R.push(["2210.00365", 1, 1, 1 / 6, 1, null, k, cells[2], "Slater-Jastrow (Padé-Jastrow)", where("Slater-Jastrow"), {}]);
  R.push(["2210.00365", 1, 1, 1 / 6, 1, null, k, cells[3], "Slater determinant (reference ansatz, variational Gaussian width α)", where("Ref."), {}]);
}

// arXiv:2603.02346. Table I (lines 185-188): 'λ N Fermi Sets (Single Task) Fermi Sets (LEM) DMC [28]
// FermiNet [29]'; the last two are quoted (held). Text, lines 205-208: the model is optimised 'only on
// a few interaction strengths λ ∈ {0.0, 1.0, 2.0, 5.0, 8.0, 10.0}, and particle numbers N ∈ {6, 8, 10}'.
const LEM = "Fermi Sets (LEM foundation model, trained on λ ∈ {0, 1, 2, 5, 8, 10} and N ∈ {6, 8, 10})";
const SEEN = (N, lam) => [6, 8, 10].includes(N) && [0, 1, 2, 5, 8, 10].includes(lam);
for (const [lam, N, line, single, lem] of [[8, 6, 185, "60.374(3)", "60.3898(8)"], [10, 6, 186, "68.93981(6)", "68.942(1)"],
  [8, 7, 187, "80.50917(8)", "80.512(1)"], [8, 8, 188, "103.0421(1)", "103.043(3)"]]) {
  const where = col => `Table I, row λ = ${lam.toFixed(1)}, N = ${N}, column ${col}`;
  R.push(["2603.02346", N, 0, 1 / lam ** 2, lam ** 2, lam, line, single, "Fermi Sets (single task)", where("Fermi Sets (Single Task)"), {}]);
  R.push(["2603.02346", N, 0, 1 / lam ** 2, lam ** 2, lam, line, lem, LEM, where("Fermi Sets (LEM)"),
    { note: SEEN(N, lam) ? null : `N = ${N}, λ = ${lam} is outside the training set (predicted)` }]);
}
// Table II (lines 506-509), N = 10: 'λ training Fermi Sets (LEM) NN–SJ backflow NN–SJ HF'; no error bars printed.
// Caption: 'For the NN–SJ backflow, NN–SJ, and Hartree–Fock (HF) cases, energies are produced from
// calculations trained from scratch on a single system, using the same network size as the foundation model'.
for (const [lam, line, trained, cells] of [[1, 506, "yes", ["52.0397", "52.0559", "52.0796", "52.2161"]], [3, 507, "no", ["87.5655", "87.6543", "87.7070", "88.7643"]],
  [5, 508, "yes", ["116.9503", "117.6311", "117.8350", "120.4366"]], [7, 509, "no", ["142.9216", "143.3966", "143.8019", "149.3424"]]]) {
  const where = col => `Table II (N = 10), row λ = ${lam.toFixed(1)} (training: ${trained}), column ${col}`;
  [[LEM, "Fermi Sets (LEM)"], ["NN Slater-Jastrow backflow (single system)", "NN–SJ backflow"], ["NN Slater-Jastrow (single system)", "NN–SJ"], ["Hartree-Fock (single system)", "HF"]]
    .forEach(([method, col], c) => R.push(["2603.02346", 10, 0, 1 / lam ** 2, lam ** 2, lam, line, cells[c], method, where(col),
      { note: c === 0 && trained === "no" ? `λ = ${lam} is outside the training set (predicted)` : null }]));
}
// Fig. S2 caption (lines 699-707), N = 7, λ = 1.0: 'Right: Density of wavefunction optimized for the single
// N = 7, λ = 1.0 system (Single Fermi Sets optimization, no foundation model). The corresponding energy is 28.7929(1).'
R.push(["2603.02346", 7, 0, 1, 1, 1, 705, "28.7929(1)", "Fermi Sets (single task)", "Supplement, Fig. S2 caption, right panel (single-system optimisation, N = 7, λ = 1.0)",
  { note: "the caption states the state shows the sixfold density of the |L| = 3 representative; L is not imposed" }]);

// arXiv:2601.06939 Table I (lines 210-213): '⟨H⟩ Ha 40.81703(16) 40.81687(19)', 'var(H) = ⟨H^2⟩ - ⟨H⟩^2
// Ha^2 0.000210(28) 0.000296(72)'; Setup (line 231): 'two independent Psiformer models from random
// initializations, each having 1,586,182 real parameters'.
for (const [i, v, vr] of [[1, "40.81703(16)", "0.000210(28)"], [2, "40.81687(19)", "0.000296(72)"]])
  R.push(["2601.06939", 6, 0, 1 / 16, 16, 4, 212, v, `Psiformer (1,586,182 parameters), independent training ${i} of 2`, `Table I, row ⟨H⟩, column Minimum ${i}`,
    { variance: vr }]);

// --- conversion --------------------------------------------------------------------------
const clean = s => s.replace(/[−–]/g, "-").replace(/[\s  ]+/g, "");
const lines = {};
const out = [];
for (const [a, Nu, Nd, w, scale, lam, at0, printed, method, where, extra] of R) {
  const L = (lines[a] ??= fs.readFileSync(`sources/${a}.txt`, "utf8").split("\n"));
  const want = clean(printed);
  const at = [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5].map(d => at0 + d).find(k => clean(L[k - 1] ?? "").includes(want));
  if (at == null) throw new Error(`${a}: '${printed}' not found at line ${at0}`);
  const m = want.match(/^(\d*\.(\d+))(?:\((\d+)\))?$/);
  if (!m) throw new Error(`cannot parse ${printed}`);
  const def = inst(Nu, Nd, w), N = Nu + Nd;
  let variance = null;
  if (extra.variance) {
    if (!clean(L[at] ?? "").includes(clean(extra.variance))) throw new Error(`${a}: variance '${extra.variance}' not on line ${at + 1}`);
    variance = +extra.variance.replace(/\(\d+\)$/, "");
  }
  out.push({
    instance_id: def.id, eps: +m[1], tol: +(0.5 * 10 ** -m[2].length).toPrecision(3),
    sigma_per_site: m[3] == null ? null : +(+m[3] * 10 ** -m[2].length).toPrecision(6),
    // var(H) as printed, per electron (the loader multiplies by N and divides by scale^2)
    var_per_site: variance == null ? null : +(variance / N).toPrecision(8),
    ...(scale !== 1 ? { scale, source_couplings: { omega: 1, [a === "2601.06939" ? "C" : "lambda"]: lam } } : {}),
    arxiv: a, peer_reviewed: REF[a].pr, origin: "own", bound_type: "variational", method,
    reference: REF[a].ref,
    evidence: [`${where}; sources/${a}.txt line ${at}`, extra.note, m[3] == null ? "no error bar printed" : null,
      scale !== 1 ? `printed ${printed} Ha at ${a === "2601.06939" ? "C" : "λ"} = ${lam}, ω = 1, divided by ${scale}` : null, VERSION[a]].filter(Boolean).join("; "),
    convention_check: CONV[a], reported_as: printed, confidence: "high",
    verified_by: "single reading (2026-11-29)", variance_as_reported: extra.variance ? `var(H) = ${extra.variance} Ha^2 (Table I)` : null, defect: null, sampled: true,
    create: { model: def.model, lattice: def.lattice, n_sites: def.n_sites, boundary: def.boundary, params: def.params },
  });
}
if (out.length !== 30) throw new Error(`${out.length} rows, expected 30`);
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
console.log(`${out.length} rows on ${new Set(out.map(r => r.instance_id)).size} instances -> ${OUT}`);

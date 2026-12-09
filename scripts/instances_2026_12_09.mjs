// Generator of passes/rows/sweep-rows-2026-12-09-primaries.json: the rows of two primary tables QMBL
// already carries in part, on the sizes and couplings it had no instance for (DOI-only pass, VPN
// follow-up, ruled 2026-12-09: create the instances, after a full read of each primary).
//
// - Motta, Galli, Moroni & Vitali, J. Chem. Phys. 143, 164108 (2015), arXiv:1509.01219, Table I: the
//   paramagnetic 2D electron gas in a square periodic cell at N = 18 (rs = 0.1, 0.5, 1, 2) and at
//   N = 26, 42 (rs = 0.1, 0.5), HEG2D/square_<N>_P_<N/2>_<N/2>_<rs>; the AFQMC and FN-DMC columns.
//   The RPA column stays out: its caption says it 'is calculated on the Gaskell trial wavefunction',
//   which does not say whether it is the energy of that state or an RPA formula (the bound type is
//   open; the N = 26, 42 rs = 1 cells were held on 2026-12-08 for the same reason).
// - Chen, Hendry, Weinberg & Feiguin, NeurIPS 35 (2022), arXiv:2206.14307, Table 5: the periodic
//   10 x 10 J1-J2 lattice at J2 = 1.2 and 1.5, J1J2/square_100_P_<J2>; the symmetrized RBM row (the
//   CNN cells there are '-').
//
// Both papers were read end to end (2026-12-09). Every number below is copied from the committed
// source text as printed, and this script stops unless it finds the printed string on (or within
// three lines of) its cited line of sources/<arxiv>.txt (line numbers as grep -n counts them).
//
// usage: node scripts/instances_2026_12_09.mjs   (writes the pass file; the build applies it)
import fs from "node:fs";

const OUT = "passes/rows/sweep-rows-2026-12-09-primaries.json";

// Reference strings of the rows QMBL already carries from these papers.
const REF = {
  "1509.01219": "Motta, Galli, Moroni & Vitali, Imaginary time density-density correlations for two-dimensional electron gases at high density, J. Chem. Phys. 143, 164108 (2015), doi:10.1063/1.4934666, arXiv:1509.01219",
  "2206.14307": "Chen, Hendry, Weinberg & Feiguin, Systematic improvement of neural network quantum states using Lanczos, Adv. Neural Inf. Process. Syst. 35 (NeurIPS 2022), 7490-7503, arXiv:2206.14307",
};
const VERSION = {
  "1509.01219": "version read: arXiv v1 text (sources/1509.01219.txt, the only arXiv version), end to end; the same table is printed as Table 7.1 of M. Motta's PhD thesis (Università degli Studi di Milano, 2015, doi:10.13130/motta-mario_phd2015-11-27, read over the ETH VPN 2026-12-08) with the same digits; the journal PDF (pubs.aip.org) was not reached",
  "2206.14307": "version read: arXiv v1 text (sources/2206.14307.txt, the only arXiv version), end to end; the journal read of 2026-10-15 (NeurIPS 35, 7490-7503, doi:10.52202/068431-0544) found every RBM cell of the arXiv version identical",
};
const CONV = {
  "1509.01219": "Sec. II.A: 'N particles moving inside a square region R of surface Omega = L^2, employing periodic boundary conditions (PBC) ... in conjunction with an Ewald summation procedure', 'energies are measured in Hartree units', Omega/N = pi rs^2 (Eq. 4); plane waves on k in (2pi/L) Z^2 (Eq. 2: Gamma, no twist); 'The ground-state energy per particle of the system is obtained adding, to the mean value of (1), the corrective constant term xi' (Eq. 3, the Madelung term); Sec. III: 'paramagnetic systems of N = 18, 26, 42 electrons' (N/2 + N/2, closed shells at Gamma); Table I caption: 'energies are measured in EHa', column eps0/N. QMBL's HF check (checks/heg-hf/hf.mjs 2 square, Gamma, 2026-12-09): E_HF/N = 40.2635 (N = 18, rs = 0.1), 0.6060 (18, 0.5), -0.1624 (18, 1), -0.1976 (18, 2), 45.9811 (26, 0.1), 0.8682 (26, 0.5), 42.3108 (42, 0.1), 0.7115 (42, 0.5), all closed shells; every AFQMC and FN value lies 0.07 to 0.16 below its HF energy, and without the Madelung term the rs = 0.1 values would sit about 2 to 2.6 higher",
  "2206.14307": "Eq. (1): H = J1 sum_<ij> S_i.S_j + J2 sum_<<ij>> S_i.S_j with spin operators, J1 = 1; Sec. 4.1: 'the 6x6 and 10x10 square lattices with periodic boundary conditions'; Table 5 caption: 'Ground state energy per site E/N ... for the J1-J2 model on 6x6 and 10x10 square lattice'; the 6x6 exact column of the same table equals the exact rows QMBL carries (e.g. J2 = 1.2: -0.848364)",
};

const I = {};
for (const [N, rs] of [[18, 0.1], [18, 0.5], [18, 1], [18, 2], [26, 0.1], [26, 0.5], [42, 0.1], [42, 0.5]])
  I[`heg${N}_${rs}`] = { id: `HEG2D/square_${N}_P_${N / 2}_${N / 2}_${rs}`, model: "HEG2D", lattice: "square", n_sites: N, boundary: "P", params: { N_up: N / 2, N_dn: N / 2, rs, twist: "Gamma" } };
for (const J2 of [1.2, 1.5])
  I[`j1j2_${J2}`] = { id: `J1J2/square_100_P_${J2}`, model: "J1J2", lattice: "square", n_sites: 100, boundary: "P", params: { J2 } };

const AF = "phaseless AFQMC, plane-wave basis up to M=300", FN = "fixed-node DMC with backflow nodal structure optimized by the Linear Method";
const AF_WHY = "phaseless AFQMC from a Hartree-Fock trial determinant in a plane-wave basis of up to M = 300 (Secs. II.B, II.D, III): the phaseless and real-local-energy approximations make it no bound (assigned during source reading)";
const FN_WHY = "fixed-node diffusion Monte Carlo with an optimised backflow nodal structure (Sec. III): a projection on a trial state, not a strict variational bound (assigned during source reading)";
const AF_HOW = "Sec. III: imaginary time steps 0.003, 0.004, 0.006, 0.008 Ha^-1 at rs = 0.1, 0.5, 1, 2; 'the number of plane-waves ... has been raised up to M = 300 according to the number of particles and to the strength of the interaction. For all calculations, it was verified that decreasing the time step and increasing the number of plane-waves had a negligible effect on the ground state energy'";
const FN_HOW = "Sec. III: 'Diffusion Quantum Monte Carlo (DMC) calculation, with a nodal structure encompassing backflow correlations, optimized by means of the Linear Method'";

// [instance key, arxiv, txt line, as printed, method, bound_type, where, extra]
const R = [];
for (const [line, N, rs, af, fn] of [[429, 18, 0.1, "40.14(2)", "40.13(1)"], [430, 26, 0.1, "45.82(1)", "45.81(1)"], [431, 42, 0.1, "42.18(1)", "42.17(1)"],
  [432, 18, 0.5, "0.5007(2)", "0.5012(2)"], [433, 26, 0.5, "0.7360(2)", "0.7326(8)"], [434, 42, 0.5, "0.6002(1)", "0.5922(9)"],
  [435, 18, 1, "-0.2562(1)", "-0.2580(1)"], [438, 18, 2, "-0.2695(1)", "-0.2717(1)"]]) {
  const row = `Table I, row N = ${N}, rs = ${rs.toFixed(1)}`;
  R.push([`heg${N}_${rs}`, "1509.01219", line, af, AF, "projected", `${row}, column eps0/N (AF); ${AF_HOW}`, { why: AF_WHY }]);
  R.push([`heg${N}_${rs}`, "1509.01219", line, fn, FN, "projected", `${row}, column eps0/N (FN); ${FN_HOW}`, { why: FN_WHY }]);
}
const RBM_HOW = "Sec. 3: psi_KL, sums of RBMs projected to momentum K and a C4v irrep (A1 or B1), S^z = 0, M = 2, 2.5 or 3 N hidden units, stochastic reconfiguration; 2 x 10^5 evaluation samples (Sec. 3.4); no Lanczos step at these couplings";
R.push(["j1j2_1.2", "2206.14307", 449, "-0.82565(3)", "RBM wave function", "variational", `Table 5, second 10 x 10 block, row 'Energy(RBM)', column J2 = 1.2; ${RBM_HOW}`, {}]);
R.push(["j1j2_1.5", "2206.14307", 449, "-1.02371(3)", "RBM wave function", "variational", `Table 5, second 10 x 10 block, row 'Energy(RBM)', column J2 = 1.5; ${RBM_HOW}`, {}]);

const clean = s => s.replace(/[−–]/g, "-").replace(/\s+/g, "");
const lines = {};
const linesOf = f => (lines[f] ??= fs.readFileSync(`sources/${f}.txt`, "utf8").split("\n"));
const out = [];
for (const [key, a, at0, printed, method, bound, where, extra] of R) {
  const def = I[key];
  const L = linesOf(a), want = clean(printed);
  const at = [0, -1, 1, -2, 2, -3, 3].map(d => at0 + d).find(k => clean(L[k - 1] ?? "").includes(want));
  if (at == null) throw new Error(`${a}: '${printed}' not found at line ${at0}`);
  const m = want.match(/^(-?\d*\.(\d+))\((\d+)\)$/);
  if (!m) throw new Error(`cannot parse ${printed}`);
  const dec = m[2].length;
  out.push({
    instance_id: def.id, eps: +m[1], tol: +(0.51 * 10 ** -dec).toPrecision(2), sigma_per_site: +(+m[3] * 10 ** -dec).toPrecision(6), var_per_site: null,
    arxiv: a, peer_reviewed: true, origin: "own", bound_type: bound, ...(extra.why ? { bound_type_reason: extra.why } : {}), method,
    reference: REF[a], evidence: `${where}; sources/${a}.txt line ${at}; ${VERSION[a]}`,
    convention_check: CONV[a], reported_as: printed, confidence: "high",
    verified_by: "single reading after a full read of the paper (2026-12-09)", variance_as_reported: null, defect: null,
    create: { model: def.model, lattice: def.lattice, n_sites: def.n_sites, boundary: def.boundary, params: def.params },
  });
}
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
console.log(`${out.length} rows on ${new Set(out.map(r => r.instance_id)).size} instances -> ${OUT}`);

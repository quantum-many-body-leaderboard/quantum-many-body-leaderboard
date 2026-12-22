// Generator of the pass files of the qmbl-watch weekly review of 2026-12-21: the instance groups it recommended to
// add, built where the paper prints the Hamiltonian in full.
//   passes/rows/sweep-rows-2026-12-21-watchinstances.json  Heisenberg and HEG3D instances (add_allresults_rows.mjs)
//   passes/track3/sweep-rows-2026-12-21-hydrogen.json      H2 (Hchain, add_track3_rows.mjs)
//   passes/track3/sweep-rows-2026-12-21-molecules.json     HF and CO (Molecule, add_track3_rows.mjs)
// Each paper's Hamiltonian, couplings, boundary and cluster (or cell, density and spin, or geometry, basis and charge)
// were read in its own text (2026-12-22); the daily watch reader had proposed the same instances. Every number below is
// copied from the committed source text as printed, and this script stops unless it finds the printed string on (or
// within three lines of) its cited line of sources/<arxiv>.txt (line numbers as grep -n counts them).
//
// Instances: Heisenberg chain_30_O, chain_8_O, rectangular-8x24_192_PO, cube_8_O; HEG3D sc_38_P_19_19_100,
// sc_66_P_33_33_100, sc_114_P_57_57_100, sc_186_P_93_93_100, sc_128_P_64_64_<rs> (rs = 85, 100, 105, 120, 150) and
// sc_54_P_27_27_<rs> (rs = 85, 105, 120, 150); Hchain/chain_2_O_R1.32281_sto3g; Molecule/FH-R1.7325_q0_s0_ccpvdz and
// Molecule/CO-R3.77945_q0_s0_sto3g. The review named H2 Molecule/H2-arcqml_q0_s0_sto3g, but an equally spaced H_N
// is an Hchain (RULES.md 13.1), and the single cube Heisenberg/cube-2x2x2_8_O, but an AxBxC lattice counts unit cells.
// On the HEG3D instances every value Table S8 prints for the cell goes in, the fluid and the crystal (both are states
// of the same Hamiltonian, RULES.md 12.1), with T = 3 and T = 4, and the fixed-phase DMC energies of Table S6.
//
// Not created, with the reason:
// - Impurity/FeHeme-AIM_10 (arXiv:2611.36816, still v1): the paper prints the diagonal one-body parameters (Table I)
//   and only the three largest of the 25 hybridisation elements (App. A), and of the off-diagonal impurity elements
//   only that their 'magnitudes [are] of at most 0.10 eV'. The Hamiltonian is not printed in full (RULES.md 2).
//
// Read and not filed here:
// - arXiv:2612.26837: the crystal at N = 16 (no review group), the fluid at N = 114 for rs = 85, 105, 120 and 150 (no
//   review group), the N = 54 cell at rs = 100 (an instance QMBL has, rows in the watch pass of the same date), E_inf
//   columns (finite-size corrected), twisted runs (Tables S10 to S12: each twist is its own Hamiltonian, their
//   average none) and the fully polarized fluid.
//
// usage: node scripts/instances_2026_12_21.mjs   (writes the pass files; the build applies them)
import fs from "node:fs";

const OUT = "passes/rows/sweep-rows-2026-12-21-watchinstances.json";
const OUT_H = "passes/track3/sweep-rows-2026-12-21-hydrogen.json";
const OUT_M = "passes/track3/sweep-rows-2026-12-21-molecules.json";

// Authors and titles from the arXiv API (2026-12-22); arXiv lists no journal reference for any of them.
const REF = {
  "2612.19526": "Saito & Hotta, Full diagonalization scheme for correlated quantum systems based on cluster-projected matrix product state with tree network, arXiv:2612.19526 (2026)",
  "2612.20433": "Li, Yan, Zhao, Zhang, Liu, Lee & Zhong, MagicQ: a high-performance library for studying quantum magic in pure and mixed many-body states, arXiv:2612.20433v2 (2026)",
  "2612.23537": "Blomquist, Daiß, Dektor, Pelofske, Fackler, Godoy, Jayakumar, Klymko, Mehta, Valero-Lara, Diehl & Rrapaj, Subspace Enrichment for Distributed-Memory Real-Space Parallel DMRG, arXiv:2612.23537 (2026)",
  "2612.27373": "Zheng, Wu & Yao, Criticality and magnetic excitations in the three-dimensional cubic-block Heisenberg model, arXiv:2612.27373 (2026)",
  "2612.26837": "Pescia, Azadi, Geier, Zaklama, Li & Fu, Wigner crystallization of the three-dimensional electron gas from neural quantum states, arXiv:2612.26837 (2026)",
  "2612.22530": "Liu, Zhou, Meng, Liu, Huang, Liu, Ying, Cui, Liu & Chen, ArcQML: A Rust-native Quantum Machine Learning Framework, arXiv:2612.22530 (2026)",
  "2612.20300": "Okun & Zimmerman, The Electron Density from Selected Configuration Interaction, arXiv:2612.20300 (2026)",
  "2612.29264": "Billings, Head-Gordon & Whaley, Estimating molecular ground state energies using a quantum Gaussian-filtered search, arXiv:2612.29264 (2026)",
};
const VERSION = a => a === "2612.20433"
  ? "version read: arXiv v2 text (sources/2612.20433.txt, pypdf layout text of the v2 PDF), the latest; v1 prints the same value; arXiv lists no journal reference (2026-12-22)"
  : `version read: arXiv v1 text (sources/${a}.txt), the only version; arXiv lists no journal reference (2026-12-22)`;
const VERIFIED_BY = "the qmbl-watch daily reader and the weekly review grouping (2026-12-21), then a reading of the cited passage, the Hamiltonian, boundary and cluster (or cell, or geometry, basis and charge) in the paper's text (2026-12-22)";

const CONV = {
  "2612.19526": "p. 3: 'the spin-1/2 antiferromagnetic Heisenberg chain on an open boundary condition (OBC), with h_l = S_(l-1).S_l, where S_l is the quantum spin-1/2 operator on site l', and H_N = sum_l h_l (p. 1); the energies are totals in the S.S form (J = 1), N = 30",
  "2612.20433": "Sec. 5.4, Eq. (15): H = sum_(j=1)^7 (Sx_j Sx_(j+1) + Sy_j Sy_(j+1) + Delta Sz_j Sz_(j+1)) 'with spin operators Sx_j = X_j/2, Sy_j = Y_j/2 and Sz_j = Z_j/2 at Delta = 1', 'the eight-site open Heisenberg chain'; the energy is a total in the S.S form (J = 1)",
  "2612.23537": "App. A, Eq. (21): H = sum_<i,j> S_i.S_j, 'the S = 1/2 Heisenberg model on a Nx x Ny = 24 x 8 (N = 192) cylinder', 'periodic boundary conditions along the shorter y direction (Ny = 8) and open boundary conditions along the x direction (Nx = 24)'; Fig. 11: 'a 2D grid antiferromagnetic 24 x 8 Heisenberg model with periodic boundaries along the 8-site y axis'; the energy is a total in the S.S form (J = 1)",
  "2612.27373": "App. C, Eq. (35): H_cube = J1 sum_<ij>edge S_i.S_j, 'where the sum runs over the twelve cube edges'; S_i a spin-1/2 operator (Eq. (1)); 'we set J1 = 1 as the energy unit' (Sec. II); the energy is a total in the S.S form",
  "2612.26837": "Sec. SI, Eq. (S1): H = -1/2 sum_i nabla_i^2 + sum_(i<j) v_E(r_i - r_j) + (N/2) v_M in Hartree atomic units, v_E the Ewald interaction (Eq. (S2)) and v_M 'the Madelung constant', which 'accounts for the interaction of each electron with its own images and the background' (RULES.md 12.2); 'Omega/N = 4 pi rs^3 / 3'; 'The fluid and the crystal are simulated in simple-cubic cells'; the fluid is paramagnetic (N/2 electrons of each spin), the crystal 'an antiferromagnetic bcc crystal, with the two simple-cubic sublattices of the bcc lattice carrying opposite spins', so N_up = N_dn = N/2 for both; 'energies are quoted per electron, in µHa (µHa/e)', 'with the Ewald interaction at the Γ point unless stated' (Sec. SIX)",
};

// Instances, VarBench naming (RULES.md 2.1, 12.1).
const heg = (N, rs) => ({ id: `HEG3D/sc_${N}_P_${N / 2}_${N / 2}_${rs}`, model: "HEG3D", lattice: "sc", n_sites: N, boundary: "P",
  params: { N_up: N / 2, N_dn: N / 2, rs, twist: "Gamma" } });
const I = {
  chain30: { id: "Heisenberg/chain_30_O", model: "Heisenberg", lattice: "chain", n_sites: 30, boundary: "O", params: {} },
  chain8: { id: "Heisenberg/chain_8_O", model: "Heisenberg", lattice: "chain", n_sites: 8, boundary: "O", params: {} },
  cyl: { id: "Heisenberg/rectangular-8x24_192_PO", model: "Heisenberg", lattice: "rectangular-8x24", n_sites: 192, boundary: "PO", params: {},
    cluster: "square-lattice cylinder of 8 x 24 sites, periodic along the 8-site side and open along the 24-site side (VarBench's rectangular-WxL_PO naming). arXiv:2612.23537, App. A: 'Nx x Ny = 24 x 8 (N = 192) cylinder', 'periodic boundary conditions along the shorter y direction (Ny = 8) and open boundary conditions along the x direction (Nx = 24)'" },
  cube: { id: "Heisenberg/cube_8_O", model: "Heisenberg", lattice: "cube", n_sites: 8, boundary: "O", params: {},
    cluster: "a single isolated cube: 8 sites at the corners, the 12 edges as nearest-neighbour bonds, no periodic images. arXiv:2612.27373, App. C: 'The isolated-cube Hamiltonian is H_cube = J1 sum_<ij>edge S_i.S_j, where the sum runs over the twelve cube edges'" },
  ...Object.fromEntries([[38, 100], [66, 100], [114, 100], [186, 100], [128, 85], [128, 100], [128, 105], [128, 120], [128, 150],
    [54, 85], [54, 105], [54, 120], [54, 150]].map(([N, rs]) => [`heg${N}_${rs}`, heg(N, rs)])),
};

const DMRG_WHY = "energy of a DMRG matrix product state at a stated bond dimension; an upper bound (assigned during source reading)";
const CPMPS_WHY = "lowest eigenvalue of the Hamiltonian projected onto the cluster-projected tree-tensor-network subspace of bond dimension D = 2^13 (pp. 1-2: H'_(n+1) = (P H_n P) x I_d + (P x I_d) h_(n+1) (P x I_d), exact for D = d^n), so the energy of a state in that subspace; an upper bound, 3.4e-9 above the DMRG value it is compared with (assigned during source reading)";
const ED_WHY = "exact diagonalization of the 8-site cube in the M_z = 0 sector (70 states), split by mirror parity (App. C); exact to its printed digits (assigned during source reading)";
const NQS_WHY = "VMC energy of a message-passing neural quantum state, inference run at fixed parameters (Sec. SIII), Γ point; statistical errors 'below 0.01 µHa/e for every entry' (Sec. SIX); an upper bound (RULES.md 12.4; assigned during source reading)";
const FP_WHY = "fixed-phase DMC with the MP-NQS (T = 3) as trial state, mixed estimator with a reblocked error (Sec. SVI); projected, not a bound (RULES.md 12.4; assigned during source reading)";
const S8 = "Table S8 (p. 18): 'Energies per electron (µHa/e) of every cell, Γ point, with T = 3 and, where computed, T = 4 message-passing steps'";
const S13 = "Table S13 (p. 20): 'Variance of the local energy per electron, v = Var(E_L)/N (10^-9 Ha^2), from inference runs at fixed parameters', Γ point, simple-cubic cells";

// Lattice and electron-gas rows: [instance, arxiv, line, printed, method, bound_type, where, options]; options: div = what
// the printed number is divided by to give the energy per site or electron (the site count for a total, 1e6 for µHa/e);
// why = a bound_type_reason; exact = an exact row without an error bar (precision from its printed digits); v = a printed
// variance per electron (Table S13, 10^-9 Ha^2) and the line it is on.
const F3 = "Neural quantum state, message-passing T = 3, paramagnetic fluid", F4 = "Neural quantum state, message-passing T = 4, paramagnetic fluid";
const C3 = "Neural quantum state, message-passing T = 3, antiferromagnetic bcc crystal", C4 = "Neural quantum state, message-passing T = 4, antiferromagnetic bcc crystal";
const FPF = "Fixed-phase DMC, MP-NQS T = 3 trial, paramagnetic fluid (512 walkers, τ = 10 Ha⁻¹)";
const FPC = "Fixed-phase DMC, MP-NQS T = 3 trial, antiferromagnetic bcc crystal (512 walkers, τ = 10 Ha⁻¹)";
const H = "2612.26837", U = { div: 1e6, why: NQS_WHY };
const R = [
  ["chain30", "2612.19526", 169, "−13.11135575515889", "CPMPS (cluster-projected MPS, tree network), D = 2^13", "variational", "p. 3: 'For N = 30 and D = 2^13, we obtain a ground-state energy of E_min = -13.11135575515889, in excellent agreement with the DMRG result'", { div: 30, why: CPMPS_WHY }],
  ["chain30", "2612.19526", 173, "−13.111355758603077", "DMRG, maximum bond dimension 200", "variational", "p. 3: 'the DMRG result, E_min^DMRG = -13.111355758603077, obtained with a maximum bond dimension of 200'", { div: 30, why: DMRG_WHY }],
  ["chain8", "2612.20433", 895, "-3.374932599", "DMRG, χ = 16, 4 sweeps", "variational", "Sec. 5.4 (p. 17), output of the listed program (mq.dmrg(h, chi=16, sweeps=4, tolerance=1e-9)): 'energy -3.374932599'; 'The ground-state energy matches exact diagonalization of the 256x256 Hamiltonian', and 'Raising chi from 16 to 32 leaves both the energy and M2 unchanged to the printed digits'; Sec. 5.5 prints the same value for the U(1) DMRG of the same chain (line 933); v1 printed the same value", { div: 8, why: DMRG_WHY }],
  ["cyl", "2612.23537", 1362, "−127.194 836 338", "Two-site DMRG (DMRG2), maximum bond dimension χ = 4000", "variational", "Fig. 12 caption (p. 19): 'lambda* = -127.194 836 338 is a numerical reference obtained from a DMRG2 calculation with maximum bond dimension chi = 4000'; the Fig. 13 caption repeats it (line 1413)", { div: 192, why: DMRG_WHY }],
  ["cube", "2612.27373", 690, "−4.820089374375", "Exact diagonalization (M_z = 0 sector, mirror-parity blocks)", "exact", "p. 8: 'Figure 5 shows the levels obtained by exact diagonalization (ED) in the Mz = 0 sector ... The singlet ground-state energy is E0 = -4.820089374375'", { div: 8, why: ED_WHY, exact: true }],
  ["heg38_100", H, 1188, "−7704.20", `${F3}, θ = 0 control trained from scratch`, "variational", `${S8}, fluid, rs = 100, N = 38, column T = 3 (caption: 'N = 38 ... the θ = 0 controls (N = 38 trained from scratch, Table S12)'; Table S12 prints the same E(0), 5000 training steps)`, U],
  ["heg66_100", H, 1190, "−7694.59", `${F3}, θ = 0 control`, "variational", `${S8}, fluid, rs = 100, N = 66, column T = 3 (a θ = 0 control, caption); Table S11 prints the same E(0)`, U],
  ["heg114_100", H, 1191, "−7686.80", `${F3}, θ = 0 control`, "variational", `${S8}, fluid, rs = 100, N = 114, column T = 3 (a θ = 0 control, caption); Tables S4, S6 and S11 print the same value`, { ...U, v: ["4.24", 1292] }],
  ["heg114_100", H, 978, "−7688.05(4)", FPF, "projected", "Table S6 (p. 15): 'Fixed-phase DMC at rs = 100 ... Γ point, energies per electron (µHa/e)', row fluid N = 114, T = 3, 512 walkers, τ = 10, column DMC", { div: 1e6, why: FP_WHY }],
  ["heg186_100", H, 1192, "−7684.14", `${F3}, θ = 0 control trained from scratch, evaluated at step 2200`, "variational", `${S8}, fluid, rs = 100, N = 186, column T = 3 (caption: 'N = 186: the θ = 0 control trained from scratch (evaluated at step 2200, Table S11)'); Table S11 prints the same E(0)`, { ...U, v: ["4.33", 1292] }],
  ["heg128_85", H, 1187, "−8925.58", C3, "variational", `${S8}, crystal, rs = 85, N = 128, column T = 3; Table S4 prints the same value`, { ...U, v: ["2.71", 1291] }],
  ["heg128_100", H, 1191, "−7686.86", C3, "variational", `${S8}, crystal, rs = 100, N = 128, column T = 3; Tables S4 and S6 print the same value`, { ...U, v: ["1.14", 1292] }],
  ["heg128_100", H, 979, "−7687.64(2)", FPC, "projected", "Table S6 (p. 15), row crystal N = 128, T = 3, 512 walkers, τ = 10, column DMC", { div: 1e6, why: FP_WHY }],
  ["heg128_105", H, 1195, "−7348.30", C3, "variational", `${S8}, crystal, rs = 105, N = 128, column T = 3; Table S4 prints the same value`, { ...U, v: ["0.933", 1293] }],
  ["heg128_120", H, 1198, "−6493.64", C3, "variational", `${S8}, crystal, rs = 120, N = 128, column T = 3; Table S4 prints the same value`, { ...U, v: ["0.206", 1294] }],
  ["heg128_150", H, 1202, "−5273.62", C3, "variational", `${S8}, crystal, rs = 150, N = 128, column T = 3; Table S4 prints the same value`, { ...U, v: ["0.147", 1295] }],
  ["heg54_85", H, 1185, "−8947.99", F3, "variational", `${S8}, fluid, rs = 85, N = 54, column T = 3`, { ...U, v: ["4.84", 1291] }],
  ["heg54_85", H, 1185, "−8948.29", F4, "variational", `${S8}, fluid, rs = 85, N = 54, column T = 4`, { ...U, v: ["4.46", 1291] }],
  ["heg54_85", H, 1186, "−8937.68", C3, "variational", `${S8}, crystal, rs = 85, N = 54, column T = 3`, { ...U, v: ["2.76", 1291] }],
  ["heg54_85", H, 1186, "−8937.74", C4, "variational", `${S8}, crystal, rs = 85, N = 54, column T = 4`, { ...U, v: ["2.60", 1291] }],
  ["heg54_105", H, 1194, "−7356.87", F3, "variational", `${S8}, fluid, rs = 105, N = 54, column T = 3; Table S6 prints the same VMC value`, { ...U, v: ["2.47", 1293] }],
  ["heg54_105", H, 1194, "−7357.43", F4, "variational", `${S8}, fluid, rs = 105, N = 54, column T = 4`, { ...U, v: ["2.06", 1293] }],
  ["heg54_105", H, 1194, "−7357.26", C3, "variational", `${S8}, crystal, rs = 105, N = 54, column T = 3; Table S6 prints the same VMC value`, { ...U, v: ["0.362", 1293] }],
  ["heg54_105", H, 1194, "−7357.37", C4, "variational", `${S8}, crystal, rs = 105, N = 54, column T = 4`, { ...U, v: ["0.357", 1293] }],
  ["heg54_105", H, 973, "−7357.93(3)", FPF, "projected", "Table S6 (p. 15): 'Fixed-phase DMC at rs = 100 (rows marked rs = 105 at that density)', row fluid N = 54, rs = 105, T = 3, 512 walkers, τ = 10, column DMC", { div: 1e6, why: FP_WHY }],
  ["heg54_105", H, 977, "−7357.66(5)", FPC, "projected", "Table S6 (p. 15), row crystal N = 54, rs = 105, T = 3, 512 walkers, τ = 10, column DMC", { div: 1e6, why: FP_WHY }],
  ["heg54_120", H, 1196, "−6495.81", F3, "variational", `${S8}, fluid, rs = 120, N = 54, column T = 3`, { ...U, v: ["1.77", 1294] }],
  ["heg54_120", H, 1196, "−6496.01", F4, "variational", `${S8}, fluid, rs = 120, N = 54, column T = 4`, { ...U, v: ["1.55", 1294] }],
  ["heg54_120", H, 1197, "−6500.76", C3, "variational", `${S8}, crystal, rs = 120, N = 54, column T = 3`, { ...U, v: ["0.149", 1294] }],
  ["heg54_150", H, 1199, "−5269.61", F3, "variational", `${S8}, fluid, rs = 150, N = 54, column T = 3`, { ...U, v: ["1.02", 1295] }],
  ["heg54_150", H, 1201, "−5278.90", C3, "variational", `${S8}, crystal, rs = 150, N = 54, column T = 3`, { ...U, v: ["0.040", 1295] }],
];

const clean = s => s.replace(/[−–]/g, "-").replace(/\s+/g, "");
const lines = {};
const linesOf = f => (lines[f] ??= fs.readFileSync(`sources/${f}.txt`, "utf8").split("\n"));
// The line within three of the cited one that carries the printed string, or a hard stop.
const locate = (a, at0, printed) => {
  const L = linesOf(a), want = clean(printed);
  const at = [0, -1, 1, -2, 2, -3, 3].map(d => at0 + d).find(k => clean(L[k - 1] ?? "").includes(want));
  if (at == null) throw new Error(`${a}: '${printed}' not found at line ${at0}`);
  return at;
};
// -0.4433(5) or a bare number: [value, decimals, sigma]
const parse = printed => {
  const m = clean(printed).match(/^(-?\d*\.(\d+))(?:\((\d+)\))?$/);
  if (!m) throw new Error(`cannot parse ${printed}`);
  return [+m[1], m[2].length, m[3] != null ? +m[3] * 10 ** -m[2].length : null];
};

const out = [];
for (const [key, a, at0, printed, method, bound, where, o] of R) {
  const def = I[key], at = locate(a, at0, printed), [v, dec, sigma] = parse(printed), div = o.div ?? 1;
  // A variance per electron (Table S13) is checked on its own line, as a printed cell of that table.
  const vAt = o.v ? locate(a, o.v[1], o.v[0]) : null;
  const row = {
    instance_id: def.id, eps: +(v / div).toPrecision(12), tol: +(0.51 * 10 ** -dec / div).toPrecision(2),
    sigma_per_site: sigma == null ? null : +(sigma / div).toPrecision(6), var_per_site: o.v ? +(+o.v[0] * 1e-9).toPrecision(6) : null,
    arxiv: a, peer_reviewed: false, origin: "own", bound_type: bound, ...(o.why ? { bound_type_reason: o.why } : {}), method,
    reference: REF[a], evidence: `${where}; sources/${a}.txt line ${at}${o.v ? `; variance: ${S13}, v = ${o.v[0]}, line ${vAt}` : ""}; ${VERSION(a)}`,
    convention_check: CONV[a] + (div === 1e6 ? "; µHa/e x 1e-6 = Ha per electron" + (o.v ? "; v x 1e-9 = Var(E_L)/N in Ha^2, N v the total variance (Table S13 caption)" : "") : ""),
    reported_as: printed, confidence: "high", verified_by: VERIFIED_BY,
    variance_as_reported: o.v ? `${o.v[0]} (10^-9 Ha^2, v = Var(E_L)/N, Table S13)` : null, defect: null,
    create: { model: def.model, lattice: def.lattice, n_sites: def.n_sites, boundary: def.boundary, params: def.params, ...(def.cluster ? { cluster: def.cluster } : {}) },
  };
  // One unit in the last printed digit (DATA.md `precision`), for exact rows that print no error bar.
  if (o.exact) row.precision_per_site = +(10 ** -dec / div).toPrecision(6);
  out.push(row);
}

// Track 3 (RULES.md 13). Bond lengths in bohr from the printed angstrom, never rounded first (1 A = 1/0.52917721092
// bohr); the id carries R to five decimals without trailing zeros.
const BOHR = 1 / 0.52917721092;
const rLabel = r => String(+r.toFixed(5));
// The nuclear repulsion: each paper writes the electronic Hamiltonian and prints one total, so the convention is read
// from the magnitude of the printed number against the nuclear repulsion of its own geometry.
const hyd = [];
{
  const a = "2612.22530", printed = "−1.1361894542078266", at = locate(a, 996, printed), [v, dec] = parse(printed), R = 0.70 * BOHR;
  hyd.push({
    instance_id: `Hchain/chain_2_O_R${rLabel(R)}_sto3g`, arxiv: a, peer_reviewed: false, origin: "own", bound_type: "exact",
    bound_type_reason: "the reference ground-state energy of the 4-qubit Jordan-Wigner Hamiltonian of the (2e, 2o) space, which is the whole STO-3G space of H2, printed to 17 digits as the target of the VQE example; the source does not name the method, and the lowest eigenvalue of that Hamiltonian is full CI in the basis (RULES.md 13.4; assigned during source reading)",
    method: "ED", method_detail: "the source's reference ground-state energy of the 4-qubit (2e, 2o) Hamiltonian, the full STO-3G space",
    reference: REF[a], evidence: `p. 16: 'ARCQML example considers an H2 molecule with an interatomic distance of 0.70 A in the STO-3G basis. The active space contains two electrons and two spatial orbitals. After a Jordan-Wigner transformation, the electronic problem is represented by four qubits and a Hamiltonian containing 15 real-weighted Pauli strings ... the Hartree-Fock energy is -1.1173490350562805 Hartree, while the reference ground-state energy is -1.1361894542078266 Hartree'; sources/${a}.txt line ${at}; ${VERSION(a)}`,
    convention_check: `H2, STO-3G, two electrons (singlet, N_up = N_dn = 1), R = 0.70 A = ${R.toPrecision(8)} bohr; energies in Hartree. Total energy with the nuclear repulsion (1/R = ${(1 / R).toFixed(5)} Ha): an electronic energy of -1.13619 Ha would put the total at -0.380 Ha, above two separated hydrogen atoms (each above -0.5 Ha in any basis) at a bond length where H2 is bound; the printed Hartree-Fock energy, -1.11735, lies 0.0188 Ha above it, as the correlation energy of H2 does`,
    reported_as: printed, confidence: "medium", verified_by: VERIFIED_BY, text_read: `the arXiv PDF's layout text, sources/${a}.txt`,
    variance_as_reported: null, defect: null, sampled: false,
    eps: +(v / 2).toPrecision(12), tol: +(0.51 * 10 ** -dec / 2).toPrecision(2), sigma_per_site: null, var_per_site: null,
    precision_per_site: +(10 ** -dec / 2).toPrecision(6),
    create: { model: "Hchain", lattice: "chain", n_sites: 2, boundary: "O", params: { N_up: 1, N_dn: 1, R, basis: "STO-3G" } },
  });
}

// Atom and Molecule rows carry the total energy; the loader multiplies `precision_per_site` by the number of nuclei, so
// one unit in the last printed digit is divided by it here.
const mol = [];
{
  const a = "2612.20300", printed = "−100.23060", at = locate(a, 296, printed), [v, dec] = parse(printed), R = 0.9168 * BOHR;
  mol.push({
    instance_id: `Molecule/FH-R${rLabel(R)}_q0_s0_ccpvdz`, arxiv: a, peer_reviewed: false, origin: "own", bound_type: "extrapolated",
    bound_type_reason: "selected CI (heat-bath CI) extrapolated linearly in its second-order Epstein-Nesbet correction to zero (Eqs. (21)-(22): the SCI and PT2 best-fit lines share the y-intercept); not a bound (RULES.md 13.4; assigned during source reading)",
    method: "HCI", method_detail: "heat-bath selected CI, natural-orbital basis, resolution-of-the-identity two-electron integrals, ε_P = 10⁻⁷; extrapolated: ΔE_PT2 → 0 (linear fit over the ε sweep)",
    reference: REF[a], evidence: `Fig. 1 caption (p. 4): 'The 2Z FH SCI (black) and PT2 (blue) energies with dashed best-fit lines. The extrapolated FCI energy is -100.23060, differing from the true result by 2 x 10^-5'; Eqs. (21) and (22) (pp. 3-4) print the same intercept; Sec. 3: cc-pVDZ (2Z); Table IX (p. 14): 'Molecular geometries in Angstroms', FH: F (0, 0, 0), H (0, 0, 0.9168); sources/${a}.txt line ${at}; ${VERSION(a)}`,
    convention_check: `HF (hydrogen fluoride), neutral, 10 electrons, singlet (N_up = N_dn = 5), cc-pVDZ, R = 0.9168 A = ${R.toPrecision(8)} bohr (the CCCBDB geometry of the existing FH instances, to 1e-9 bohr); 'energies in Hartrees' (Sec. 2); all-electron: the text names no frozen core. Eq. (1) writes the electronic Hamiltonian, but the printed value is the total with the nuclear repulsion (9/R = ${(9 / R).toFixed(4)} Ha): an electronic energy of -100.2306 Ha would put the total at -95.04 Ha, about 4.6 Ha above a fluorine and a hydrogen atom at the equilibrium bond length. The two-electron integrals use the resolution-of-the-identity approximation (Sec. 3), an approximation of order 1e-5 Ha; kept on the cc-pVDZ instance as the density-fitted rows of 2026-10-24 are`,
    reported_as: printed, confidence: "medium", verified_by: VERIFIED_BY, text_read: `the arXiv PDF's layout text, sources/${a}.txt`,
    variance_as_reported: null, defect: null, sampled: false, energy: v, sigma: null, tol: +(0.51 * 10 ** -dec).toPrecision(2),
    create: { model: "Molecule", n_electrons: 10, params: { formula: "FH", name: "HF", charge: 0, N_up: 5, N_dn: 5, basis: "cc-pVDZ",
      geometry: [{ el: "F", r: [0, 0, 0] }, { el: "H", r: [0, 0, R] }],
      geometry_source: "arXiv:2612.20300 Table IX ('Molecular geometries in Angstroms'): F (0, 0, 0), H (0, 0, 0.9168)" } },
  });
}
{
  const a = "2612.29264", printed = "−111.08956", at = locate(a, 935, printed), [v, dec] = parse(printed), R = 2.0 * BOHR;
  mol.push({
    instance_id: `Molecule/CO-R${rLabel(R)}_q0_s0_sto3g`, arxiv: a, peer_reviewed: false, origin: "own", bound_type: "exact",
    method: "FCI", method_detail: "PySCF, all 14 electrons in the 10 STO-3G orbitals (Hilbert space 14,400)",
    reference: REF[a], evidence: `Sec. IV C (p. 14): 'in this case we do actually have the exact (FCI) ground state energy (-111.08956 Ha)' of 'the stretched CO molecule (r = 2.0 A) in the STO-3G basis (M = 14400, see Table S1)'; Sec. S1: 'The full configuration interaction (FCI) solutions were calculated using the PySCF package'; Table S1: CO, bond length 2.0 A, STO-3G, Hilbert space size 14,400, 10 orbitals, 7,7 alpha, beta electrons; sources/${a}.txt line ${at}; ${VERSION(a)}`,
    convention_check: `CO, neutral, singlet (N_up = N_dn = 7, all 14 electrons; C(10,7)^2 = 14,400 is the whole STO-3G space, so no frozen core), R = 2.0 A = ${R.toPrecision(8)} bohr; energy in Ha. The text calls the Hamiltonian 'molecular electronic', but the printed value is the total with the nuclear repulsion (48/R = ${(48 / R).toFixed(4)} Ha): an electronic energy of -111.0896 Ha would put the total at -98.39 Ha, more than 12 Ha above a carbon and an oxygen atom, where a stretched molecule lies within a fraction of a hartree of them`,
    reported_as: printed, confidence: "high", verified_by: VERIFIED_BY, text_read: `the arXiv PDF's layout text, sources/${a}.txt`,
    variance_as_reported: null, defect: null, sampled: false, energy: v, sigma: null, tol: +(0.51 * 10 ** -dec).toPrecision(2),
    precision_per_site: +(10 ** -dec / 2).toPrecision(6),
    create: { model: "Molecule", n_electrons: 14, params: { formula: "CO", name: "carbon monoxide", charge: 0, N_up: 7, N_dn: 7, basis: "STO-3G",
      geometry: [{ el: "C", r: [0, 0, 0] }, { el: "O", r: [0, 0, R] }],
      geometry_source: "arXiv:2612.29264 Table S1: 'Bond length r (A)' 2.0 for CO, and Sec. IV C: 'the stretched CO molecule (r = 2.0 A)'" } },
  });
}

fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(OUT_H, JSON.stringify(hyd, null, 1) + "\n");
fs.writeFileSync(OUT_M, JSON.stringify(mol, null, 1) + "\n");
console.log(`${out.length} rows on ${new Set(out.map(r => r.instance_id)).size} instances -> ${OUT}`);
console.log(`${hyd.length} rows on ${new Set(hyd.map(r => r.instance_id)).size} instances -> ${OUT_H}`);
console.log(`${mol.length} rows on ${new Set(mol.map(r => r.instance_id)).size} instances -> ${OUT_M}`);

// Generator of passes/rows/sweep-rows-2026-12-11-watchinst.json: new instances proposed by the
// daily arXiv watch (qmbl-watch) and grouped by its weekly review of 2026-12-10, each built from
// the Hamiltonian and parameters its source prints, with every finite-size ground-state energy the
// member papers print for it.
//
// - Heisenberg/chain_8_P: arXiv:2611.04198 Eq. (1) and Sec. II A (exact diagonalization, Pauli form);
//   arXiv:2611.16115 Eq. (1) and Sec. II A (the same value, computed again by the same group);
//   arXiv:2610.20791 Eq. (64) and Table V (QITE and Sparse-QITE final energies).
// - Heisenberg/chain_12_P: arXiv:2610.16915 Eq. (1) and Appendix J (exact diagonalization).
// - Heisenberg/chain_24_P: arXiv:2610.26646 Eq. (1), Table I and Table II row Delta = 1 (BCCC3 and the
//   exact energy).
// - Heisenberg/kagome-14x14_588_P: arXiv:2611.18840 Table I row L = 14 and the End Matter
//   zero-variance value; the other sizes of that table are already carried (sweep-rows-2026-11-26-qrec).
// - Heisenberg/triangular_<N>_P, N = 300, 768, 1200, 1728: arXiv:2612.08449 Table I (End Matter).
//   The paper prints 'tori of N = 3L^2 sites' and projects every state on the 60-degree rotation R
//   (Eq. S4), so the torus is invariant under R; an R-invariant period lattice of index 3L^2 with L =
//   10, 16, 20, 24 is unique (no prime factor of 3L^2 is 1 mod 3), the sqrt(3)L x sqrt(3)L rhombic
//   torus, the cluster of triangular_108_P (L = 6). The cluster field says it is inferred.
// - J1J2/rectangular-8x16_128_PO_0.5: arXiv:2611.19801 Sec. II D Hamiltonian, Sec. V (DMRG at D = 3072,
//   the same state after two tighter sweeps, and the truncation-error extrapolation).
// - TFIsing/chain_8_P_0.5: arXiv:2610.20791 Eq. (63) and Table I, ordered phase (J = 1, h = 0.5). The
//   disordered-phase rows (J = 0.5, h = 1) belong to another instance and are not built here.
// - TFIsing/square_9_O_0.5: arXiv:2611.32388 Eq. (D5) and App. D c (exact value and the second-order
//   perturbative estimate on the open 3 x 3 square).
// - Hubbard/chain_4_O_2_4: arXiv:2611.29835 Eq. (63) and Table XI row FCI.
// - Hubbard/chain_10_P_5_4: arXiv:2611.35581 Eq. (1) at V = 0 without the lattice, Table V test 1.
//
// Every number is copied from the paper's text as printed, and this script stops unless it finds the
// printed string on (or within three lines of) its cited line of sources/<arxiv>.txt (the arXiv PDF
// text, line numbers as grep -n counts them), compared with all whitespace removed.
//
// usage: node scripts/watch_instances_2026_12_11.mjs   (writes the pass file; the build applies it)
import fs from "node:fs";

const OUT = "passes/rows/sweep-rows-2026-12-11-watchinst.json";

const REF = {
  "2611.04198": "Shen, Jin & Guo, Initialization-controlled fault sensitivity and force-balance plateaus in noisy variational quantum optimization, arXiv:2611.04198",
  "2611.16115": "Shen, Jin, Yi & Guo, Phase Interference and Transverse Catalysts Govern the Noise Fragility of Long-Range Variational Quantum Circuits, arXiv:2611.16115",
  "2610.20791": "Gómez-Lurbe, Ion, Acevedo & Anglés-Castillo, Sparse-QITE: Discovering Compact Generators for Quantum Imaginary-Time Evolution via Regularization Methods, arXiv:2610.20791",
  "2610.16915": "Pankeaw & Kalasuwan, Mutual information across the commensurate–incommensurate crossover and near the Kosterlitz–Thouless point of the spin-1/2 J1–J2 Heisenberg chain, arXiv:2610.16915",
  "2610.26646": "Brodie, Shilcusky & Feiguin, Variational Block Correlated Coupled Cluster Monte Carlo, The Journal of Chemical Physics 165, 154106 (2026), doi:10.1063/5.0351856, arXiv:2610.26646",
  // The reference string of the rows QMBL already carries from this paper.
  "2611.18840": "Gapless Nature of Spin Liquid in the $S=1/2$ Kagome Heisenberg Antiferromagnet with Neural-Network Quantum States, arXiv:2611.18840",
  "2612.08449": "Baldelli & Vicentini, Large scale spectroscopy of quantum matter with quasiparticle neural quantum states, arXiv:2612.08449",
  "2611.19801": "Shrivastava & Basu, Exact environment checkpointing for memory-limited DMRG and TDVP, arXiv:2611.19801",
  "2611.32388": "Tüysüz, Deconihout, Rinaldi & Grossi, Thermal state preparation with shallow quantum circuits, arXiv:2611.32388",
  "2611.29835": "Nakata, The replication-energy limit of PQG reduced-density-matrix theory from a single-fragment semidefinite program, arXiv:2611.29835",
  "2611.35581": "Tomita & Takahashi, Time-dependent resonating Hartree–Fock theory for correlated electron–lattice dynamics: a nonorthogonal multiconfiguration variational approach, arXiv:2611.35581",
};
const PEER = { "2610.26646": true };
const VERSION = a => PEER[a]
  ? `version read: arXiv v1 text (sources/${a}.txt); the journal version (J. Chem. Phys. 165, 154106) was not read in this pass, so the row is read from the arXiv version alone`
  : `version read: arXiv v1 text (sources/${a}.txt), the only version; no journal reference on arXiv (2026-12-11)`;
// The daily watch run whose reader first proposed the row (verified_by), where it did.
const RUN = { "2611.04198": "2026-11-04", "2611.16115": "2026-11-24", "2610.20791": "2026-10-16", "2610.16915": "2026-10-16",
  "2610.26646": "2026-10-20", "2611.18840": "2026-11-19", "2612.08449": "2026-12-08", "2611.19801": "2026-11-19",
  "2611.32388": "2026-11-26", "2611.29835": "2026-11-26", "2611.35581": "2026-11-30" };

const I = {
  chain8: { id: "Heisenberg/chain_8_P", model: "Heisenberg", lattice: "chain", n_sites: 8, boundary: "P", params: {} },
  chain12: { id: "Heisenberg/chain_12_P", model: "Heisenberg", lattice: "chain", n_sites: 12, boundary: "P", params: {} },
  chain24: { id: "Heisenberg/chain_24_P", model: "Heisenberg", lattice: "chain", n_sites: 24, boundary: "P", params: {} },
  kag14: { id: "Heisenberg/kagome-14x14_588_P", model: "Heisenberg", lattice: "kagome-14x14", n_sites: 588, boundary: "P", params: {},
    cluster: "rhombic torus of 14 x 14 three-site unit cells, edge vectors 14 a1 and 14 a2 (a1, a2 the triangular Bravais vectors, 60 degrees apart), the pattern of kagome-12x12_432_P and kagome-16x16_768_P. Defined by arXiv:2611.18840: 'fully periodic L × L clusters with N = 3L2 spins, up to N = 768' (main text), Table I row L = 14" },
  ...Object.fromEntries([10, 16, 20, 24].map(L => [`tri${L}`, { id: `Heisenberg/triangular_${3 * L * L}_P`, model: "Heisenberg", lattice: "triangular", n_sites: 3 * L * L, boundary: "P", params: {},
    cluster: `rhombic torus of side sqrt(3) x ${L} lattice spacings, edge vectors ${L}(a1 + a2) and ${L}(2 a2 - a1) (a1, a2 the triangular Bravais vectors, 60 degrees apart), N = 3 x ${L}^2 = ${3 * L * L}: the cluster of triangular_108_P (L = 6). Inferred, not printed: arXiv:2612.08449 prints 'tori of N = 3L2 sites, with L up to 24' (main text) and the sizes L = ${L}, N = ${3 * L * L} (Table I), and evaluates every state projected with the 60-degree lattice rotation R (Eq. S4), so the torus is invariant under R; a period lattice invariant under the 60-degree rotation is an ideal of the Eisenstein integers, and the one of index ${3 * L * L} is unique because no prime factor of ${3 * L * L} is 1 mod 3` }])),
  j1j2: { id: "J1J2/rectangular-8x16_128_PO_0.5", model: "J1J2", lattice: "rectangular-8x16", n_sites: 128, boundary: "PO", params: { J2: 0.5 },
    cluster: "square-lattice cylinder of 8 sites around the periodic circumference and 16 along the open length, a nearest-neighbour bond along the circumference (YC8), as Heisenberg/rectangular-8x16_128_PO. Defined by arXiv:2611.19801 Sec. II D: 'Cylinders are open along their length and periodic around the circumference. They are labelled by the number of sites around the circumference and by the orientation of the lattice, with a nearest-neighbour bond direction along the circumference (YC)'; Sec. V: 'the square YC8 cylinder (16 × 8, J2 = 0.5)'; Sec. IV B: 'square YC8 (N = 128, W = 26)'" },
  tfi8: { id: "TFIsing/chain_8_P_0.5", model: "TFIsing", lattice: "chain", n_sites: 8, boundary: "P", params: { h: 0.5 } },
  tfi9: { id: "TFIsing/square_9_O_0.5", model: "TFIsing", lattice: "square", n_sites: 9, boundary: "O", params: { h: 0.5 },
    cluster: "3 x 3 square lattice, open boundaries in both directions (arXiv:2611.32388 App. D: 'All Hamiltonians use Pauli operators and open boundary conditions', Eq. (D5) with nearest-neighbour bonds, 'On 3 × 3, the same expression gives ...')" },
  hub4: { id: "Hubbard/chain_4_O_2_4", model: "Hubbard", lattice: "chain", n_sites: 4, boundary: "O", params: { Nf: 2, U: 4 } },
  hub10: { id: "Hubbard/chain_10_P_5_4", model: "Hubbard", lattice: "chain", n_sites: 10, boundary: "P", params: { Nf: 5, U: 4 } },
};

// Per-site divisor from the printed number to eps (the instance's per-site convention, units.mjs):
// spin models E/N in the S.S form, TFIsing and Hubbard E/N.
const CONV = {
  "2611.04198": "Eq. (1): H = sum over nearest-neighbour ring bonds of (Xi Xj + Yi Yj + Zi Zj) with Pauli operators, 'an even-N periodic spin-1/2 chain', N = 8: the Pauli form of the J = 1 Heisenberg ring, so the printed total is the stored total and E/N (S.S) = printed / (4 x 8). Sec. II A: 'Exact diagonalization gives the ground-state energy Egs < 0 (Egs = −14.6044 at N = 8)'.",
  "2611.16115": "Eq. (1): H = sum_{j=1}^{N} (Xj Xj+1 + Yj Yj+1 + Zj Zj+1), 'N ∈ {4, 6, 8} qubits on a periodic ring', nearest-neighbour Heisenberg antiferromagnet in the Pauli form: the printed total is the stored total, E/N (S.S) = printed / 32. The group diagonalizes exactly itself (Sec. II B and App. A: exact diagonalization checks to 9 x 10^-15 at N = 8); the value is not attributed to another work, although the companion paper arXiv:2611.04198 [45] by three of the authors prints the same number.",
  "2610.20791": "Eq. (64): H_Heis = J sum_{i=1}^{N} (Xi Xi+1 + Yi Yi+1 + Zi Zi+1) 'with periodic boundary conditions and J = 1' (Pauli form, stored as printed; E/N (S.S) = printed / 32); Table V: N = 8, D = 6, lambda = 0.03; E(tau) = <phi(tau)|H|phi(tau)> (Eq. 67), the energy of the evolved state.",
  "2610.20791tfi": "Eq. (63): H_TFIM = -J sum Zi Zi+1 - h sum Xi with Z_{N+1} := Z1 (periodic), 'J = 1 and h = 0.5 in the ordered phase' (Pauli, the instance's convention; E/N = printed / 8); Table I ordered phase: N = 8, D = 6, lambda = 0.002; E(tau) = <phi(tau)|H|phi(tau)> (Eq. 67).",
  "2610.16915": "Eq. (1): H = J1 sum Si.Si+1 + J2 sum Si.Si+2 with spin-1/2 operators, J1 = 1; App. J: 'the N = 12 Heisenberg ring' (J2 = 0, periodic): the printed value is the total in the S.S form, E/N (S.S) = printed / 12, stored as 4 x printed.",
  "2610.26646": "Eq. (1): H_XXZ = sum_<ij> [Delta Siz Sjz + (Si+ Sj- + Si- Sj+)/2], S = 1/2 operators, Delta = 1 the isotropic Heisenberg model; Sec. IV: 'a chain of length L = 24 with periodic boundary conditions'; Table I prints energies per site in the S.S form (EExact -0.444535 per site), the instance's per-site convention.",
  "2611.18840": "Eq. (1): H = J sum_<ij> Si.Sj on the kagome lattice, J > 0, S = 1/2; Table I prints the 'Variational energy per site' in the S.S form (L = 4 value -0.438156 against the exact -0.438704 quoted in Fig. 6), the instance's per-site convention; 'fully periodic L × L clusters with N = 3L2 spins'.",
  "2612.08449": "Eq. (14): H = J sum_<ij> Si.Sj with J > 0, written for the square lattice and used for the 'Triangular lattice Heisenberg model' section with the same operators; Table I prints E/N, the energy per site in the S.S form in units of J (the L = infinity entry -0.55153(1)), the instance's per-site convention; 'tori of N = 3L2 sites'.",
  "2611.19801": "Sec. II D: H = J1 sum_<ij> Si.Sj + J2 sum_<<ij>> Si.Sj, 'Si is the spin operator at site i', J1 = 1, 'On the square lattice we take J2/J1 = 0.5'; the printed energies are totals of the 128-site cylinder in the S.S form (bulk energy -0.4985 per site in the same text), E/N (S.S) = printed / 128.",
  "2611.32388": "Eq. (D5): H2D = J sum_<ij> Zi Zj + hx sum_i Xi with J = −1, hx = −0.5, 'Pauli operators and open boundary conditions' (App. D): -sum ZZ - 0.5 sum X up to the sign of the field, which the product of all Zi maps to +0.5 without changing the spectrum; values are per site ('−1.38310 per site'), E/N in the instance's Pauli convention.",
  "2611.29835": "Eq. (63): H_F = -t sum_{i=1}^{3} sum_sigma (a+_{i sigma} a_{i+1,sigma} + h.c.) + U sum_{i=1}^{4} n_i,up n_i,down, 'the open four-site Hubbard chain' with 'U/t = 4, r = 8, and NF = 4' (four electrons on eight spin orbitals: half filling, N_up = N_dn = 2 for the singlet); Table XI caption: 'Dimensionless energy per four-site Hubbard fragment (t = 1, U = 4)': the total energy of the chain, E/N = printed / 4.",
  "2611.35581": "Eq. (1): extended Hubbard model with SSH phonons on a ring, -t0 sum (1 + alpha(q_l - q_l+1)) (a+ a + h.c.) + U sum n_up n_dn + V sum n_l n_l+1 + lattice; 'half filling, with N/2 electrons of each spin ... and periodic boundary conditions', units t0 = 1; Table V test 1: 'N = 10, U = 4, V = 0', compared with the Lieb–Wu solution of the one-dimensional Hubbard model, so the electrons alone without the lattice (the plain Hubbard ring); the printed values are totals, E/N = printed / 10.",
};

const PT2_WHY = "second-order perturbation theory about the zero-field ferromagnetic state (Eq. D6), finite-order perturbation theory: error of unknown sign (RULES.md 4; assigned during source reading)";

// [instance, arxiv, convention key, line, as printed, divisor to eps, method, bound_type, where, extra]
const R = [
  ["chain8", "2611.04198", "2611.04198", 129, "−14.6044", 32, "Exact diagonalization", "exact", "Sec. II A, text: 'Exact diagonalization gives the ground-state energy Egs < 0 (Egs = −14.6044 at N = 8)'", { indep: true, proposed: true }],
  ["chain8", "2611.16115", "2611.16115", 89, "−14.6044", 32, "exact ground-state energy Eg", "exact", "Sec. II A, text: 'with exact ground-state energy Eg (Eg = −14.6044 at N = 8)'", { indep: true, proposed: true }],
  ["chain8", "2610.20791", "2610.20791", 2168, "−14.580891", 32, "QITE (D = 6)", "variational", "App. H, Table V, row QITE, column E(tau_f) (Delta E_f = 2.35 x 10^-2)", { proposed: true }],
  ["chain8", "2610.20791", "2610.20791", 2170, "−14.573858", 32, "Sparse-QITE (D = 6, λ = 0.03)", "variational", "App. H, Table V, row Sparse-QITE, column E(tau_f) (Delta E_f = 3.05 x 10^-2)", { proposed: true }],
  ["chain12", "2610.16915", "2610.16915", 2659, "−5.387390917445", 12, "Exact diagonalization", "exact", "App. J (p. 53), Exact checks: 'Exact diagonalization reproduces the ground-state energy of the N = 12 Heisenberg ring (−5.387390917445)'", { proposed: true }],
  ["chain24", "2610.26646", "2610.26646", 605, "-0.4433(5)", 1, "BCCC3 (block size 4)", "variational", "Table I, row 'L = 24(4)', column EVar; text p. 12: 'EBCCC3 = −0.4433(5)'", { proposed: true }],
  ["chain24", "2610.26646", "2610.26646", 606, "-0.4444(3)", 1, "BCCC3 (block size 6)", "variational", "Table I, row 'L = 24(6)', column EVar; text p. 12: 'EBCCC3 = −0.4444(3)'", { proposed: true }],
  ["chain24", "2610.26646", "2610.26646", 605, "-0.444535", 1, "exact result (Table I, EExact)", "exact", "Table I, rows 'L = 24(4)' and 'L = 24(6)', column EExact; text p. 12: 'compared with the exact result E0 = −0.444535'; the paper does not name the method or attribute the value", { proposed: true }],
  ["chain24", "2610.26646", "2610.26646", 636, "-0.4342(1)", 1, "BCCC3, d = 6 lowest-energy block states (block size 4)", "variational", "Table II, row Delta = 1, column 'eigenstates d = 6' (block size 4, periodic, L = 24)", {}],
  ["chain24", "2610.26646", "2610.26646", 636, "-0.4362(2)", 1, "BCCC3, d = 6 density-matrix block states (block size 4)", "variational", "Table II, row Delta = 1, column 'density matrix truncation d = 6'", {}],
  ["chain24", "2610.26646", "2610.26646", 636, "-0.4387(2)", 1, "BCCC3, d = 8 density-matrix block states (block size 4)", "variational", "Table II, row Delta = 1, column 'density matrix truncation d = 8' (the d = 16 column, -0.4433(5), is the Table I row)", {}],
  ["kag14", "2611.18840", "2611.18840", 565, "−0.435749(2)", 1, "ViT (transformer) nl=8, h=12, d=72, time-reversal symmetric, C6v A1 projected", "variational", "End Matter, Table I, row L = 14 (energy per site after the A1 projection; variance per site 0.00390(2), Veven 0.0205(1))", { proposed: true, variance: "0.00390(2)" }],
  ["kag14", "2611.18840", "2611.18840", 688, "−0.43903(44)", 1, "ViT (transformer) nl=4,6,8 layers, linear zero-variance extrapolation", "extrapolated", "End Matter, Variance Extrapolations: 'The extrapolated energies for L = 10 and 14 are −0.43837(29), and −0.43903(44), respectively' (linear fit of energy against variance over nl = 4, 6, 8 before the point-group projection, Fig. 7)", { proposed: true }],
  ...[[10, 545, "−0.5516909", "6.53"], [16, 546, "−0.5515531", "6.25"], [20, 547, "−0.5515283", "6.40"], [24, 548, "−0.5515250", "6.39"]].map(([L, line, v, s2]) =>
    [`tri${L}`, "2612.08449", "2612.08449", line, v, 1, L === 24 ? "ViT + string bond state head (F = 72, nh = 12, nl = 8, D = 4), projected with R x K and F x K (Eq. S4)" : "ViT + string bond state head (D = 4), projected with R x K and F x K (Eq. S4)", "variational",
      `End Matter, Table I, row L = ${L}, N = ${3 * L * L}, column E/N (sigma^2/N = ${s2} x 10^-4); caption: 'Statistical errors, when not shown, are less than the least significant digit reported' (no per-row error bar printed)`, { proposed: true, variance: `${s2} ×10^-4`, L }]),
  ["j1j2", "2611.19801", "2611.19801", 685, "−63.428586", 128, "DMRG, D = 3072 (two-site, dense, GPU, checkpointed environments)", "variational", "Sec. V: 'For the square YC8 cylinder (16 × 8, J2 = 0.5) the energy at D = 3072 is −63.428586, changing by 7.7 × 10−8 per sweep'", { proposed: true }],
  ["j1j2", "2611.19801", "2611.19801", 689, "−63.428584", 128, "DMRG, D = 3072, two further sweeps with tighter local solves", "variational", "Sec. V: 'Two further sweeps with tighter local solves (up to 24 matrix-vector products per solve ...) shift the energy by +2.15 × 10−6 , to −63.428584'", {}],
  ["j1j2", "2611.19801", "2611.19801", 697, "−63.436 ± 0.001", 128, "DMRG, linear extrapolation in the truncation error over the largest bond dimensions", "extrapolated", "Sec. V: 'A linear fit over the largest bond dimensions gives E0 = −63.436 ± 0.001, where the uncertainty is the spread of fits starting at D = 1024, 1536 and 2048 (Fig. 5). This fit spread is not a rigorous error bound.'", { proposed: true }],
  ["tfi8", "2610.20791", "2610.20791tfi", 2097, "−8.509061", 8, "QITE (D = 6)", "variational", "App. G, Table I, row 'Ordered QITE', column E(tau_f) (Delta E_f = 2.13 x 10^-5)", { proposed: true }],
  ["tfi8", "2610.20791", "2610.20791tfi", 2099, "−8.506222", 8, "Sparse-QITE (D = 6, λ = 0.002)", "variational", "App. G, Table I, row 'Ordered Sparse-QITE', column E(tau_f) (Delta E_f = 2.86 x 10^-3)", { proposed: true }],
  ["tfi9", "2611.32388", "2611.32388", 1648, "−1.38324", 1, "exact value", "exact", "App. D c: 'On 3 × 3, the same expression gives −1.38310 per site, compared with the exact value −1.38324'; the paper does not name the method", { proposed: true }],
  ["tfi9", "2611.32388", "2611.32388", 1647, "−1.38310", 1, "second-order perturbation theory about the zero-field ferromagnetic limit (Eq. D6)", "approximate", "App. D c, Eq. (D6) and text: 'On 3 × 3, the same expression gives −1.38310 per site'", { why: PT2_WHY }],
  ["hub4", "2611.29835", "2611.29835", 1728, "−1.9531453", 4, "FCI", "exact", "Table XI, row FCI, columns k = 1, 2, 3 (the same value per fragment)", { proposed: true }],
  ["hub10", "2611.35581", "2611.35581", 2032, "−5.8343218", 10, "Exact diagonalization", "exact", "App. B, Table V 'Tests of the exact-diagonalization code', test 1 'Ground-state energy', N = 10, U = 4, V = 0, result '−5.8343218 vs −5.8343226': the first value is the exact-diagonalization code's", { proposed: true, indep: true }],
  ["hub10", "2611.35581", "2611.35581", 2032, "−5.8343226", 10, "Lieb–Wu equations, finite ring (numerical root search)", "exact", "App. B, Table V test 1, compared with 'Lieb–Wu equations, finite ring': the second value; text: 'The Lieb–Wu equations [43] for the finite ring were solved numerically with a program originating from Ref. [44] ... The small constant energy difference in test 1 (relative 1.5 × 10−7) does not depend on U and is attributed to the tolerance of the root search'", { proposed: true, indep: true }],
];

// Training cost of the triangular states, arXiv:2612.08449 Table S1 (GPU-h per stage; every stage
// 16384 samples per iteration; GPUs are NVIDIA H200). Each size starts from the weights of the
// smaller one, so the hours are those of this size's own stages.
const TRI_COST = {
  10: { stages: "L = 10: A 1300 iterations, 8 GPUs, 124 GPU-h; B 400 iterations, 16 GPUs, 29 GPU-h", it: 1700, h: 153 },
  16: { stages: "L = 16: A 400 iterations, 16 GPUs, 173 GPU-h; B 200 iterations, 8 GPUs, 89 GPU-h", it: 600, h: 262 },
  20: { stages: "L = 20: A 300 iterations, 16 GPUs, 316 GPU-h; B 100 iterations, 16 GPUs, 117 GPU-h", it: 400, h: 433 },
  24: { stages: "L = 24: A 400 iterations, 16 GPUs, 920 GPU-h", it: 400, h: 920, n: 16 },
};
const triCompute = L => {
  const c = TRI_COST[L];
  return { parameters: null, gpu_hours: c.h, device: "NVIDIA H200", n_devices: c.n ?? null, samples: 16384, wall_clock: null, cpu_core_hours: null,
    bond_dimension: null, iterations: c.it,
    reported_as: `Table S1 caption: 'All stages use SPRING (momentum 0.9) with 16384 samples per iteration and one sweep ... GPUs are NVIDIA H200'; ${c.stages}${L === 24 ? "; main text: 'The ground-state search for the L = 24 triangular lattice calculation consumed about 900 GPU-hours on 16 × H200'; App. I: 'F = 72, a number of heads per layer nh = 12, and nℓ = 8, for a total of 587 040 encoder parameters at N = 1728'" : ""}`,
    source: "arXiv:2612.08449, Supplemental Material Table S1 (watch instances pass 2026-12-11)", scope: "row", confidence: "high",
    note: `gpu_hours and iterations are the sums over this size's stages in Table S1; the state was initialised from the weights of the next smaller size, whose stages are not included.${L === 24 ? " The 587 040 parameters are the encoder's alone (the string bond state head is not counted), so parameters stays null." : " The paper states the parameter count only for N = 1728."}` };
};

const clean = s => s.replace(/[−–]/g, "-").replace(/\s+/g, "");
const lines = {};
const linesOf = a => (lines[a] ??= fs.readFileSync(`sources/${a}.txt`, "utf8").split("\n"));
const out = [];
for (const [key, a, ck, at0, printed, div, method, bound, where, x] of R) {
  const def = I[key], L = linesOf(a), want = clean(printed).replace(/±.*/, "");
  const at = [0, -1, 1, -2, 2, -3, 3].map(d => at0 + d).find(k => clean(L[k - 1] ?? "").includes(want));
  if (at == null) throw new Error(`${a}: '${printed}' not found at line ${at0}`);
  // value, decimals and the error bar, parsed from the printed string only
  const m = clean(printed).match(/^(-?\d+\.(\d+))(?:\((\d+)\)|±(\d*\.?\d+))?$/);
  if (!m) throw new Error(`cannot parse ${printed}`);
  const dec = m[2].length, unit = 10 ** -dec;
  const sigma = m[3] != null ? +m[3] * unit : m[4] != null ? +m[4] : null;
  const exact = bound === "exact";
  out.push({
    instance_id: def.id, eps: +(+m[1] / div).toPrecision(15),
    tol: +((exact ? 1 : 0.51) * unit / div).toPrecision(3),
    ...(exact ? { precision_per_site: +(unit / div).toPrecision(3) } : {}),
    sigma_per_site: sigma == null ? null : +(sigma / div).toPrecision(6), var_per_site: null,
    arxiv: a, peer_reviewed: !!PEER[a], origin: "own", ...(x.indep ? { independent_exact: true } : {}),
    bound_type: bound, ...(x.why ? { bound_type_reason: x.why } : {}), method,
    reference: REF[a], evidence: `${where}; sources/${a}.txt line ${at}; ${VERSION(a)}`,
    convention_check: CONV[ck], reported_as: printed, confidence: "high",
    read_method: "the arXiv PDF text (pdftotext, committed as sources/" + a + ".txt) and the arXiv HTML text, read for the model definition, every section and appendix that prints an energy, and the captions; the printed string found on its line by scripts/watch_instances_2026_12_11.mjs",
    verified_by: x.proposed
      ? `two readings: the qmbl-watch reader of the daily run of ${RUN[a]}, and the reading for this pass (2026-12-11): same printed number, same per-site value, bound type and Hamiltonian`
      : "single reading for this pass (2026-12-11), after the full read of the paper's model and results",
    variance_as_reported: x.variance ?? null, defect: null,
    ...(x.L ? { compute: triCompute(x.L) } : {}),
    create: { model: def.model, lattice: def.lattice, n_sites: def.n_sites, boundary: def.boundary, params: def.params, ...(def.cluster ? { cluster: def.cluster } : {}) },
  });
}
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
console.log(`${out.length} rows on ${new Set(out.map(r => r.instance_id)).size} instances -> ${OUT}`);

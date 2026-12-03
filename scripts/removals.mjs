// Rows removed from the table, each with its `ruled` and `reason` fields (see RULES.md 11).
// The scripts that add these rows still read them from their sources; apply_removals.mjs takes
// them out after every row is in, so each removal is one entry here and the import scripts
// stay unchanged.
export const REMOVALS = [
  // Ruled 2026-11-26: the four removals of the paper's 7-digit Hubbard 4x4 exact rows (U = 7.75, 2.15, 3.6,
  // 7.75) as duplicates of VarBench's exact rows are withdrawn: VarBench's rows sit on the U their
  // scripts set and the paper's on the paper's label, two instances. The duplicates of VarBench's VMC rows
  // stay, on the instances at the paper's label, where those rows now are.
  // Duplicates: the same number carried twice. The row read from the original paper stays.
  {
    match: { instance: "Hubbard/square_256_PA_128_8", method: "AFQMC", energy: -134.25 },
    ruled: "2026-09-17: duplicate, the original paper's row stays",
    reason: "VarBench's copy of -134.25(3) from Qin, Shi & Zhang, PRB 94, 085103 (2016), Table IV, which add_exact_rows.mjs reads from the paper itself. The copy carried no bound_type.",
  },
  {
    match: { instance: "Heisenberg/square_100_O", method: "PEPS (bond dimension = 10)", energy: -251.4404 },
    ruled: "2026-09-17: duplicate, the original paper's row stays",
    reason: "VarBench's copy of the finite-PEPS energy of Liu, Dong, Han, Guo & He, PRB 95, 195154 (2017), which add_sweep2_rows.mjs carries with its error bar and that paper as the reference.",
  },
  {
    match: { instance: "Heisenberg/square_256_O", method: "PixelCNN (deep autoregressive)", energy: -658.890752 },
    ruled: "2026-09-17: duplicate, the original paper's row stays",
    reason: "The energy of Sharir, Levine, Wies, Carleo & Shashua, PRL 124, 020503 (2020) as quoted in a later paper's table; the row read from that paper itself (NAQS) stays.",
  },
  {
    match: { instance: "J1J2/square_100_P_0.5", method: "VMC (p = 2)", energy: -199.0196 },
    ruled: "2026-09-17: duplicate, the original paper's row stays",
    reason: "The two-Lanczos-step energy of Hu, Becca, Parola & Sorella, PRB 88, 060402 (2013), as Table I of arXiv:2310.05715 quotes it (-0.4975490(2) per site); the row read from Table III of arXiv:1304.2630 itself (-0.49755(1) per site) stays.",
  },
  {
    match: { instance: "Hubbard/square_64_PA_32_6", method: "VMC Hidden Fermion Determinant State Ansatz (N_hidden = 16. Single hidden layer fully connected net with alpha = 1). Soft mean-field constraint for Neel order.", energy: -42.676 },
    ruled: "2026-10-02: duplicate, the original paper's row stays (apply step of the 2026-09-29 verification pass, the duplicates rule of 2026-09-17)",
    reason: "The first author's VarBench upload (c810bdc, 2022-07-16) of the 8 x 8, U = 6 HFDS state of Robledo Moreno et al., PNAS 119, e2122059119, with a digit slip (-42.076 -> -42.676): the paper prints -0.6574(2) per site (SI Table 5, row L = 8, column U = 6), which add_worklist_rows.mjs carries from the paper itself as -42.0736, sigma 0.0128. A corrected copy would duplicate that row (qmbl-verify 2026-09-29, VA3-10-1073-pnas-2122059119#34, skeptic upheld). Its below-exact flag goes with it; the upload-only sigma 0.007 and variance 0.82(1) have no printed counterpart.",
  },
  {
    match: { instance: "Hubbard/square_36_PA_18_2", method: "VMC Hidden Fermion Determinant State Ansatz (N_hidden = 16. Single hidden layer fully connected net with alpha = 1). Soft mean-field constraint for Neel order.", energy: -76.162 },
    ruled: "2026-10-20: not an energy of its instance; duplicate of Hubbard/square_64_PA_32_2 (qmbl-verify 2026-10-20, BOUND rows)",
    reason: "VarBench's 6x6 U = 2 file repeats the 8x8 U = 2 line of the same first upload (-76.162 | 0.006 | 0.14(2); VarBench c810bdc, 21f00e5). -76.162 / 64 = -1.1900, PNAS 119, e2122059119, SI Table 5, row L = 8, column U = 2; that energy stays on Hubbard/square_64_PA_32_2. On 36 sites it lies 32.68 below the paper's printed 6x6 U = 2 value (-76.162 - (-43.4844) = -32.6776). The paper's 6x6 U = 2 value, -1.2079(1) per site = -43.4844, stays on this instance.",
  },
  {
    match: { instance: "Heisenberg/pyrochlore-2x2x2_128_P", method: "mVMC (PP + RBM + 1st step Lanczos, spin-parity projection, Number of RBM neurons: 128)", energy: -252.007 },
    ruled: "2026-10-02: duplicate, the original paper's row stays (apply step of the 2026-09-29 verification pass, the duplicates rule of 2026-09-17)",
    reason: "First author R. Pohle's VarBench upload of 2022-02-26 (380a1fe), 21 months before arXiv:2311.11561 v1, energy never updated; the paper prints the same spin-parity mVMC-RBM/Lanczos state as -0.49229(7) per site (SM Table SI, column psi+ (random), and App. B), which the table carries from the paper itself (-252.05248). The stored -252.007 is printed nowhere. The 2026-09-16 ruling to supersede the VarBench row was not applied until now (qmbl-verify 2026-09-29, VA5-hubbard-heisenberg-tfising-j1j2#21, skeptic upheld).",
  },
  {
    match: { instance: "Heisenberg/pyrochlore-3x3x3_432_P", method: "mVMC (PP + 1st step Lanczos, spin-parity projection, C3 point-group projection)", energy: -844.084 },
    ruled: "2026-10-02: duplicate, the original paper's row stays (apply step of the 2026-09-29 verification pass, the duplicates rule of 2026-09-17)",
    reason: "First author R. Pohle's VarBench upload of 2022-02-26 (7afd2cc), 21 months before arXiv:2311.11561 v1, never updated; the paper prints the same spin-parity mVMC/Lanczos state as -0.48851(3) per site (SM Table SII), which the table carries from the paper itself (-844.14528). The stored -844.084 is printed nowhere, and the linked VarBench input (RBM with 432 neurons, no C3 projection, no Lanczos step) cannot have produced it. The 2026-09-16 ruling to supersede the VarBench row was not applied until now (qmbl-verify 2026-09-29, VA5-hubbard-heisenberg-tfising-j1j2#22, skeptic upheld).",
  },
  // Declared exact, but above the exact energy (RULES.md 11).
  {
    match: { instance: "J1J2/square_36_P_0.4", method: "ED (this work)", energy: -76.283136 },
    ruled: "2026-09-18: not the exact energy, removed; the exact result stays",
    reason: "Table I of arXiv:2606.04558 prints -0.529744 per site. The ground state -76.283280827996 carried on this instance is -0.529745006 per site, which prints as -0.529745 whether rounded or truncated, so the printed number is not the exact energy at its own precision: it sits 1.006e-6 per site above it, from the same run as the four rows below (every value in that column lies above the exact energy, as a Lanczos stopped short does). The ground state carried on this instance is VarBench's ED energy (ed_lattice_symmetries.sh; -76.283280827996 / 144 = -0.5297450057 per site), which Schulz, Ziman & Poilblanc, J. Phys. I 6, 675 (1996), Table II, 36(A1) prints as -0.529745 per site; the paper's -0.529744 lies above the 10-digit VarBench value by 1.006e-6 per site, more than the 5e-7 half-width of its 6 decimals.",
  },
  {
    match: { instance: "J1J2/square_36_P_0.7", method: "ED (this work)", energy: -76.318416 },
    ruled: "2026-09-18: not the exact energy, removed; the exact result stays",
    reason: "Table I of arXiv:2606.04558 prints -0.529989 per site, which is 1.223e-5 per site (24.5x the half-width of its 6 printed decimals) above the ground state -76.320176597454 carried on this instance. Transcribed correctly; the calculation, not the reading, is off. The ground state carried on this instance is the ED energy of Schulz, Ziman & Poilblanc, J. Phys. I 6, 675 (1996), Table II, 36(B1), which prints -0.530001 per site (stored digits -0.5300012264 per site x 144, from VarBench's ED data); the paper's -0.529989 lies above the printed -0.530001 by 12 units of the sixth decimal, and the paper's own reference for its ED is that table.",
  },
  {
    match: { instance: "J1J2/square_36_P_0.8", method: "ED (this work)", energy: -84.45384 },
    ruled: "2026-09-18: not the exact energy, removed; the exact result stays",
    reason: "Table I of arXiv:2606.04558 prints -0.586485 per site, which is 1.600e-6 per site (3.2x the half-width of its 6 printed decimals) above the ground state -84.45407039473 carried on this instance. Transcribed correctly; the calculation, not the reading, is off. The ground state carried on this instance is the ED energy of Schulz, Ziman & Poilblanc, J. Phys. I 6, 675 (1996), Table II, 36(B1), which prints -0.586487 per site (stored digits -0.5864866 per site x 144, from VarBench's ED data); the paper's -0.586485 lies above the printed -0.586487 by 2 units of the sixth decimal, and the paper's own reference for its ED is that table.",
  },
  {
    match: { instance: "J1J2/square_36_P_0.9", method: "ED (this work)", energy: -93.462912 },
    ruled: "2026-09-18: not the exact energy, removed; the exact result stays",
    reason: "Table I of arXiv:2606.04558 prints -0.649048 per site, which is 4.011e-6 per site (8.0x the half-width of its 6 printed decimals) above the ground state -93.463489624054 carried on this instance. Transcribed correctly; the calculation, not the reading, is off. The ground state carried on this instance is the ED energy of Schulz, Ziman & Poilblanc, J. Phys. I 6, 675 (1996), Table II, 36(B1), which prints -0.649052 per site (stored digits -0.6490520113 per site x 144, from VarBench's ED data); the paper's -0.649048 lies above the printed -0.649052 by 4 units of the sixth decimal, and the paper's own reference for its ED is that table.",
  },
  {
    match: { instance: "J1J2/square_36_P_1", method: "ED (this work)", energy: -102.867264 },
    ruled: "2026-09-18: not the exact energy, removed; the exact result stays",
    reason: "Table I of arXiv:2606.04558 prints -0.714356 per site, which is 4.433e-6 per site (8.9x the half-width of its 6 printed decimals) above the ground state -102.867902314985 carried on this instance. Transcribed correctly; the calculation, not the reading, is off. The ground state carried on this instance is the ED energy of Schulz, Ziman & Poilblanc, J. Phys. I 6, 675 (1996), Table II, 36(B1), which prints -0.714360 per site (stored digits -0.7143604327 per site x 144, from VarBench's ED data); the paper's -0.714356 lies above the printed -0.714360 by 4 units of the sixth decimal, and the paper's own reference for its ED is that table.",
  },
  // Declared exact, but a per-site rounding times N: the producer's printed total is the row
  // (RULES.md 11; printed values only since 2026-11-26).
  {
    match: { instance: "Hubbard/square_16_P_8_8", method: "ED", energy: -8.46896 },
    ruled: "2026-09-30, reworded 2026-12-01: a per-site rounding multiplied back; the producer's printed total is the row",
    reason: "arXiv:2602.03031 Table VII (txt lines 594-601) prints the per-site ED energy -0.52931 for U/t = 8 on the 4x4 half-filled torus and credits it to Anderson et al. (its Ref. [35]). Anderson et al. (arXiv:1207.4847 Table IV, U/t = 8) print the total -8.46888 for the same cluster; -8.46888 / 16 = -0.529305, which prints as -0.52931. The stored -0.52931 x 16 = -8.46896 is that per-site rounding multiplied back to a total and lies 8e-5 below the producer's printed total; the producer's -8.46888 is carried instead (RULES.md 11).",
  },
  // Declared exact, but above other sources' printed exact energy of the same cluster beyond the
  // digits both print (RULES.md 11, 2026-12-02).
  {
    match: { instance: "Hubbard/square_16_P_8_4", method: "ED (HPhi)", energy: -13.62176 },
    ruled: "2026-12-02: a declared-exact energy above the printed exact energy of the same cluster",
    reason: "Misawa et al. (Comput. Phys. Commun. 235, 447 (2019), Table 3; arXiv:1711.11418) print the ED (HPhi) energy -0.85136 per site for the 4x4 Hubbard torus at U = 4, half filling (periodic by mVMC's documented default boundary phase 0). Anderson et al. (arXiv:1207.4847, Table IV) print the total -13.6219. -0.85136 x 16 = -13.62176 lies 1.4e-4 above it, beyond the half-units of the two last printed digits (8e-5 + 5e-5 = 1.3e-4), so it states no energy an exact row may claim. Shi & Zhang's -0.85137 per site (Phys. Rev. B 88, 125132, Table I) alone would not settle it: its interval and this one meet at -0.851365. Qin et al.'s total -13.62192 (Phys. Rev. B 94, 085103) equals 16 x -0.85137 and is not counted as a separate precision. The printed -13.6219 and -0.85137 stand.",
  },
  // Not an energy of the instance.
  ...["J1J2/triangular_108_P_0.125", "J1J2/triangular_144_P_0.125"].map(instance => ({
    match: { instance, method: "Thermodynamic-limit estimate interpolated to this size (1/L^3)" },
    ruled: "2026-09-17: not a finite-size result",
    reason: "Table III of Roth, Szabo & MacDonald, PRB 108, 054410 (2023) fills this size from the thermodynamic-limit estimate of Iqbal et al., PRB 93, 144411 (2016) and the exact 36-site energy, assuming 1/L^3 finite-size scaling. Nobody computed this cluster.",
  })),
  {
    match: { instance: "J1J2/square_100_P_0.5", method: "NQS Lanczos SLL (p = 0)", energy: -198.2508 },
    ruled: "2026-10-07: duplicate, the original paper's row stays (qmbl-verify 2026-10-07 (record-attempts pass), ruling 2)",
    reason: "arXiv:2502.01264 Table IV 'SLL (p=0)' at L = 10 is the energy of its initial state, Ref. [35]'s aCNN(C4v) (-0.495627(6), arXiv:2308.09664 Table III row aCNN(C4v), column J2/J1 = 0.5), which QMBL carries from arXiv:2308.09664 itself.",
  },
  {
    match: { instance: "J1J2/square_100_P_0.55", method: "NQS Lanczos SLL (p = 0)", energy: -193.396 },
    ruled: "2026-10-07: duplicate, the original paper's row stays (qmbl-verify 2026-10-07 (record-attempts pass), ruling 2)",
    reason: "arXiv:2502.01264 Table IV 'SLL (p=0)' at L = 10 is the energy of its initial state, Ref. [35]'s aCNN(C4v) (-0.483490(5), arXiv:2308.09664 Table III row aCNN(C4v), column J2/J1 = 0.55), which QMBL carries from arXiv:2308.09664 itself.",
  },
  // Withdrawn in review: printed in the arXiv version only; the published version dropped or
  // replaced the number.
  {
    "match": {
      "instance": "J1J2/square_36_P_0.5",
      "method": "CNN1 (VMC, 100 SR steps)",
      "energy": -72.0288
    },
    "ruled": "2026-10-15: withdrawn by the authors in review (Mach. Learn.: Sci. Technol. 4, 015035 (2023), arXiv:2204.07816)",
    "reason": "arXiv:2204.07816v1 Sec. 7.3.1 prints -0.5002 per site for CNN1 at L = 6 after 100 SR steps, an intermediate stage of a transfer-learning run. The published version describes the 6x6 -> 10x10 -> 36x36 transfer without this energy."
  },
  {
    "match": {
      "instance": "J1J2/square_64_P_0.4",
      "method": "previous work [23] (Nomura & Imada neural-network solver)",
      "energy": -134.525952
    },
    "ruled": "2026-10-15: withdrawn by the authors in review (Phys. Rev. X 11, 031034 (2021), arXiv:2005.14142)",
    "reason": "arXiv:2005.14142v1-v3 Table I prints -0.525492(4) per site for 8x8 at J2 = 0.4 (4x4 sublattice structure). The published Table I replaces it with -0.525653(1) (no sublattice structure), which QMBL carries as its own row; the arXiv value is printed nowhere in the journal version."
  },
  {
    "match": {
      "instance": "J1J2/square_64_P_0.45",
      "method": "previous work [23] (Nomura & Imada neural-network solver)",
      "energy": -130.845952
    },
    "ruled": "2026-10-15: withdrawn by the authors in review (Phys. Rev. X 11, 031034 (2021), arXiv:2005.14142)",
    "reason": "arXiv:2005.14142v1-v3 Table I prints -0.511117(4) per site for 8x8 at J2 = 0.45 (4x4 sublattice structure). The published Table I replaces it with -0.511331(1) (no sublattice structure), which QMBL carries as its own row; the arXiv value is printed nowhere in the journal version."
  },
  // qmbl-verify 2026-10-19, rulings of 2026-10-20 (passes 2026-10-16 to 10-19).
  {
   "match": {
    "instance": "Hubbard/square_16_P_4_10",
    "method": "Exact diagonalization",
    "energy": -16.1432081
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "second exact row: the instance already carries ED -16.143208170202413 (varbench@2024-10-22); the printed value is that energy to 7 decimals (|diff| 7.0e-8), so this row repeats it (RULES.md 11, duplicates: remove, keep the earlier row)",
   "source_entry": "SE-exact-recompute#3 (qmbl-verify 2026-10-19)"
  },
  // Ruled 2026-11-26 (Hubbard rows go on the U their own source prints): the paper's exact row of
  // Table II at U = 7.75 repeats the one of Table I on the same instance, no longer repeated by
  // VarBench's row (which sits on U = 7.74264).
  {
   "match": {
    "instance": "Hubbard/square_16_P_4_7.75",
    "method": "Exact diagonalization",
    "energy": -16.509154
   },
   "ruled": "2026-11-26: duplicate, the earlier row stays",
   "reason": "second exact row: the instance already carries the paper's ED -16.5091548(2) (arXiv:2111.10420 Table I, column U = 7.75, sources/2111.10420.txt line 1178); Table II prints the same value as -16.509154(8) in its U = 7.75 column (line 1193), |diff| 8.0e-7, so this row repeats it (RULES.md 11, duplicates: remove, keep the earlier row). Table II prints the same -16.509154(8) in its U = 10 column as well (line 1193), where Table I prints -16.1432081(7).",
   "source_entry": "SE-exact-recompute#5 (qmbl-verify 2026-10-19); ruled 2026-11-26 (retro-qmbl-evidence hubbard-u)"
  },
  {
   "match": {
    "instance": "Hubbard/square_16_P_5_10",
    "method": "Exact diagonalization",
    "energy": -16.9035599
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "second exact row: the instance already carries ED -16.903559984243547 (varbench@2024-10-22); the printed value is that energy to 7 decimals (|diff| 8.4e-8), so this row repeats it (RULES.md 11, duplicates: remove, keep the earlier row)",
   "source_entry": "SE-exact-recompute#6 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/rectangular-4x16_64_PO_28_8",
    "method": "HFDS (fully parametrized hidden sub-matrix)",
    "energy": -47.7824
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 2 (HFDS, 16 hidden fermions, 1-layer FFN with alpha = 6, stripe lambda = 8 mean-field constraint (varbench@2024-10-22, first-author upload of this paper)), energy -47.782. The paper's cell -0.7466(8) gives -47.7824; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 4 / arXiv Table IV, row L = 16, column \"Energy per site HFDS (PBC-OBC)\".",
   "source_entry": "SP2-arxiv-2111-10420#0 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/rectangular-4x16_64_P_28_8",
    "method": "HFDS (fully parametrized hidden sub-matrix)",
    "energy": -48.192
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 0 (HFDS, 16 hidden fermions, alpha = 6, stripe lambda = 8 (varbench@2024-10-22)), energy -48.192. The paper's cell -0.753(2) gives -48.192; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 4 / arXiv Table IV, row L = 16, column \"Energy per site HFDS (PBC-PBC)\".",
   "source_entry": "SP2-arxiv-2111-10420#1 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/rectangular-4x8_32_PO_14_8",
    "method": "HFDS (fully parametrized hidden sub-matrix)",
    "energy": -23.3888
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "The published SI prints -0.7350(6) (energy per site, units of t), the value of the authors' own VarBench upload already on the instance; this row carried arXiv v2's -23.3888. The journal SI prints -0.7350(6); arXiv v2 prints -0.7309(6), which the row stores (-23.3888). The journal value wins (brief rule 5). The first-author VarBench upload on this instance (-23.52) agrees with the journal cell, not the arXiv one.",
   "source_entry": "SP2-arxiv-2111-10420#2 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/rectangular-4x8_32_P_14_8",
    "method": "HFDS (fully parametrized hidden sub-matrix)",
    "energy": -24.4256
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 0 (HFDS, 16 hidden fermions, alpha = 14, stripe lambda = 8 (varbench@2024-10-22)), energy -24.426. The paper's cell -0.7633(7) gives -24.4256; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 4 / arXiv Table IV, row L = 8, column \"Energy per site HFDS (PBC-PBC)\".",
   "source_entry": "SP2-arxiv-2111-10420#4 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_16_P_4_10",
    "method": "HFDS (8 hidden fermions, single hidden layer, α = 32)",
    "energy": -16.1383
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 1 (HFDS, 8 hidden fermions, 1-layer FFN alpha = 32 (varbench@2024-10-22)), energy -16.1383. The paper's cell -16.1383(9) gives -16.1383; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 1 / arXiv Table I, row U = 10, column \"HFDS (α = 32)\".",
   "source_entry": "SP2-arxiv-2111-10420#43 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_16_P_4_3.6",
    "method": "HFDS (8 hidden fermions, single hidden layer, α = 32)",
    "energy": -17.69357
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 1 (HFDS, 8 hidden fermions, 1-layer FFN alpha = 32 (varbench@2024-10-22)), energy -17.69357. The paper's cell -17.69357(4) gives -17.69357; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 1 / arXiv Table I, row U = 3.6, column \"HFDS (α = 32)\".",
   "source_entry": "SP2-arxiv-2111-10420#67 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_16_P_4_7.75",
    "method": "HFDS (8 hidden fermions, single hidden layer, α = 32)",
    "energy": -16.505
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 1 (HFDS, 8 hidden fermions, 1-layer FFN alpha = 32 (varbench@2024-10-22)), energy -16.505. The paper's cell -16.505(1) gives -16.505; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 1 / arXiv Table I, row U = 7.75, column \"HFDS (α = 32)\".",
   "source_entry": "SP2-arxiv-2111-10420#82 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_16_P_5_10",
    "method": "HFDS (10 hidden fermions, α = 64) + (C4 ∩ K = 0)",
    "energy": -16.90183
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 1 (HFDS, 10 hidden fermions, alpha = 64, projected K = 0, C4 (varbench@2024-10-22)), energy -16.90183. The paper's cell -16.90183(2) gives -16.90183; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 3 / arXiv Table III, row \"HFSD (α = 64) + (C4∩K = 0)\", column U = 10 (N~ = 10 hidden fermions: main text Fig. 3 caption).",
   "source_entry": "SP2-arxiv-2111-10420#95 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_16_P_5_2.15",
    "method": "HFDS (10 hidden fermions, α = 64) + (C4 ∩ K = 0)",
    "energy": -21.211896
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 1 (HFDS, 10 hidden fermions, alpha = 64, projected K = 0, C4 (varbench@2024-10-22)), energy -21.211896. The paper's cell -21.211896(2) gives -21.211896; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 3 / arXiv Table III, row \"HFSD (α = 64) + (C4∩K = 0)\", column U = 2.15 (N~ = 10 hidden fermions: main text Fig. 3 caption).",
   "source_entry": "SP2-arxiv-2111-10420#100 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_16_P_5_3.6",
    "method": "HFDS (10 hidden fermions, α = 64) + (C4 ∩ K = 0)",
    "energy": -19.890443
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 1 (HFDS, 10 hidden fermions, alpha = 64, projected K = 0, C4 (varbench@2024-10-22)), energy -19.890443. The paper's cell -19.890443(6) gives -19.890443; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 3 / arXiv Table III, row \"HFSD (α = 64) + (C4∩K = 0)\", column U = 3.6 (N~ = 10 hidden fermions: main text Fig. 3 caption).",
   "source_entry": "SP2-arxiv-2111-10420#105 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_16_P_5_7.75",
    "method": "HFDS (10 hidden fermions, α = 64) + (C4 ∩ K = 0)",
    "energy": -17.602
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 1 (HFDS, 10 hidden fermions, alpha = 64, projected K = 0, C4 (varbench@2024-10-22)), energy -17.602. The paper's cell -17.60200(1) gives -17.602; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 3 / arXiv Table III, row \"HFSD (α = 64) + (C4∩K = 0)\", column U = 7.75 (N~ = 10 hidden fermions: main text Fig. 3 caption).",
   "source_entry": "SP2-arxiv-2111-10420#110 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_36_PA_18_4",
    "method": "HFDS (fully parametrized hidden sub-matrix)",
    "energy": -31.3812
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 0 (HFDS, 8 hidden fermions, full hidden sub-matrix, alpha = 78 (varbench@2024-10-22)), energy -31.3822. The paper's cell -0.8717(2) gives -31.3812; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 5 / arXiv Table V, row L = 6, column U = 4.",
   "source_entry": "SP2-arxiv-2111-10420#111 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_36_PA_18_6",
    "method": "HFDS (fully parametrized hidden sub-matrix)",
    "energy": -23.7924
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 0 (HFDS, 8 hidden fermions, full hidden sub-matrix, alpha = 78 (varbench@2024-10-22)), energy -23.794. The paper's cell -0.6609(4) gives -23.7924; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 5 / arXiv Table V, row L = 6, column U = 6.",
   "source_entry": "SP2-arxiv-2111-10420#112 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_36_PA_18_8",
    "method": "HFDS (fully parametrized hidden sub-matrix)",
    "energy": -19.0404
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "The published SI prints -0.5270(3) (energy per site, units of t), the value of the authors' own VarBench upload already on the instance; this row carried arXiv v2's -19.0404. The journal SI prints -0.5270(3); arXiv v2 prints -0.5289(3), which the row stores (-19.0404). The journal value wins (brief rule 5). The first-author VarBench upload on this instance (-18.9738) agrees with the journal cell, not the arXiv one. The stored -19.0404 also sits 3.0 sigma below the instan",
   "source_entry": "SP2-arxiv-2111-10420#113 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_64_PA_32_2",
    "method": "HFDS (fully parametrized hidden sub-matrix)",
    "energy": -76.16
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 0 (HFDS, 16 hidden fermions, alpha = 1, Neel mean-field constraint (varbench@2024-10-22)), energy -76.162. The paper's cell -1.1900(2) gives -76.16; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 5 / arXiv Table V, row L = 8, column U = 2.",
   "source_entry": "SP2-arxiv-2111-10420#115 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_64_PA_32_4",
    "method": "HFDS (fully parametrized hidden sub-matrix)",
    "energy": -55.1744
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 0 (HFDS, 16 hidden fermions, alpha = 1, Neel mean-field constraint (varbench@2024-10-22)), energy -55.18. The paper's cell -0.8621(4) gives -55.1744; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 5 / arXiv Table V, row L = 8, column U = 4.",
   "source_entry": "SP2-arxiv-2111-10420#116 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_64_PA_32_8",
    "method": "HFDS (fully parametrized hidden sub-matrix)",
    "energy": -33.5616
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper already on the instance: row 0 (HFDS, 16 hidden fermions, alpha = 1, Neel mean-field constraint (varbench@2024-10-22; energy corrected to -33.5616 by corrections.mjs VA3 #35)), energy -33.5616. The paper's cell -0.5244(6) gives -33.5616; the VarBench row is the authors' own upload of the same calculation (or the same ED reference). Keep one row: the older VarBench row carries the provenance; this 2026-10-16 row adds no new number. Located at SI Table 5 / arXiv Table V, row L = 8, column U = 8.",
   "source_entry": "SP2-arxiv-2111-10420#117 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "CCSD [CCMC non-initiator, linear fit in 1/M, three points excluded (rejected by the paper: disagrees with quadratic fit within 2 sigma); extrapolated: 1/M → 0 (complete basis)] (arXiv:1706.09923)",
    "energy": 47.7798615042
   },
   "ruled": "2026-10-20: a fit the source prints only to reject it is not a claim of the ground-state energy",
   "reason": "Keep as a row an alternative CBS extrapolation that the source prints but rejects? The linear fit is the one the paper discards because it disagrees with the quadratic fit within 2 sigma; its CBS value is the quadratic -0.58850(6), already a row. Fig. 1 caption (txt line 199-205): 'best fit linear line (blue, dashed, excluding three data points) giving b0 = -0.58866(5) ha'; transcription correct: the printed correlation energy is -0.58866(5) ha; the stored total adds a Hartree-Fock term handled by the HEG3D hold group, and this removal rests on the printed rejection alone; sigma 0.00005 printed, stored",
   "source_entry": "SP8-heg3d-hubbard-heg2d-heisenberg#4 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "iFCIQMC [direct linear 1/M fit including spin orbitals up to M = 4218; shown by the paper to be too negative; extrapolated: 1/M → 0 (complete basis)] (arXiv:1706.09923)",
    "energy": 47.7735515041
   },
   "ruled": "2026-10-20: a fit the source prints only to reject it is not a claim of the ground-state energy",
   "reason": "Keep as a row an alternative CBS extrapolation that the source prints but rejects? The paper prints the direct linear 1/M FCIQMC extrapolation only to show it is too negative ('This shows that it is crucial to include large numbers of virtual orbitals'); its own FCIQMC value is -0.59467(9), already a row. Sec. VI (txt line 293-294): 'Had we instead extrapolated FCIQMC directly, the results would have been -0.59497(4) ha (instead of -0.59467(9) ha) with a linear fit for rs = 0.5'; transcription correct: E = N E_HF + E_c = 14 x 3.45489439316 + (-0.59497) = 47.7735515042 Ha total (stored 47.77355",
   "source_entry": "SP8-heg3d-hubbard-heg2d-heisenberg#6 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Hubbard/square_256_P_112_8",
    "method": "HFPS (filled stripe, Table V)",
    "energy": -192.384
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper is already on Hubbard/square_256_P_112_8: 'HFPS + symmetry projection' (source literature-2025-26, -192.384, sigma 0.0256, energy_variance 16.33024, reference 'Roth, Chen, Sengupta & Georges ... arXiv:2511.07566 (Table 5)'). Table V (txt lines 1193-1200; 'Energy per site of competing phases on a 256 site'), row t′ = 0.0, column Filled Stripe prints -0.7515(1); -0.7515 x 256 = -192.384 (stored -192.384); sigma 0.0001 x 256 = 0.0256 (stored 0.0256). Remove this sweep row (the older row already carries the Table VI variance).",
   "source_entry": "SP8-heg3d-hubbard-heg2d-heisenberg#73 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Heisenberg/pyrochlore-2x2x2_32_P",
    "method": "mVMC (Table II)",
    "energy": -66.0736
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper is already on Heisenberg/pyrochlore-2x2x2_32_P: mVMC with SU(2) and symmetry projections (varbench@2024-10-22, -66.0736), reference https://journals.aps.org/prx/abstract/10.1103/PhysRevX.11.041021 (= arXiv:2101.08787). Appendix H Table II (txt lines 1122-1152), geometry 4×2^3, column mVMC, first line of the cell (energy per site) prints -0.5162(1); -0.5162 x 128 (4N, S.S to Pauli) = -66.0736 (stored -66.0736); sigma 0.0001 x 128 = 0.0128 (stored 0.0128). Remove this sweep row; if the method name or the Table II location is wanted, move it onto the VarBench row.",
   "source_entry": "SP8-heg3d-hubbard-heg2d-heisenberg#135 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Heisenberg/pyrochlore-3x3x3_108_P",
    "method": "mVMC (Table II)",
    "energy": -210.4272
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper is already on Heisenberg/pyrochlore-3x3x3_108_P: mVMC with SU(2) and symmetry projections (varbench@2024-10-22, -210.4272), reference https://journals.aps.org/prx/abstract/10.1103/PhysRevX.11.041021 (= arXiv:2101.08787). Appendix H Table II (txt lines 1122-1152), geometry 4×3^3, column mVMC, first line of the cell (energy per site) prints -0.4871(1); -0.4871 x 432 (4N, S.S to Pauli) = -210.4272 (stored -210.4272); sigma 0.0001 x 432 = 0.0432 (stored 0.0432). Remove this sweep row; if the method name or the Table II location is wanted, move it onto the VarBench r",
   "source_entry": "SP8-heg3d-hubbard-heg2d-heisenberg#137 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Heisenberg/pyrochlore-3x3x3_108_P",
    "method": "NQS CNN (Table II)",
    "energy": -208.4832
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper is already on Heisenberg/pyrochlore-3x3x3_108_P: CNN NQS with symmetry projections (varbench@2024-10-22, -208.4832), reference https://journals.aps.org/prx/abstract/10.1103/PhysRevX.11.041021 (= arXiv:2101.08787). Appendix H Table II (txt lines 1122-1152), geometry 4×3^3, column NQS CNN, first line of the cell (energy per site) prints -0.4826(2); -0.4826 x 432 (4N, S.S to Pauli) = -208.4832 (stored -208.4832); sigma 0.0002 x 432 = 0.0864 (stored 0.0864). Remove this sweep row; if the method name or the Table II location is wanted, move it onto the VarBench row.",
   "source_entry": "SP8-heg3d-hubbard-heg2d-heisenberg#138 (qmbl-verify 2026-10-19)"
  },
  {
   "match": {
    "instance": "Heisenberg/pyrochlore-4x4x4_256_P",
    "method": "mVMC (Table II)",
    "energy": -494.6944
   },
   "ruled": "2026-10-20: duplicate, the earlier row stays",
   "reason": "Same number from the same paper is already on Heisenberg/pyrochlore-4x4x4_256_P: mVMC with SU(2) and symmetry projections (varbench@2024-10-22, -494.6944), reference https://journals.aps.org/prx/abstract/10.1103/PhysRevX.11.041021 (= arXiv:2101.08787). Appendix H Table II (txt lines 1122-1152), geometry 4×4^3, column mVMC, first line of the cell (energy per site) prints -0.4831(1); -0.4831 x 1024 (4N, S.S to Pauli) = -494.6944 (stored -494.6944); sigma 0.0001 x 1024 = 0.1024 (stored 0.1024). Remove this sweep row; if the method name or the Table II location is wanted, move it onto the VarBench",
   "source_entry": "SP8-heg3d-hubbard-heg2d-heisenberg#139 (qmbl-verify 2026-10-19)"
  },
  // Basis-size series (RULES.md 12.3, 2026-10-20).
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "i-FCIQMC (M = 114 spin orbitals)",
    "energy": 47.8516215043
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "i-FCIQMC (M = 186 spin orbitals)",
    "energy": 47.8096215043
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "i-FCIQMC (M = 358 spin orbitals)",
    "energy": 47.7888215042
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "i-FCIQMC (M = 778 spin orbitals)",
    "energy": 47.7792215043
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "i-FCIQMC (M = 1850 spin orbitals)",
    "energy": 47.7749215042
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "i-FCIQMC (M = 2368 spin orbitals)",
    "energy": 47.7746215043
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 57 plane waves (114 spin orbitals), time step 0.005 a.u., 2880 walkers; PAUXY] (arXiv:1905.04361)",
    "energy": 47.8512215042
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (114 of 4218 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 93 plane waves (186 spin orbitals), time step 0.005 a.u., 2880 walkers; PAUXY] (arXiv:1905.04361)",
    "energy": 47.8093215041
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (186 of 4218 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 179 plane waves (358 spin orbitals), time step 0.005 a.u., 2880 walkers; PAUXY] (arXiv:1905.04361)",
    "energy": 47.7891215042
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (358 of 4218 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 389 plane waves (778 spin orbitals), time step 0.005 a.u., 2880 walkers; PAUXY] (arXiv:1905.04361)",
    "energy": 47.7804215042
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (778 of 4218 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 925 plane waves (1850 spin orbitals), time step 0.005 a.u., 2880 walkers; PAUXY] (arXiv:1905.04361)",
    "energy": 47.7765215042
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (1850 of 4218 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 1189 plane waves (2378 spin orbitals), time step 0.005 a.u., 2880 walkers; PAUXY] (arXiv:1905.04361)",
    "energy": 47.7764215041
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (2378 of 4218 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 1213 plane waves (2426 spin orbitals), time step 0.005 a.u., 2880 walkers; PAUXY] (arXiv:1905.04361)",
    "energy": 47.7759215042
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (2426 of 4218 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_0.5",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 1419 plane waves (2838 spin orbitals), time step 0.005 a.u., 2880 walkers; PAUXY] (arXiv:1905.04361)",
    "energy": 47.7760215043
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (2838 of 4218 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_1",
    "method": "i-FCIQMC (M = 114 spin orbitals)",
    "energy": 8.03037060354
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_1",
    "method": "i-FCIQMC (M = 186 spin orbitals)",
    "energy": 7.99055060353
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_1",
    "method": "i-FCIQMC (M = 358 spin orbitals)",
    "energy": 7.97258060354
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_1",
    "method": "i-FCIQMC (M = 778 spin orbitals)",
    "energy": 7.96498060354
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_1",
    "method": "i-FCIQMC (M = 1850 spin orbitals)",
    "energy": 7.96208060354
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_1",
    "method": "i-FCIQMC (M = 2368 spin orbitals)",
    "energy": 7.96098060353
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_1",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 179 plane waves (358 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": 7.97278060354
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (358 of 4218 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_1",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 1189 plane waves (2378 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": 7.96128060354
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (2378 of 4218 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_2",
    "method": "i-FCIQMC (M = 114 spin orbitals)",
    "energy": -0.0616547353716
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_2",
    "method": "i-FCIQMC (M = 186 spin orbitals)",
    "energy": -0.098154735371
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_2",
    "method": "i-FCIQMC (M = 358 spin orbitals)",
    "energy": -0.11295473537
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_2",
    "method": "i-FCIQMC (M = 778 spin orbitals)",
    "energy": -0.118454735371
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_2",
    "method": "i-FCIQMC (M = 1850 spin orbitals)",
    "energy": -0.120554735371
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_2",
    "method": "i-FCIQMC (M = 2368 spin orbitals)",
    "energy": -0.120454735372
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_2",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 81 plane waves (162 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": -0.0955547353716
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (162 of 4218 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_2",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 925 plane waves (1850 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": -0.121254735371
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (1850 of 4218 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_3",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 81 plane waves (162 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": -1.01579094295
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (162 of 1850 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_3",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 179 plane waves (358 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": -1.02909094295
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (358 of 1850 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_5",
    "method": "i-FCIQMC (M = 114 spin orbitals)",
    "energy": -1.07704870306
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_5",
    "method": "i-FCIQMC (M = 186 spin orbitals)",
    "energy": -1.10534870306
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_5",
    "method": "i-FCIQMC (M = 358 spin orbitals)",
    "energy": -1.11424870306
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_5",
    "method": "i-FCIQMC (M = 778 spin orbitals)",
    "energy": -1.11654870306
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_5",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 179 plane waves (358 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": -1.08264870306
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (358 of 778 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_5",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 57 plane waves (114 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": -1.05474870306
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (114 of 778 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_5",
    "method": "RHF+ph-AFQMC [single-determinant RHF trial, basis M = 93 plane waves (186 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": -1.08024870306
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (186 of 778 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_5",
    "method": "UHF+ph-AFQMC [UHF trial with RHF initial wavefunction (spin projection), basis M = 57 plane waves (114 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": -1.05625870306
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (114 of 778 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_5",
    "method": "UHF+ph-AFQMC [UHF trial with RHF initial wavefunction (spin projection), basis M = 93 plane waves (186 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": -1.08091870306
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (186 of 778 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_5",
    "method": "NOMSD+ph-AFQMC [ten-determinant NOMSD trial from projected Hartree-Fock, basis M = 57 plane waves (114 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": -1.06364870306
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (114 of 778 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_14_P_7_7_5",
    "method": "NOMSD+ph-AFQMC [ten-determinant NOMSD trial from projected Hartree-Fock, basis M = 93 plane waves (186 spin orbitals), time step 0.005 a.u., 2880 walkers; QMCPACK] (arXiv:1905.04361)",
    "energy": -1.09114870306
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A smaller basis (186 of 778 spin orbitals) of a basis-size series in arXiv:1905.04361 (Lee, Malone & Morales): every basis size approximates the same ground state at a lower resolution, and the paper's result is AFQMC at its largest basis for this trial state, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_54_P_27_27_0.5",
    "method": "i-FCIQMC (2M = 2838 spin orbitals)",
    "energy": 173.92644
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  {
   "match": {
    "instance": "HEG3D/sc_54_P_27_27_1",
    "method": "i-FCIQMC (2M = 2838 spin orbitals)",
    "energy": 28.65942
   },
   "ruled": "2026-10-20: of a basis-size series only the basis limit, or else the largest basis, is a row",
   "reason": "A finite-basis step of a basis-size series in arXiv:1201.4691: every basis size approximates the same ground state at a lower resolution, and the paper's result is its complete-basis-limit value, which stays."
  },
  // qmbl-verify 2026-11-11: held rows.
  {
    "match": {
      "instance": "Hubbard/square_256_P_112_8",
      "method": "fPEPS (D = 16)",
      "energy": -193.152
    },
    "ruled": "2026-11-11: held, the energy is not an expectation value of the stated state (qmbl-verify 2026-11-11)",
    "reason": "Table S4 of arXiv:2610.30321 prints fPEPS (D = 16) -0.7545(15) per site on 16 x 16, t' = 0. SM Sec. VI A-B: the energy is evaluated by a cluster approximation (open clusters of radius r, environment beyond in belief-propagation form) and fitted over chi = 192, 256, 384 with a convergence-in-r noise term (Eqs. S24-S25), so it is neither a strict upper bound nor one of the extrapolations RULES.md 4 names. Held until its bound type is settled; the extrapolated fPEPS row of the same table stays."
  },
  // qmbl-verify 2026-11-28: the rows of the 2026-11-26 citation screen.
  {
    "match": {
      "instance": "TFIsing/square_100_O_3",
      "method": "Euclidean 2DRNN, hidden 60",
      "energy": -316.8717
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_100_O_3",
      "method": "Lorentz 2DRNN (L_max=2.0), hidden 60",
      "energy": -316.8919
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_100_O_3",
      "method": "Euclidean RNN (1D unrolled)",
      "energy": -308.6596
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_100_O_3",
      "method": "Poincare RNN (1D unrolled)",
      "energy": -311.4692
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_100_O_3",
      "method": "Lorentz RNN (1D unrolled)",
      "energy": -312.2401
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_100_O_3",
      "method": "Euclidean GRU (1D unrolled)",
      "energy": -313.9553
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_100_O_3",
      "method": "Poincare GRU (1D unrolled)",
      "energy": -314.9809
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_144_O_2",
      "method": "Euclidean 2DRNN, hidden 60",
      "energy": -346.761800064
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_144_O_2",
      "method": "Lorentz 2DRNN (L_max=2.0), hidden 60",
      "energy": -346.3065
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_144_O_3",
      "method": "Euclidean 2DRNN, hidden 60",
      "energy": -456.8643
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_144_O_3",
      "method": "Lorentz 2DRNN (L_max=2.0), hidden 60",
      "energy": -456.912099936
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_144_O_3",
      "method": "Euclidean RNN (1D unrolled)",
      "energy": -444.760899984
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_144_O_3",
      "method": "Poincare RNN (1D unrolled)",
      "energy": -444.781599984
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_144_O_3",
      "method": "Lorentz RNN (1D unrolled)",
      "energy": -445.272900048
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_144_O_3",
      "method": "Euclidean GRU (1D unrolled)",
      "energy": -452.006199936
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_144_O_3",
      "method": "Poincare GRU (1D unrolled)",
      "energy": -453.820400064
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_144_O_3",
      "method": "Lorentz GRU (1D unrolled)",
      "energy": -452.900400048
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_144_O_4",
      "method": "Euclidean 2DRNN, hidden 60",
      "energy": -593.354000016
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_144_O_4",
      "method": "Lorentz 2DRNN (L_max=2.0), hidden 60",
      "energy": -593.321600016
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_64_O_3",
      "method": "Euclidean 2DRNN, hidden 50",
      "energy": -202.3914
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_64_O_3",
      "method": "Lorentz 2DRNN (L_max=2.0), hidden 50",
      "energy": -202.4538
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_64_O_3",
      "method": "Euclidean RNN (1D unrolled)",
      "energy": -197.847100032
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_64_O_3",
      "method": "Poincare RNN (1D unrolled)",
      "energy": -201.301899968
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_64_O_3",
      "method": "Lorentz RNN (1D unrolled)",
      "energy": -200.5496
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_64_O_3",
      "method": "Euclidean GRU (1D unrolled)",
      "energy": -200.946699968
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_64_O_3",
      "method": "Poincare GRU (1D unrolled)",
      "energy": -201.658500032
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "TFIsing/square_64_O_3",
      "method": "Lorentz GRU (1D unrolled)",
      "energy": -200.799100032
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A mean over three independently trained states (seeds 111, 222, 333) in arXiv:2606.25600: the energy of no single state; the best seed, which the paper prints, is carried."
  },
  {
    "match": {
      "instance": "J1J2/square_64_P_0.5",
      "method": "ViT with SR",
      "energy": -127.64592
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "The same number from the same work: the thesis chapter reproduces arXiv:2609.23334 (Fig. 5(b)), whose row is carried."
  },
  {
    "match": {
      "instance": "J1J2/square_64_P_0.5",
      "method": "ViT with MS-SR",
      "energy": -127.6435648
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "The same number from the same work: the thesis chapter reproduces arXiv:2609.23334 (Fig. 5(b)), whose row is carried."
  },
  {
    "match": {
      "instance": "J1J2/square_64_P_0.5",
      "method": "ViT with SR",
      "energy": -127.64448
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "The same number from the same work: the thesis chapter reproduces arXiv:2609.23334 (Fig. 5(b)), whose row is carried."
  },
  {
    "match": {
      "instance": "J1J2/square_64_P_0.5",
      "method": "ViT with MS-SR",
      "energy": -127.649024
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "The same number from the same work: the thesis chapter reproduces arXiv:2609.23334 (Fig. 5(b)), whose row is carried."
  },
  {
    "match": {
      "instance": "J1J2/square_64_P_0.5",
      "method": "ViT with SR",
      "energy": -127.6462912
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "The same number from the same work: the thesis chapter reproduces arXiv:2609.23334 (Fig. 5(b)), whose row is carried."
  },
  {
    "match": {
      "instance": "J1J2/square_64_P_0.5",
      "method": "ViT with MS-SR",
      "energy": -127.6462208
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "The same number from the same work: the thesis chapter reproduces arXiv:2609.23334 (Fig. 5(b)), whose row is carried."
  },
  {
    "match": {
      "instance": "J1J2/square_64_P_0.5",
      "method": "ViT with SR",
      "energy": -127.6453952
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "The same number from the same work: the thesis chapter reproduces arXiv:2609.23334 (Fig. 5(b)), whose row is carried."
  },
  {
    "match": {
      "instance": "J1J2/square_64_P_0.5",
      "method": "ViT with MS-SR",
      "energy": -127.6458752
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "The same number from the same work: the thesis chapter reproduces arXiv:2609.23334 (Fig. 5(b)), whose row is carried."
  },
  {
    "match": {
      "instance": "J1J2/square_64_P_0.5",
      "method": "ViT with MS-SR",
      "energy": -127.6475776
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "The same number from the same work: the thesis chapter reproduces arXiv:2609.23334 (Fig. 5(b)), whose row is carried."
  },
  {
    "match": {
      "instance": "HEG3D/sc_14_P_7_7_2",
      "method": "MP-NQS",
      "energy": -0.469896
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "Added a second time by the 2026-11-26 pass with a spurious factor 4 (spin-model convention applied to an electron-gas row); the row read from the same paper on 2026-10-16 is carried."
  },
  {
    "match": {
      "instance": "HEG3D/sc_14_P_7_7_2",
      "method": "FermiNet (ndet=16)",
      "energy": -0.471308000016
    },
    "ruled": "2026-11-28 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "Added a second time by the 2026-11-26 pass with a spurious factor 4 (spin-model convention applied to an electron-gas row); the row read from the same paper on 2026-10-16 is carried."
  },
  {
    "match": {
      "instance": "Heisenberg/pyrochlore-4x4x4_256_P",
      "method": "generalized RVB ansatz, unrestricted optimisation, finite-depth BFGS, L=4",
      "energy": -497.152
    },
    "ruled": "2026-11-29 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "The same result as the carried row of arXiv:2509.13746 (authors' measurement -497.238062785): this row stores the printed rounding, -0.4855 J/site x 1024."
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-12x12_432_P",
      "method": "fermionic RVB (Gutzwiller-projected) variational state, SR optimisation",
      "energy": -740.600064
    },
    "ruled": "2026-11-29 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "Not an own calculation of arXiv:2309.04363: the value is 432 x the U(1) Dirac energy -0.4286 per site that the paper quotes from Refs. [13,17], with no method, sample count or boundary condition given for it. The 432-site row of Ref. [13] (cond-mat/0611414) is carried."
  },
  {
    "match": {
      "instance": "J1J2/square_100_P_0.5",
      "method": "PWO, complex patch-autoregressive transformer (2x2 patches, depth 8, width 96), zero-magnetization sampling, no symmetries",
      "energy": -195.6
    },
    "ruled": "2026-11-29 (qmbl-verify 2026-11-28 of the 2026-11-26 citation-screen rows)",
    "reason": "A point on a running training curve, not a final estimate: 'reaches -195.6 after 24 hours, and keeps decreasing' (arXiv:2607.02292v1, App. D.6); no evaluation sample count, error bar or variance is given."
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-12x12_432_P",
      "method": "Gutzwiller-projected U(1) Dirac SL [0,pi], VMC",
      "energy": -740.67264
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates the row 'U(1) Dirac SL (NN)' -740.67264 (sigma 0.03456) on Heisenberg/kagome-12x12_432_P (source sweep-allresults-2026-11-12, Ran, Hermele, Lee & Wen, PRL 98, 117205 (2007), cond-mat/0611414, Table I SL-[0, pi], 12x12x3 column). New J. Phys. 14, 115031 (2012) Sec. 3 (publisher PDF line 463-465; arXiv:1203.3421v2 txt line 503-505) prints 'On a 432-site cluster its energy per site is E/J1"
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-2r3x2r3-4x4_576_P",
      "method": "Gutzwiller-projected U(1) Dirac SL [0,pi], VMC",
      "energy": -987.63264
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates the row 'U(1) Dirac state [0, π] (n.n.)' -987.63264 (sigma 0.02304) on Heisenberg/kagome-2r3x2r3-4x4_576_P (source sweep-allresults-2026-11-12, Iqbal, Becca & Poilblanc, PRB 83, 100404(R) (2011), arXiv:1011.3954, page 2 'Its energy per site is E/J1 = −0.42866(1)'). New J. Phys. 14, 115031 (2012) Sec. 3 (publisher PDF line 465-466; arXiv:1203.3421v2 txt line 505-506) prints 'For the 576-"
  },
  {
    "match": {
      "instance": "Heisenberg/square_100_O",
      "method": "PEPS D=10, GO",
      "energy": -251.4404
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Same number from the same paper is already on the instance: Heisenberg/square_100_O row 15: 'VMC' -251.4404 (sigma 0.0008), reference 'Liu, Dong, Han, Guo & He, Gradient optimization of finite projected entangled pair states, Phys. Rev. B 95, 195154 (2017)', source sweep-tables-2026-09-14 (read via arXiv:2605.13807 Table 2, second-read against arXiv:1611.09467v3). The new row (-0.628601(2) per sit"
  },
  {
    "match": {
      "instance": "Heisenberg/square_256_O",
      "method": "PEPS D=10, GO",
      "energy": -658.832384
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Same number from the same paper is already on the instance: Heisenberg/square_256_O row 2: 'VMC' -658.832384 (sigma 0.003072), reference 'Liu, Dong, Han, Guo & He, Gradient optimization of finite projected entangled pair states, Phys. Rev. B 95, 195154 (2017)', source sweep-tables-2026-09-14. The new row (-0.643391(3) per site, Table II, row D = 10, column L = 16) repeats it; the loader's duplicat"
  },
  {
    "match": {
      "instance": "HEG2D/square_58_P_29_29_1",
      "method": "FN-DMC, plane-wave nodes, N=58",
      "energy": -11.6754
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Another Hamiltonian than the instance's: The finite-N energy is for a different Hamiltonian than the instance's Ewald one (RULES.md 12.2). arXiv v4 and the PRL text: 'Long-ranged interactions are dealt with by a model potential (Eq. (68) of Ref. [16]) which has been shown to give smaller finite-size corrections than Ewald sums for the electron gas.' Ref. [16] = Fraser et al., Phys. Rev. B 53, 1814 (1996); its Eq. (68) (journal PDF read) "
  },
  {
    "match": {
      "instance": "HEG2D/square_58_P_29_29_1",
      "method": "FN-DMC, backflow nodes, N=58",
      "energy": -11.81576
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Another Hamiltonian than the instance's: The finite-N energy is for a different Hamiltonian than the instance's Ewald one (RULES.md 12.2). arXiv v4 and the PRL text: 'Long-ranged interactions are dealt with by a model potential (Eq. (68) of Ref. [16]) which has been shown to give smaller finite-size corrections than Ewald sums for the electron gas.' Ref. [16] = Fraser et al., Phys. Rev. B 53, 1814 (1996); its Eq. (68) (journal PDF read) "
  },
  {
    "match": {
      "instance": "HEG2D/square_58_P_29_29_10",
      "method": "FN-DMC, plane-wave nodes, N=58",
      "energy": -4.9456948
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Another Hamiltonian than the instance's: The finite-N energy is for a different Hamiltonian than the instance's Ewald one (RULES.md 12.2). arXiv v4 and the PRL text: 'Long-ranged interactions are dealt with by a model potential (Eq. (68) of Ref. [16]) which has been shown to give smaller finite-size corrections than Ewald sums for the electron gas.' Ref. [16] = Fraser et al., Phys. Rev. B 53, 1814 (1996); its Eq. (68) (journal PDF read) "
  },
  {
    "match": {
      "instance": "HEG2D/square_58_P_29_29_10",
      "method": "FN-DMC, backflow nodes, N=58",
      "energy": -4.954766
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Another Hamiltonian than the instance's: The finite-N energy is for a different Hamiltonian than the instance's Ewald one (RULES.md 12.2). arXiv v4 and the PRL text: 'Long-ranged interactions are dealt with by a model potential (Eq. (68) of Ref. [16]) which has been shown to give smaller finite-size corrections than Ewald sums for the electron gas.' Ref. [16] = Fraser et al., Phys. Rev. B 53, 1814 (1996); its Eq. (68) (journal PDF read) "
  },
  {
    "match": {
      "instance": "HEG2D/square_58_P_29_29_20",
      "method": "FN-DMC, plane-wave nodes, N=58",
      "energy": -2.681978
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Another Hamiltonian than the instance's: The finite-N energy is for a different Hamiltonian than the instance's Ewald one (RULES.md 12.2). arXiv v4 and the PRL text: 'Long-ranged interactions are dealt with by a model potential (Eq. (68) of Ref. [16]) which has been shown to give smaller finite-size corrections than Ewald sums for the electron gas.' Ref. [16] = Fraser et al., Phys. Rev. B 53, 1814 (1996); its Eq. (68) (journal PDF read) "
  },
  {
    "match": {
      "instance": "HEG2D/square_58_P_29_29_20",
      "method": "FN-DMC, backflow nodes, N=58",
      "energy": -2.684414
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Another Hamiltonian than the instance's: The finite-N energy is for a different Hamiltonian than the instance's Ewald one (RULES.md 12.2). arXiv v4 and the PRL text: 'Long-ranged interactions are dealt with by a model potential (Eq. (68) of Ref. [16]) which has been shown to give smaller finite-size corrections than Ewald sums for the electron gas.' Ref. [16] = Fraser et al., Phys. Rev. B 53, 1814 (1996); its Eq. (68) (journal PDF read) "
  },
  {
    "match": {
      "instance": "HEG2D/square_58_P_29_29_30",
      "method": "FN-DMC, plane-wave nodes, N=58",
      "energy": -1.851534
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Another Hamiltonian than the instance's: The finite-N energy is for a different Hamiltonian than the instance's Ewald one (RULES.md 12.2). arXiv v4 and the PRL text: 'Long-ranged interactions are dealt with by a model potential (Eq. (68) of Ref. [16]) which has been shown to give smaller finite-size corrections than Ewald sums for the electron gas.' Ref. [16] = Fraser et al., Phys. Rev. B 53, 1814 (1996); its Eq. (68) (journal PDF read) "
  },
  {
    "match": {
      "instance": "HEG2D/square_58_P_29_29_30",
      "method": "FN-DMC, backflow nodes, N=58",
      "energy": -1.852578
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Another Hamiltonian than the instance's: The finite-N energy is for a different Hamiltonian than the instance's Ewald one (RULES.md 12.2). arXiv v4 and the PRL text: 'Long-ranged interactions are dealt with by a model potential (Eq. (68) of Ref. [16]) which has been shown to give smaller finite-size corrections than Ewald sums for the electron gas.' Ref. [16] = Fraser et al., Phys. Rev. B 53, 1814 (1996); its Eq. (68) (journal PDF read) "
  },
  {
    "match": {
      "instance": "HEG2D/square_58_P_29_29_5",
      "method": "FN-DMC, plane-wave nodes, N=58",
      "energy": -8.649772
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Another Hamiltonian than the instance's: The finite-N energy is for a different Hamiltonian than the instance's Ewald one (RULES.md 12.2). arXiv v4 and the PRL text: 'Long-ranged interactions are dealt with by a model potential (Eq. (68) of Ref. [16]) which has been shown to give smaller finite-size corrections than Ewald sums for the electron gas.' Ref. [16] = Fraser et al., Phys. Rev. B 53, 1814 (1996); its Eq. (68) (journal PDF read) "
  },
  {
    "match": {
      "instance": "HEG2D/square_58_P_29_29_5",
      "method": "FN-DMC, backflow nodes, N=58",
      "energy": -8.672044
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Another Hamiltonian than the instance's: The finite-N energy is for a different Hamiltonian than the instance's Ewald one (RULES.md 12.2). arXiv v4 and the PRL text: 'Long-ranged interactions are dealt with by a model potential (Eq. (68) of Ref. [16]) which has been shown to give smaller finite-size corrections than Ewald sums for the electron gas.' Ref. [16] = Fraser et al., Phys. Rev. B 53, 1814 (1996); its Eq. (68) (journal PDF read) "
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-4x4_48_P",
      "method": "U(1) Dirac spin liquid, Gutzwiller-projected, 0 Lanczos steps (VMC)",
      "energy": -82.435392
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates the row \"U(1) Dirac spin liquid, 0-LS (VMC)\" -82.435392 (sigma 7.68e-05) on Heisenberg/kagome-4x4_48_P (data row 6), cited to Iqbal, Becca, Sorella & Poilblanc, Phys. Rev. B 87, 060405 (2013), arXiv:1209.1858 (source sweep-allresults-2026-11-11). arXiv:1311.5038v2 Table I (Size 48, column 0-LS (S = 0)) prints -0.4293510(4) per site; arXiv:1209.1858 Table I prints the same S = 0 cell to "
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-4x4_48_P",
      "method": "U(1) Dirac spin liquid with p=1 Lanczos step (VMC)",
      "energy": -83.5691904
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates the row \"U(1) Dirac spin liquid, 1-LS (VMC)\" -83.5691904 (sigma 5.76e-05) on Heisenberg/kagome-4x4_48_P (data row 7), cited to Iqbal, Becca, Sorella & Poilblanc, Phys. Rev. B 87, 060405 (2013), arXiv:1209.1858 (source sweep-allresults-2026-11-11). arXiv:1311.5038v2 Table I (Size 48, column 1-LS (S = 0)) prints -0.4352562(3) per site; arXiv:1209.1858 Table I prints the same S = 0 cell to"
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-4x4_48_P",
      "method": "U(1) Dirac spin liquid with p=2 Lanczos steps (VMC)",
      "energy": -83.848704
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates the row \"U(1) Dirac spin liquid, 2-LS (VMC)\" -83.848704 (sigma 0.000192) on Heisenberg/kagome-4x4_48_P (data row 8), cited to Iqbal, Becca, Sorella & Poilblanc, Phys. Rev. B 87, 060405 (2013), arXiv:1209.1858 (source sweep-allresults-2026-11-11). arXiv:1311.5038v2 Table I (Size 48, column 2-LS (S = 0)) prints -0.436712(1) per site; arXiv:1209.1858 Table I prints the same S = 0 cell to e"
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-4x4_48_P",
      "method": "U(1) Dirac spin liquid, zero-variance extrapolation of p=0,1,2 Lanczos energies (quadratic fit)",
      "energy": -84.06624
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates the row \"Zero-variance extrapolation of VMC (0,1,2 Lanczos steps)\" -84.06624 (sigma 0.000768) on Heisenberg/kagome-4x4_48_P (data row 12), cited to Iqbal, Becca, Sorella & Poilblanc, Phys. Rev. B 87, 060405 (2013), arXiv:1209.1858 (source sweep-allresults-2026-11-11). arXiv:1311.5038v2 Table I (Size 48, column Ground state (bold, zero-variance)) prints -0.437845(4) per site; arXiv:1209."
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-6x6_108_P",
      "method": "U(1) Dirac spin liquid with p=1 Lanczos step (VMC)",
      "energy": -187.5325824
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates the row \"U(1) Dirac spin liquid, 1-LS (VMC)\" -187.5325824 (sigma 0.000216) on Heisenberg/kagome-6x6_108_P (data row 8), cited to Iqbal, Becca, Sorella & Poilblanc, Phys. Rev. B 87, 060405 (2013), arXiv:1209.1858 (source sweep-allresults-2026-11-11). arXiv:1311.5038v2 Table I (Size 108, column 1-LS (S = 0)) prints -0.4341032(5) per site; arXiv:1209.1858 Table I prints the same S = 0 cell"
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-6x6_108_P",
      "method": "U(1) Dirac spin liquid with p=2 Lanczos steps (VMC)",
      "energy": -188.259984
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates the row \"U(1) Dirac spin liquid, 2-LS (VMC)\" -188.259984 (sigma 0.001296) on Heisenberg/kagome-6x6_108_P (data row 9), cited to Iqbal, Becca, Sorella & Poilblanc, Phys. Rev. B 87, 060405 (2013), arXiv:1209.1858 (source sweep-allresults-2026-11-11). arXiv:1311.5038v2 Table I (Size 108, column 2-LS (S = 0)) prints -0.435787(3) per site; arXiv:1209.1858 Table I prints the same S = 0 cell t"
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-6x6_108_P",
      "method": "U(1) Dirac spin liquid, zero-variance extrapolation of p=0,1,2 Lanczos energies (quadratic fit)",
      "energy": -188.860896
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates the row \"Zero-variance extrapolation of VMC (0,1,2 Lanczos steps)\" -188.860896 (sigma 0.003888) on Heisenberg/kagome-6x6_108_P (data row 13), cited to Iqbal, Becca, Sorella & Poilblanc, Phys. Rev. B 87, 060405 (2013), arXiv:1209.1858 (source sweep-allresults-2026-11-11). arXiv:1311.5038v2 Table I (Size 108, column Ground state (bold, zero-variance)) prints -0.437178(9) per site; arXiv:1"
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-8x8_192_P",
      "method": "U(1) Dirac spin liquid with p=1 Lanczos step (VMC)",
      "energy": -332.8881408
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates the row \"U(1) Dirac spin liquid, 1-LS (VMC)\" -332.8881408 (sigma 0.000384) on Heisenberg/kagome-8x8_192_P (data row 7), cited to Iqbal, Becca, Sorella & Poilblanc, Phys. Rev. B 87, 060405 (2013), arXiv:1209.1858 (source sweep-allresults-2026-11-11). arXiv:1311.5038v2 Table I (Size 192, column 1-LS (S = 0)) prints -0.4334481(5) per site; arXiv:1209.1858 Table I prints the same S = 0 cell"
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-8x8_192_P",
      "method": "U(1) Dirac spin liquid with p=2 Lanczos steps (VMC)",
      "energy": -334.27584
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates the row \"U(1) Dirac spin liquid, 2-LS (VMC)\" -334.27584 (sigma 0.003072) on Heisenberg/kagome-8x8_192_P (data row 8), cited to Iqbal, Becca, Sorella & Poilblanc, Phys. Rev. B 87, 060405 (2013), arXiv:1209.1858 (source sweep-allresults-2026-11-11). arXiv:1311.5038v2 Table I (Size 192, column 2-LS (S = 0)) prints -0.435255(4) per site; arXiv:1209.1858 Table I prints the same S = 0 cell to"
  },
  {
    "match": {
      "instance": "Heisenberg/kagome-8x8_192_P",
      "method": "U(1) Dirac spin liquid, zero-variance extrapolation of p=0,1,2 Lanczos energies (quadratic fit)",
      "energy": -335.41632
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates the row \"Zero-variance extrapolation of VMC (0,1,2 Lanczos steps)\" -335.41632 (sigma 0.02304) on Heisenberg/kagome-8x8_192_P (data row 12), cited to Iqbal, Becca, Sorella & Poilblanc, Phys. Rev. B 87, 060405 (2013), arXiv:1209.1858 (source sweep-allresults-2026-11-11). arXiv:1311.5038v2 Table I (Size 192, column Ground state (bold, zero-variance)) prints -0.43674(3) per site; arXiv:1209"
  },
  {
    "match": {
      "instance": "J1J2/square_100_P_0.5",
      "method": "PEPS+GFMC hybrid (D=4)",
      "energy": -198.16
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates data row 50 \"PEPS (D = 4) + fixed-node GFMC\" -198.16 (0.24), source sweep-allresults-2026-10-07 on J1J2/square_100_P_0.5, cited to Lin, Guo, He, Xie & Lu, Phys. Rev. B 109, 235133 (2024), arXiv:2406.12207. Chin. Phys. B 33, 117504 (2024) Table 1, row This work (D = 4), column J2 = 0.5 prints −0.4954(6) per site (journal PDF and arXiv:2503.08450v2 agree), the same value and error bar as "
  },
  {
    "match": {
      "instance": "J1J2/square_100_P_0.5",
      "method": "PEPS+GFMC hybrid (D=5)",
      "energy": -198.28
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates data row 51 \"PEPS (D = 5) + fixed-node GFMC\" -198.28 (0.08), source sweep-allresults-2026-10-07 on J1J2/square_100_P_0.5, cited to Lin, Guo, He, Xie & Lu, Phys. Rev. B 109, 235133 (2024), arXiv:2406.12207. Chin. Phys. B 33, 117504 (2024) Table 1, row This work (D = 5), column J2 = 0.5 prints −0.4957(2) per site (journal PDF and arXiv:2503.08450v2 agree), the same value and error bar as "
  },
  {
    "match": {
      "instance": "J1J2/square_100_P_0.55",
      "method": "PEPS+GFMC hybrid (D=4)",
      "energy": -194.08
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates data row 19 \"PEPS (D = 4) + fixed-node GFMC\" -194.08 (0.12), source sweep-allresults-2026-10-07 on J1J2/square_100_P_0.55, cited to Lin, Guo, He, Xie & Lu, Phys. Rev. B 109, 235133 (2024), arXiv:2406.12207. Chin. Phys. B 33, 117504 (2024) Table 1, row This work (D = 4), column J2 = 0.55 prints −0.4852(3) per site (journal PDF and arXiv:2503.08450v2 agree), the same value and error bar a"
  },
  {
    "match": {
      "instance": "J1J2/square_100_P_0.55",
      "method": "PEPS+GFMC hybrid (D=5)",
      "energy": -194.12
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates data row 20 \"PEPS (D = 5) + fixed-node GFMC\" -194.12 (0.16), source sweep-allresults-2026-10-07 on J1J2/square_100_P_0.55, cited to Lin, Guo, He, Xie & Lu, Phys. Rev. B 109, 235133 (2024), arXiv:2406.12207. Chin. Phys. B 33, 117504 (2024) Table 1, row This work (D = 5), column J2 = 0.55 prints −0.4853(4) per site (journal PDF and arXiv:2503.08450v2 agree), the same value and error bar a"
  },
  {
    "match": {
      "instance": "J1J2/square_36_P_0.5",
      "method": "PEPS+GFMC hybrid, power-law extrapolation in 1/D",
      "energy": -72.54144
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates data row 51 \"large-D power-law extrapolation of GFMC energies\" -72.54144 (0.00576), source sweep-allresults-2026-11-26 on J1J2/square_36_P_0.5, cited to Lin, Guo, He, Xie & Lu, Phys. Rev. B 109, 235133 (2024), arXiv:2406.12207. Chin. Phys. B 33, 117504 (2024) reference note [62] (cited from the Fig. 3 caption), J2 = 0.5 prints −0.50376(4) per site (journal PDF and arXiv:2503.08450v2 agr"
  },
  {
    "match": {
      "instance": "J1J2/square_36_P_0.55",
      "method": "PEPS+GFMC hybrid, power-law extrapolation in 1/D",
      "energy": -71.28864
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicates data row 34 \"large-D power-law extrapolation of GFMC energies\" -71.28864 (0.0792), source sweep-allresults-2026-11-26 on J1J2/square_36_P_0.55, cited to Lin, Guo, He, Xie & Lu, Phys. Rev. B 109, 235133 (2024), arXiv:2406.12207. Chin. Phys. B 33, 117504 (2024) reference note [62] (cited from the Fig. 3 caption), J2 = 0.55 prints −0.49506(55) per site (journal PDF and arXiv:2503.08450v2 a"
  },
  {
    "match": {
      "instance": "HEG3D/sc_54_P_27_27_2",
      "method": "CCD",
      "energy": -2.50992
    },
    "ruled": "2026-11-30 (qmbl-verify 2026-11-29 of the 2026-11-29 citation-screen rows)",
    "reason": "Added a second time: Duplicate of the CCD row already on HEG3D/sc_54_P_27_27_2 from the same paper and the same printed cell (energy -0.62748, method CCD, extrapolated, reference K. Liao et al., Phys. Rev. Research 3, 033072 (2021), arXiv:2103.03176, source sweep-allresults-2026-10-17, reported_as -0.01162). This pass stored it at 4x the printed value (eps -0.04648 = 4 x -0.01162, the spin-model factor applied to an e"
  },
  {
    "match": {
      "instance": "Hubbard/square_100_P_40_4",
      "method": "RC/SYM",
      "energy": -111.35
    },
    "ruled": "2026-12-01 (qmbl-verify 2026-11-30 of the 2026-11-30 convention rows)",
    "reason": "Added a second time: the Table II RC/SYM cell -1.1135(2) of arXiv:1307.2147 (Phys. Rev. B 88, 125132), which the table already carries as VarBench's row 'CP AFQMC with Constraint Release; no strict upper bound property' with the same energy and error bar; that row stays."
  },
  {
    "match": {
      "instance": "Hubbard/square_144_P_58_4",
      "method": "RC/SYM",
      "energy": -159.6816
    },
    "ruled": "2026-12-01 (qmbl-verify 2026-11-30 of the 2026-11-30 convention rows)",
    "reason": "Added a second time: the Table II RC/SYM cell -1.1089(2) of arXiv:1307.2147 (Phys. Rev. B 88, 125132), which the table already carries as VarBench's row 'CP AFQMC with Constraint Release; no strict upper bound property' with the same energy and error bar; that row stays."
  },
  {
    "match": {
      "instance": "Hubbard/square_36_P_12_4",
      "method": "RC/SYM",
      "energy": -42.669
    },
    "ruled": "2026-12-01 (qmbl-verify 2026-11-30 of the 2026-11-30 convention rows)",
    "reason": "Added a second time: the Table II RC/SYM cell -1.18525(4) of arXiv:1307.2147 (Phys. Rev. B 88, 125132), which the table already carries as VarBench's row 'CP AFQMC with Constraint Release; no strict upper bound property' with the same energy and error bar; that row stays."
  },
  {
    "match": {
      "instance": "Hubbard/square_36_P_24_4",
      "method": "RC/SYM",
      "energy": 5.33124
    },
    "ruled": "2026-12-01 (qmbl-verify 2026-11-30 of the 2026-11-30 convention rows)",
    "reason": "Added a second time: the Table II RC/SYM cell 0.14809(4) of arXiv:1307.2147 (Phys. Rev. B 88, 125132), which the table already carries as VarBench's row 'CP AFQMC with Constraint Release; no strict upper bound property' with the same energy and error bar; that row stays."
  },
  {
    "match": {
      "instance": "Hubbard/square_64_P_14_4",
      "method": "RC/SYM",
      "energy": -68.5952
    },
    "ruled": "2026-12-01 (qmbl-verify 2026-11-30 of the 2026-11-30 convention rows)",
    "reason": "Added a second time: the Table II RC/SYM cell -1.07180(2) of arXiv:1307.2147 (Phys. Rev. B 88, 125132), which the table already carries as VarBench's row 'CP AFQMC with Constraint Release; no strict upper bound property' with the same energy and error bar; that row stays."
  },
  // qmbl-verify 2026-12-02 (journal versions): held rows.
  {
    "match": {
      "instance": "Molecule/C2H4-g6e50ff_q0_s0_none",
      "method": "DeepQMC (transferable) [VMC, transferable optimization over the 9 torsion geometries, 2 singlet states with overlap penalty, dynamic state ordering, shared electron-nucleus transformer parameters]",
      "energy": -78.46759
    },
    "ruled": "2026-12-02: held, the singlet is not established as the lowest state of its spin sector (RULES.md 13.1; qmbl-verify 2026-12-02)",
    "reason": "Schätzle et al., Nat. Comput. Sci. 6, 1199 (2026), Supplementary Table 1 prints the A1g singlet at torsion 90° as -78.46759; the paper targets the two lowest singlets with a spin penalty and prints no triplet. Near the perpendicular geometry the lowest triplet of ethylene is nearly degenerate with this singlet or below it, so the row may be an excited state of its N_up = N_dn instance. Held as the C2 singlet at 1.3062 Å is held."
  },
  {
    "match": {
      "instance": "Molecule/C2H4-ge7f1ad_q0_s0_none",
      "method": "DeepQMC (transferable) [VMC, transferable optimization over the 9 torsion geometries, 2 singlet states with overlap penalty, dynamic state ordering, shared electron-nucleus transformer parameters]",
      "energy": -78.47065
    },
    "ruled": "2026-12-02: held, the singlet is not established as the lowest state of its spin sector (RULES.md 13.1; qmbl-verify 2026-12-02)",
    "reason": "Schätzle et al., Nat. Comput. Sci. 6, 1199 (2026), Supplementary Table 1 prints the A1g singlet at torsion 85° as -78.47065; the paper targets the two lowest singlets with a spin penalty and prints no triplet. Near the perpendicular geometry the lowest triplet of ethylene is nearly degenerate with this singlet or below it, so the row may be an excited state of its N_up = N_dn instance. Held as the C2 singlet at 1.3062 Å is held."
  },
  {
    "match": {
      "instance": "Molecule/C12H12-s22n20_q0_s0_none",
      "method": "LapNet [VMC, Forward Laplacian, KFAC]",
      "energy": -464.4681
    },
    "ruled": "2026-12-02: held, the geometry of the calculation is not established (qmbl-verify 2026-12-02)",
    "reason": "Li et al., Nat. Mach. Intell. 6, 209 (2024), Supplementary Information prints -464.4681(1) twice: Supplementary Table 9, 'Benzene dimer T-shape', Equilibrium (the S22 geometry, this instance), and Supplementary Table 6, 'benzene dimer' (the Psiformer T-shaped dimer at 4.95 Å centroid separation built from rigid monomers; this instance has 4.909 Å). The released code holds both geometries; one calculation cannot sit on both."
  },
];

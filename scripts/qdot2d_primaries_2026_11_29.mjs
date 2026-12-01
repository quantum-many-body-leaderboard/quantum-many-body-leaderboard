// Generator of passes/rows/sweep-rows-2026-11-29-qdotprimaries.json: the primary sources behind the
// quoted columns of the 2026-11-28 track 5 pass (RULES.md 16; SWEEP.md, 2026-11-29).
//
// - Lohne, Hagen, Hjorth-Jensen, Kvaal & Pederiva, Phys. Rev. B 84, 115302 (2011), arXiv:1009.4833.
//   Table I (N = 2, ω = 0.5 and 1.0): CCSD with the bare interaction in R oscillator shells, which for two
//   electrons is the full CI in that basis; CCSD with the effective interaction, which 'always gives the
//   exact lowest-lying eigenvalues by construction' (one row per ω: the table prints the same value at
//   every R); DMC. Table II (N = 6 and 12, ω = 1.0): CCSD with the bare interaction. Tables III-V
//   (N = 6, 12, 20 at ω = 0.28, 0.5, 1.0): Hartree-Fock, CCSD, CCSD(T) and Λ-CCSD(T) with the effective
//   interaction, and DMC. With the effective interaction neither the Hartree-Fock energy (it rises with R)
//   nor the coupled-cluster energies bound the instance's energy: approximate.
// - Yuan, Novario, Parzuchowski, Reimann, Bogner & Hjorth-Jensen, J. Chem. Phys. 147, 164109 (2017),
//   arXiv:1707.00229. Tables I and II (HF, MP2, IM-SRG(2), CCSD in K shells) and V (5-point power-law
//   extrapolations in K with their fit uncertainty).
// - Kylänpää & Räsänen, Phys. Rev. B 96, 205445 (2017), no arXiv version. Table IV: restricted-path
//   PIMC extrapolated to T = 0 (N = 6 to 60).
//
// Not here (SWEEP.md, 2026-11-29): Kylänpää & Räsänen's Table III and N = 2 text value (energies at a finite
// temperature, T/T_F = 0.025 and 0.005); the DMC cells of Lohne et al. at N = 6 and 12, ω = 0.28, which
// its footnote 57 assigns to Pederiva, Umrigar & Lipparini, PRB 62, 8120 (2000); the quoted columns of all
// three (Waltersson et al. 2013 CCSD, Olsen 2013 FCI); Lohne et al.'s Table VII (chemical potentials).
//
// The journal versions are read (publisher PDFs, not committed). Tables III-V of Lohne et al. and Tables I
// and V of Yuan et al. print the same digits in the arXiv text, so they are parsed from sources/; the
// journal-only cells (Lohne Tables I and II, Yuan Table II, Kylänpää Table IV) are written here as
// printed and, when QMBL_PRIVATE names the folder with the journal texts, checked against them.
//
// usage: QMBL_PRIVATE=<dir> node scripts/qdot2d_primaries_2026_11_29.mjs
import fs from "node:fs";

const OUT = "passes/rows/sweep-rows-2026-11-29-qdotprimaries.json";
const PRIV = process.env.QMBL_PRIVATE;
const REF = {
  lohne: { arxiv: "1009.4833", pr: true, ref: "Lohne, Hagen, Hjorth-Jensen, Kvaal & Pederiva, Ab initio computation of the energies of circular quantum dots, Phys. Rev. B 84, 115302 (2011), doi:10.1103/PhysRevB.84.115302, arXiv:1009.4833", journal: "PRB84.115302.txt" },
  yuan: { arxiv: "1707.00229", pr: true, ref: "Yuan, Novario, Parzuchowski, Reimann, Bogner & Hjorth-Jensen, Addition and removal energies of circular quantum dots, J. Chem. Phys. 147, 164109 (2017), doi:10.1063/1.4995615, arXiv:1707.00229", journal: "JCP147.164109.txt" },
  gho: { arxiv: "cond-mat/0702666", txt: "cond-mat-0702666", pr: true, ref: "Ghosal, Güçlü, Umrigar, Ullmo & Baranger, Incipient Wigner localization in circular quantum dots, Phys. Rev. B 76, 085341 (2007), doi:10.1103/PhysRevB.76.085341, arXiv:cond-mat/0702666", journal: "PRB76.085341.txt", glyphs: true },
  wal: { arxiv: "1004.4081", pr: true, ref: "Waltersson, Wesslén & Lindroth, Performance of the coupled-cluster singles and doubles method applied to two-dimensional quantum dots, Phys. Rev. B 87, 035112 (2013), doi:10.1103/PhysRevB.87.035112, arXiv:1004.4081", journal: "PRB87.035112.txt" },
  ron: { arxiv: "cond-mat/0508111", pr: true, ref: "Rontani, Cavazzoni, Bellucci & Goldoni, Full configuration interaction approach to the few-electron problem in artificial atoms, J. Chem. Phys. 124, 124102 (2006), doi:10.1063/1.2179418, arXiv:cond-mat/0508111", journal: "JCP124.124102.txt", glyphs: true },
  hog: { handle: "10852/37167", pr: false, venue: "thesis", ref: "Høgberget, Quantum Monte-Carlo Studies of Generalized Many-body Systems, Master's thesis, University of Oslo (2013), hdl:10852/37167", journal: "../thesis/hogberget2013.txt" },
  ped: { arxiv: "cond-mat/9912166", pr: true, ref: "Pederiva, Umrigar & Lipparini, Diffusion Monte Carlo study of circular quantum dots, Phys. Rev. B 62, 8120 (2000), doi:10.1103/PhysRevB.62.8120, arXiv:cond-mat/9912166; Erratum, Phys. Rev. B 68, 089901 (2003), doi:10.1103/PhysRevB.68.089901", journal: "PRB68.089901.txt", tildes: true },
  kyl: { doi: "10.1103/PhysRevB.96.205445", pr: true, ref: "Kylänpää & Räsänen, Path integral Monte Carlo benchmarks for two-dimensional quantum dots, Phys. Rev. B 96, 205445 (2017), doi:10.1103/PhysRevB.96.205445", journal: "PRB96.205445.txt" },
};
const READ = "journal version read 2026-11-29 (publisher PDF)";
const VERSION = {
  lohne: `${READ}; Tables III-V print the same digits in the arXiv text (sources/1009.4833.txt, where the Hartree-Fock column is headed E0); Tables I and II differ from the arXiv text, which has another R grid, and the journal's are stored`,
  yuan: `${READ}; Tables I and V print the same digits in the arXiv text (sources/1707.00229.txt); Table II stored as the journal prints it`,
  kyl: `${READ} (Phys. Rev. B 96, 205445); no arXiv version`,
  ped: "Erratum (Phys. Rev. B 68, 089901 (2003)) read 2026-11-29 (publisher PDF); it replaces Tables I and II of the 2000 paper and of its arXiv text",
  gho: `${READ}; Tables I and II print the same digits in the arXiv text (sources/cond-mat-0702666.txt); Table III is in the journal only`,
  wal: `${READ}; the arXiv text (an earlier version with other tables) is not used`,
  ron: `${READ}; the arXiv text prints the same values`,
  hog: "thesis PDF read 2026-11-29 (University of Oslo repository, hdl:10852/37167); no arXiv version or DOI",
};
const CONV = {
  lohne: "Sec. II: H = sum_i (p_i^2/2m* + m* ω^2 r_i^2/2) + sum_{i<j} e^2/(ε r_ij) in units ħ = e^2/ε = m* = 1 (effective atomic units), strictly 2D, no field; 'All energies are in atomic units'; closed shells with L = 0, S = 0; total energies, no conversion.",
  yuan: "Eq. (1): H = sum_i (p_i^2/2m + m ω^2 r_i^2/2) + sum_{i<j} e^2/(4πε |r_i - r_j|), strictly 2D, no field; 'we will use atomic units, chosen such that ħ = m = e = 4πε = 1', 'energies and frequencies are presented in hartrees'; closed shells; total energies, no conversion.",
  ped: "Sec. II: H = sum_i (p_i^2/2m* + m* ω^2 r_i^2/2) + sum_{i<j} e^2/(ε r_ij) in effective atomic units ħ = e^2/ε = m* = 1 (H* = 11.86 meV for GaAs, m* = 0.067, ε = 12.4), strictly 2D, no field; 'ħω = 0.28 H* = 3.32 meV' for every dot of Tables I and II; Table II 'ground state energies (in H*)'; total energies, no conversion.",
  gho: "Eq. (1): H = sum_i [-ħ^2 nabla_i^2/2m* + m* ω^2 r_i^2/2] + sum_{i<j} e^2/(ε |r_i - r_j|), 2D, no field, effective atomic units (H* = m*/ε^2 Hartree); Tables I-III: 'The energy is given in units of ħω'; Table I: 'λ = 1/sqrt(ω) (in atomic units)'. Stored as the printed energy times ω (scale = 1/ω).",
  wal: "Eqs. (20), (25): N electrons in a strictly 2D harmonic trap u_c = m* ω^2 r^2/2 with 1/r Coulomb repulsion, no field, GaAs (m* = 0.067 m_e, ε_r = 12.4, '1 a.u.* ≈ 11.857 meV'); ħω printed in meV, filed at ω = ħω/11.857 20 meV to the printed digits (at most 6; ruled 2026-11-29); Tables I and II in units of ħω (scale = 1/ω), Tables III and IV in a.u.*.",
  ron: "Sec. III C: the test case is 'N electrons in a 2D harmonic trap [Eq. (9) with V(z) = 0]', Eq. (9) V(r) = m* ω0^2 (x^2 + y^2)/2, no field; λ = ℓ/a_B* with ℓ = (ħ/m*ω0)^(1/2), so λ = 1/sqrt(ω) in effective atomic units; Table IV 'FCI ground-state energies' in units of ħω0. Stored as the printed energy times ω = 1/λ^2 (scale = λ^2).",
  hog: "Eqs. (5.18)-(5.19), (5.24)-(5.25): H = sum_i (-1/2 nabla_i^2 + 1/2 ω^2 r_i^2) + sum_{i<j} 1/r_ij, 'atomic units ... ħ = e = m_e = 4πε0 = 1', the instance's Hamiltonian; Table 6.5 'Ground state energy results for two-dimensional N-electron quantum dots with frequency ω'; closed shells; total energies, no conversion.",
  kyl: "Sec. II: 2D harmonic dot of GaAs (m* = 0.067, ε = 12.4) with ħω = 3.32, 5.93, 11.86 meV, i.e. 0.28, 0.5, 1.0 E_H^eff; 'Energies are given in effective atomic units with 1-σ statistical error estimate'; N_up = N_dn = N/2; total energies, no conversion.",
};

const fmt = w => String(+(+w).toPrecision(6));
const inst = (N, w, Nu = N / 2, Nd = N / 2) => ({ id: `QDot2D/harmonic_${N}_O_${Nu}_${Nd}_w${fmt(w)}`, model: "QDot2D", lattice: "harmonic", n_sites: N, boundary: "O", params: { omega: +w, N_up: Nu, N_dn: Nd } });
const clean = s => s.replace(/[−–]/g, "-").replace(/[\s  ]+/g, "");
const txt = f => fs.readFileSync(f, "utf8").split("\n");
// The PRB 68 erratum's text layer prints an error bar's parentheses as '~' and '!' ('1.02164~1!'), the PRB 76
// one as glyph codes ('46.6787/H208493/H20850').
const priv = k => PRIV && fs.existsSync(`${PRIV}/${REF[k].journal}`)
  ? txt(`${PRIV}/${REF[k].journal}`).map(s => clean(REF[k].tildes ? s.replace(/~/g, "(").replace(/!/g, ")")
    : REF[k].glyphs ? s.replace(/\/H20849/g, "(").replace(/\/H20850/g, ")") : s)).join("\n") : null;

// [key, N, ω, as printed, method, bound, where, txt line or null, extra]
const R = [];
const add = (k, N, w, printed, method, bound, where, line, extra = {}) => R.push({ k, N, w, printed, method, bound, where, line, extra });

// --- Lohne et al. -------------------------------------------------------------------------
{
  // Table I (journal): ω, R, CCSD-V, CCSD-Veff, DMC (at R = 20).
  const T1 = { "0.5": ["1.786 914", "1.673 874", "1.667 259", "1.664 808", "1.663 535", "1.662 762", "1.662 244", "1.661 875", "1.661 599", "1.661 378"],
    "1.0": ["3.152 329", "3.025 232", "3.013 627", "3.009 237", "3.000 895", "3.000 654", "3.000 505", "3.000 406", "3.000 335", "3.000 282"] };
  const VEFF = { "0.5": "1.659 772", "1.0": "3.000 000" }, DMC1 = { "0.5": "1.659 75(2)", "1.0": "3.000 00(3)" };
  for (const w of ["0.5", "1.0"]) {
    T1[w].forEach((v, i) => add("lohne", 2, w, v, `CCSD, bare Coulomb interaction, R = ${2 * i + 2} oscillator shells (full CI for two electrons)`, "variational",
      `Table I, ω = ${w}, R = ${2 * i + 2}, column CCSD-V`, null, { reason: "for two electrons CCSD is the full configuration interaction in the R-shell basis, a variational bound" }));
    // At ω = 0.5 the exact 1.659 772 lies above two variational rows of arXiv:2210.00365, which carry a
    // below-exact defect (scripts/defects.mjs, ruled 2026-11-29).
    add("lohne", 2, w, VEFF[w], "CCSD with the two-body effective interaction (exact two-electron eigenvalue by construction)", "exact", `Table I, ω = ${w}, column CCSD-Veff (the same value at every R = 2 to 20)`, null,
      { note: "Sec. III: the effective interaction 'irrespective of size of model space ... always gives the exact lowest-lying eigenvalues by construction (a similarity transformation preserves always the eigenvalues)'", exact: true });
    add("lohne", 2, w, DMC1[w], "DMC (fixed node)", "projected", `Table I, ω = ${w}, column DMC`, null);
  }
  // Table II (journal): bare-interaction CCSD at ω = 1.0; N = 12 has no R = 2 entry.
  const T2 = [[2, "22.219 813", null], [3, "21.419 889", "73.765 549"], [4, "20.421325", "70.297531"], [6, "20.260 893", "66.452 006"], [8, "20.221 750", "65.889 324"],
    [10, "20.216 128", "65.887 965"], [12, "20.206 257", "65.848 353"], [14, "20.199 986", "65.825 018"], [16, "20.195 658", "65.809 710"], [18, "20.192 497", "65.798 902"], [20, "20.189 900", "65.789 460"]];
  for (const [Rs, a, b] of T2) for (const [N, v] of [[6, a], [12, b]]) if (v)
    add("lohne", N, "1.0", v, `CCSD, bare Coulomb interaction, R = ${Rs} oscillator shells`, "projected", `Table II, R = ${Rs}, column N = ${N}`, null);
  // Tables III-V (arXiv text, the same digits as the journal): 'ω R E0 CCSD CCSD(T) Λ-CCSD(T) DMC'. The
  // tables are split across the two text columns; each data row is found by its pattern and filed by its
  // Hartree-Fock energy (N = 6, 12, 20 are an order of magnitude apart at each ω).
  const L = txt("sources/1009.4833.txt");
  const re = /(?:^|\s)(0\.28|0\.5|1\.0)?\s+(10|12|14|16|18|20)\s+(\d+\.\d{4})\s+(\d+\.\d{4})\s+(\d+\.\d{4})\s+(\d+\.\d{4})(?:\s+(\d+\.\d+\(\d+\)))?(?=\s{3,}|\s*$)/;
  const Nof = (w, e0) => e0 < { "0.28": 15, "0.5": 20, "1.0": 40 }[w] ? 6 : e0 < { "0.28": 40, "0.5": 60, "1.0": 110 }[w] ? 12 : 20;
  // ω is printed on the first R line of its block only; the three tables sit in separate runs of lines,
  // so a line without ω continues the line before it (same ω, and the same N, checked).
  let n = 0, pw = null, pN = null;
  L.forEach((s, i) => {
    const m = s.match(re); if (!m) return;
    const w = m[1] ?? pw, N = Nof(w, +m[3]);
    if (!m[1] && N !== pN) throw new Error(`1009.4833 line ${i + 1}: N ${N} after ${pN}`);
    pw = w; pN = N;
    const tab = { 6: "III", 12: "IV", 20: "V" }[N], where = col => `Table ${tab} (N = ${N}), ω = ${w}, R = ${m[2]}, column ${col}`;
    [[3, "Hartree-Fock (E0)", "Hartree-Fock, effective interaction"], [4, "CCSD", "CCSD, effective interaction"], [5, "CCSD(T)", "CCSD(T), effective interaction"], [6, "Λ-CCSD(T)", "Λ-CCSD(T), effective interaction"]]
      .forEach(([c, col, meth]) => { n++; add("lohne", N, w, m[c], `${meth}, R = ${m[2]} oscillator shells`, "approximate", where(col), i + 1,
        { reason: "computed with a similarity-transformed (effective) two-body interaction in a finite basis, so not a bound on the instance's energy" }); });
    if (m[7]) {
      n++;
      // Footnote 57: the ω = 0.28 DMC values of N = 6 and 12 were published in Ref. 10 (held, quoted).
      if (w === "0.28" && N !== 20) return;
      add("lohne", N, w, m[7], "DMC (fixed node)", "projected", `Table ${tab} (N = ${N}), ω = ${w}, column DMC (on the R = 20 line)`, i + 1);
    }
  });
  if (n !== 225) throw new Error(`1009.4833 Tables III-V: ${n} cells, expected 225 (3 x 3 ω x 6 R x 4 + 9 DMC)`);
}

// --- Yuan et al. --------------------------------------------------------------------------
{
  const L = txt("sources/1707.00229.txt");
  // Table I (lines 1035-1066, every other line blank): 'N ω K HF MP2 IM-SRG(2) CCSD'.
  let n = 0;
  for (let k = 1035; k <= 1066; k++) {
    if (!L[k - 1].trim()) continue;
    const m = L[k - 1].match(/^\s*(\d+)\s+(0\.1|0\.28|1\.0)\s+(\d+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s*$/);
    if (!m) throw new Error(`1707.00229 Table I line ${k}`);
    const [, N, w, K] = m;
    [[4, "HF", "Hartree-Fock", "variational"], [5, "MP2", "MP2", "approximate"], [6, "IM-SRG(2)", "IM-SRG(2)", "projected"], [7, "CCSD", "CCSD", "projected"]].forEach(([c, col, meth, b]) => {
      n++; if (m[c] === "n.c.") return;
      add("yuan", +N, w, m[c], `${meth}${meth === "Hartree-Fock" ? "" : " (Hartree-Fock basis)"}, K = ${K} harmonic-oscillator shells`, b, `Table I, N = ${N}, ω = ${w}, K = ${K}, column ${col}`, k);
    });
  }
  if (n !== 72) throw new Error(`1707.00229 Table I: ${n} cells`);
  // Table V (lines 1360-1391): 'N ω Kstop MP2 IM-SRG(2) CCSD', 5-point fits over K = Kstop-4 ... Kstop; the
  // printed uncertainty is the fit's (from the approximate Hessian), and numbers carry thin spaces.
  n = 0;
  for (let k = 1360; k <= 1391; k++) {
    if (!L[k - 1].trim()) continue;
    const m = L[k - 1].match(/^\s*(\d+)\s+(0\.1|0\.28|1\.0)\s+(\d+)\s+(.*)$/);
    if (!m) throw new Error(`1707.00229 Table V line ${k}`);
    const cells = m[4].trim().split(/\s{2,}/);
    if (cells.length !== 3) throw new Error(`1707.00229 Table V line ${k}: ${cells.length} cells`);
    const [, N, w, Ks] = m;
    [["MP2", "MP2"], ["IM-SRG(2)", "IM-SRG(2)"], ["CCSD", "CCSD"]].forEach(([col, meth], c) => {
      n++; if (cells[c] === "n.c.") return;
      // MP2 is an approximation, and its extrapolation in K stays one (RULES.md 16.4, ruled 2026-12-01)
      add("yuan", +N, w, cells[c], `${meth} (Hartree-Fock basis), extrapolated K → ∞ (5-point power-law fit, K = ${Ks - 4} to ${Ks})`, meth === "MP2" ? "approximate" : "extrapolated", `Table V, N = ${N}, ω = ${w}, Kstop = ${Ks}, column ${col}`, k,
        { note: "the parenthesis is the fit uncertainty from the approximate Hessian of the Levenberg-Marquardt fit", reason: meth === "MP2" ? "second-order perturbation theory, an approximation whose basis-set limit is not a bound on the instance's energy" : null });
    });
  }
  if (n !== 54) throw new Error(`1707.00229 Table V: ${n} cells`);
  // Table II (journal): 'N ω K IM-SRG(2) CCSD FCI'; FCI is quoted from Olsen's thesis (held).
  for (const [N, w, K, im, cc] of [[2, "0.1", 5, null, "0.4416"], [2, "0.28", 5, "0.9990", "1.0266"], [2, "1.0", 5, "3.0068", "3.0176"], [2, "0.1", 10, null, "0.4411"],
    [2, "0.28", 10, "0.9973", "1.0236"], [2, "1.0", 10, "2.9961", "3.0069"], [6, "0.1", 8, "3.4906", "3.5853"], [6, "0.28", 8, "7.5802", "7.6446"], [6, "1.0", 8, "20.2020", "20.2338"]]) {
    if (im) add("yuan", N, w, im, `IM-SRG(2) (Hartree-Fock basis), K = ${K} harmonic-oscillator shells`, "projected", `Table II, N = ${N}, ω = ${w}, K = ${K}, column IM-SRG(2)`, null);
    // for two electrons CCSD is the full CI in the basis; the table's FCI column prints the same digits (ruled 2026-12-01)
    add("yuan", N, w, cc, `CCSD (Hartree-Fock basis), K = ${K} harmonic-oscillator shells${N === 2 ? " (full CI for two electrons)" : ""}`, N === 2 ? "variational" : "projected", `Table II, N = ${N}, ω = ${w}, K = ${K}, column CCSD`, null,
      N === 2 ? { reason: "for two electrons CCSD is the full configuration interaction in the K-shell basis, a variational bound" } : {});
  }
}

// --- Kylänpää & Räsänen, Table IV (journal only) ----------------------------------------------
for (const [N, w, v] of [[6, "0.28", "7.5927(2)"], [6, "0.50", "11.7659(4)"], [6, "1.00", "20.1063(8)"], [12, "0.28", "25.6098(13)"], [12, "0.50", "39.088(3)"], [12, "1.00", "65.488(5)"],
  [20, "0.28", "61.839(6)"], [20, "0.50", "93.703(9)"], [20, "1.00", "155.41(2)"], [40, "0.28", "202.38(3)"], [40, "0.50", "304.18(8)"], [40, "1.00", "498.8(4)"],
  [60, "0.28", "401.07(9)"], [60, "0.50", "601.37(14)"], [60, "1.00", "987.9(5)"]])
  add("kyl", N, w, v, "PIMC (restricted paths, free-particle nodes), extrapolated to T = 0 and time step → 0", "extrapolated", `Table IV, N = ${N}, ħω = ${w}, column PIMC`, null,
    { note: N === 60 ? "the T → 0 correction at N = 60 comes from a fit of the corrections at N ≤ 40 (Sec. II), not from a simulation at N = 60" : "T → 0 from simulations at T/T_F = 0.0125 to 0.1 (Sec. II); the caption calls the values an upper-bound estimate" });

// --- Pederiva, Umrigar & Lipparini, Table II as corrected in the Erratum (journal only) ----------------
// The Erratum, Phys. Rev. B 68, 089901 (2003), replaces Tables I and II of PRB 62, 8120 (2000): 'All quantum
// Monte Carlo results have been recomputed with an improved Jastrow factor. All LSDA values in Table II have
// also been recalculated', and N = 4 has ground state L = 0, S = 1. Its Table II ('N E_HF E_LSDA E_VMC E_DMC
// ΔE_LSDA', ħω = 0.28 H*) is stored; a row is filed at N_up - N_dn = 2S of its Table I ground state. The
// Hartree-Fock state at N = 4 has another spin polarisation than DMC's (2000 paper, Fig. 1 caption), so the
// N = 4 Hartree-Fock and LSDA cells are held. Lohne et al. and Waltersson et al. quote this Table II.
if (PRIV && fs.existsSync(`${PRIV}/PRB68.089901.txt`)) {
  const L = txt(`${PRIV}/PRB68.089901.txt`).map(s => s.replace(/~/g, "(").replace(/!/g, ")"));
  const S = { 2: 0, 3: 0.5, 4: 1, 5: 0.5, 6: 0, 7: 0.5, 8: 1, 9: 1.5, 10: 1, 11: 0.5, 12: 0, 13: 0.5 };
  let n = 0;
  L.forEach((s, i) => {
    const m = s.match(/(?:^|\s{2,})(\d+)\s+(\d+\.\d+)\s+(\d+\.\d+)\s+(\d+\.\d+\(\d+\))\s+(\d+\.\d+\(\d+\))\s+\d+\.\d+\(\d+\)\s*$/);
    if (!m) return;
    const N = +m[1], Nu = N / 2 + S[N], Nd = N / 2 - S[N], where = col => `Erratum Table II, N = ${N}, column ${col} (ground state from Erratum Table I: S = ${S[N]})`;
    n++;
    const ex = { Nu, Nd, privLine: i + 1, file: "PRB68.089901.txt" };
    if (N !== 4) {
      add("ped", N, "0.28", m[2], "HF", "variational", where("E_HF"), null, ex);
      add("ped", N, "0.28", m[3], "LSDA", "approximate", where("E_LSDA"), null, ex);
    }
    add("ped", N, "0.28", m[4], "VMC (Jastrow × configuration-state functions of LDA orbitals)", "variational", where("E_VMC"), null, ex);
    add("ped", N, "0.28", m[5], "FN-DMC (Jastrow × configuration-state functions of LDA orbitals)", "projected", where("E_DMC"), null, ex);
  });
  if (n !== 12) throw new Error(`PRB 68, 089901 Table II: ${n} lines`);
} else if (!process.env.QMBL_NO_PRIVATE_CHECK) throw new Error("PRB 68, 089901: set QMBL_PRIVATE");

// --- Ghosal, Güçlü, Umrigar, Ullmo & Baranger: the states the paper names as ground states ----------
// Each row is a fixed (L, S) state (filed at N_up - N_dn = 2S); a row is stored only where the paper says
// that state is the ground state (ruled 2026-11-29): N = 9, (L, S) = (0, 3/2) 'is the ground state for all
// three values of rs' (Table II); N = 8 at λ = 2, 'the ground state is (0, 1)' (Table I); the N = 9 state of
// the Appendix's Table III. Held: the other (L, S) rows; Table III at N = 6, ω = 0.07, whose printed values
// (3.018 'in units of ħω') lie below the noninteracting 10 ħω, so the unit the caption states cannot hold.
{
  const L = txt("sources/cond-mat-0702666.txt");
  const at = v => { const i = L.findIndex(s => s.includes(v)); if (i < 0) throw new Error(`cond-mat/0702666: ${v}`); return i + 1; };
  const DMC = "FN-DMC (Slater-Jastrow trial state)";
  add("gho", 8, "0.25", "46.6787(3)", DMC, "projected", "Table I, N = 8, λ = 2, (L, S) = (0, 1), column DMC", at("46.6787(3)"), { Nu: 5, Nd: 3, scale: 4,
    note: "the text names (0, 1) the ground state at λ = 2; ω = 1/λ^2 = 0.25" });
  for (const [w, v] of [["3", "32.3365(1)"], ["0.04", "96.2531(4)"], ["0.01", "146.4651(8)"]])
    add("gho", 9, w, v, DMC, "projected", `Table II, N = 9, ω = ${w}, (L, S) = (0, 3/2)`, at(v), { Nu: 6, Nd: 3, scale: 1 / +w,
      note: w === "0.01" ? "'(0, 3/2) is the ground state for all three values of rs'; at ω = 0.01 the (0, 7/2) state prints 146.4651(7), degenerate within the error bars" : "'(0, 3/2) is the ground state for all three values of rs'" });
  for (const [orb, vmc, dmc] of [["LDA", "146.759(1)", "146.4726(6)"], ["H", "146.764(1)", "146.4755(6)"], ["FD", "146.728(1)", "146.4761(6)"]]) {
    const ex = { Nu: 6, Nd: 3, scale: 100, note: "Appendix: 'the ground state of N = 9 at rs ~ 16'; Table II prints 146.4651(8) for the same state" };
    add("gho", 9, "0.01", vmc, `VMC (Slater-Jastrow, ${orb} orbitals)`, "variational", `Table III, N = 9, ω = 0.01, (L, S) = (0, 3/2), orbitals ${orb}, column VMC`, null, ex);
    add("gho", 9, "0.01", dmc, `FN-DMC (Slater-Jastrow trial state, ${orb} orbitals)`, "projected", `Table III, N = 9, ω = 0.01, (L, S) = (0, 3/2), orbitals ${orb}, column DMC`, null, ex);
  }
}

// --- Waltersson, Wesslén & Lindroth (journal only) -----------------------------------------------
// CCSD of the paper's own ('This work') columns. Tables I and II: harmonic-oscillator basis truncated at R
// major shells, energies in ħω; Table III: B-spline radial basis truncated at R = 2n + |m_l|, a.u.*; Table
// IV: 'the 2-8 electron ground states' at ħω = 3.32 meV, a.u.* (the paper prints no spin for them; each N
// is filed in the ground-state sector of the work it compares with, Pederiva et al.'s Erratum Table I).
// Held: Table I at N = 4, 5, 8 (|2S M_L> states the paper does not call ground states), Table II |30>
// rows, all quoted columns (Kvaal, Rontani et al., Lohne et al., Pederiva et al.).
if (PRIV && fs.existsSync(`${PRIV}/${REF.wal.journal}`)) {
  const L = txt(`${PRIV}/${REF.wal.journal}`);
  const H = 11.85720; // meV per a.u.*, as Tables I and II print the ħω of ω = 1
  // Sec. IV.A: 'The confinement strengths chosen for N = 2 in Table I correspond to λ = 1 (ħω = 11.8572 meV),
  // λ = 2, 6 and, finally, λ = 8', so those dots are ω = 1/λ² exactly; Secs. IV.A and IV.C call the 11.857 meV
  // rows of Table III the same ω = 1 dot (ruled 2026-12-01). Any other ħω is filed at its printed digits, and an
  // energy printed in units of ħω is converted with the unrounded ratio ħω/11.857 20 meV (ruled 2026-12-01).
  const LAMBDA = { "11.857 20": 1, "11.857": 1, "2.964 301": 2, "0.329 366 8": 6, "0.185 268 8": 8 };
  const ratio = mev => LAMBDA[mev] ? 1 / LAMBDA[mev] ** 2 : +mev.replace(/\s/g, "") / H;
  const conv = mev => LAMBDA[mev] ? `ω = 1/λ² with λ = ${LAMBDA[mev]} (Sec. IV.A)` : `ħω/11.857 20 meV = ${+ratio(mev).toPrecision(9)}`;
  const omega = mev => { if (LAMBDA[mev]) return String(1 / LAMBDA[mev] ** 2); const sig = Math.min(6, mev.replace(/[^\d]/g, "").replace(/^0+/, "").length); return String(+(+mev.replace(/\s/g, "") / H).toPrecision(sig)); };
  const num = "\\d+\\.\\d+(?: \\d{1,3})*";
  const SZ = { 2: [1, 1], 3: [2, 1], 4: [3, 1], 5: [3, 2], 6: [3, 3], 7: [4, 3], 8: [5, 3], 12: [6, 6] };
  // for two electrons CCSD is the full CI in the basis, and the method string says so
  const two = N => N === 2 ? " (full CI for two electrons)" : "";
  const HO = (R, N) => `CCSD, harmonic-oscillator basis, R = ${R} major shells${two(N)}`, BS = (R, N) => `CCSD, B-spline radial basis, R = ${R} (R = 2n + |m_l|)${two(N)}`;
  const block = (a, b) => L.slice(a - 1, b);
  const find = re => L.findIndex(s => re.test(s)) + 1;
  // Table I: 'N |2S M_L> ħω(meV) Basis set CCSD(This work) FCI(Kvaal) FCI(Rontani)'.
  { const a = find(/TABLE I\.\s+Comparison between the coupled/); let N = null, mev = null;
    block(a, a + 30).forEach((s, i) => {
      const m = s.match(new RegExp(`^\\s*(?:N = (\\d+)\\s+\\|\\d\\d.\\s+)?(${num})?\\s+R = (\\d+)\\s+(${num})(?=\\s{2,}|\\s*$)`));
      if (!m) return; if (m[1]) N = +m[1]; if (m[2]) mev = m[2];
      if (![2, 3, 6].includes(N)) return; // N = 4, 5, 8: states not called ground states (held)
      const w = omega(mev);
      add("wal", N, w, m[4], HO(m[3], N), N === 2 ? "variational" : "projected", `Table I, N = ${N}, ħω = ${mev} meV, R = ${m[3]}, column CCSD (This work)`, null,
        { Nu: SZ[N][0], Nd: SZ[N][1], scale: 1 / ratio(mev), conv: conv(mev), privLine: a + i, file: REF.wal.journal, reason: N === 2 ? "for two electrons CCSD is the full configuration interaction in the basis, a variational bound" : null });
    }); }
  // Table II: CCSD (difference to full CI) and full CI (quoted); |11> of N = 3 and |00> of N = 6 only.
  { const a = find(/TABLE II\.\s+The importance of S3/); let N = null, st = null;
    block(a, a + 30).forEach((s, i) => {
      // the table shares its lines with the body text of the other column
      const t = s.match(new RegExp(`(?:^|\\s{2,})(?:N = (\\d+)\\s+)?(?:\\|(\\d\\d).\\s+)?(${num})\\s{2,}(${num})\\s+\\(`));
      if (!t) return; if (t[1]) N = +t[1]; if (t[2]) st = t[2];
      if (!((N === 3 && st === "11") || (N === 6 && st === "00"))) return;
      const w = omega(t[3]), R = N === 3 ? 7 : 5;
      add("wal", N, w, t[4], HO(R, N), "projected", `Table II, N = ${N}, |${st}>, ħω = ${t[3]} meV, column CCSD`, null,
        { Nu: SZ[N][0], Nd: SZ[N][1], scale: 1 / ratio(t[3]), conv: conv(t[3]), privLine: a + i, file: REF.wal.journal });
    }); }
  // Table III: '|2S M_L> ħω(meV) Basis set CCSD(This work) CCSD CCSD-Veff DMC (Lohne et al.)', a.u.*.
  { const a = find(/TABLE III\.\s+Comparison to ground-state/); let N = null, mev = null;
    block(a, a + 40).forEach((s, i) => {
      const m = s.match(new RegExp(`^\\s*(?:N = (\\d+)\\s+\\|\\d\\d.\\s+)?(${num})?\\s+R = (\\d+)\\s+(${num})(?=\\s{2,}|\\s*$)`));
      if (!m) return; if (m[1]) N = +m[1]; if (m[2]) mev = m[2];
      add("wal", N, omega(mev), m[4], BS(m[3], N), N === 2 ? "variational" : "projected", `Table III, N = ${N}, ħω = ${mev} meV, R = ${m[3]}, column CCSD (This work)`, null,
        { Nu: SZ[N][0], Nd: SZ[N][1], privLine: a + i, file: REF.wal.journal, note: mev === "11.857" ? "Secs. IV.A and IV.C call the 11.857 meV rows the 11.857 20 meV dot of Table I, ω = 1" : null,
          reason: N === 2 ? "for two electrons CCSD is the full configuration interaction in the basis, a variational bound" : null });
    }); }
  // Table IV: 'R 2e- ... 8e-' at ħω = 3.32 meV, a.u.*; the QMC rows are quoted. Its 6e- cells at R = 9 and 13
  // print the Table III calculation (N = 6, 3.320 0 meV, R = 9 and 13) to fewer digits and are not filed twice
  // (ruled 2026-12-01).
  { const a = find(/T h e R = 2n\+\|ml\| convergence/); let n = 0;
    block(a, a + 20).forEach((s, i) => {
      const m = s.match(/^\s*(\d+)\s{2,}(.*)$/); if (!m) return;
      const cells = m[2].trim().split(/\s{2,}/); if (cells.length !== 7) return;
      cells.forEach((v, c) => { const N = c + 2; n++;
        if (N === 6 && ["9", "13"].includes(m[1])) return;
        add("wal", N, omega("3.32"), v, BS(m[1], N), N === 2 ? "variational" : "projected", `Table IV, R = ${m[1]}, column ${N}e-`, null,
          { Nu: SZ[N][0], Nd: SZ[N][1], privLine: a + i, file: REF.wal.journal, note: N === 2 ? null : `the caption calls the columns 'the 2-8 electron ground states'; the paper prints no spin, and the row is filed at S = ${(SZ[N][0] - SZ[N][1]) / 2}, the ground state of Pederiva et al.'s Erratum Table I, with which the table compares`,
            reason: N === 2 ? "for two electrons CCSD is the full configuration interaction in the basis, a variational bound" : null }); });
    });
    if (n !== 77) throw new Error(`PRB 87 Table IV: ${n} cells`); }
  // Sec. IV.A and Fig. 3: 'The final extrapolated energy ... is E = 3.000 089 638 a.u.*' (N = 2, ħω = 11.857 20 meV).
  add("wal", 2, "1", "3.000 089 638", "CCSD, B-spline radial basis, extrapolated |m_l| → ∞ (n ≤ 29)", "extrapolated", "Sec. IV.A, 'The final extrapolated energy ... n = 29 and |m_l| = 30 is E = 3.000 089 638 a.u.*' (N = 2, ħω = 11.857 20 meV)", null,
    { Nu: 1, Nd: 1, file: REF.wal.journal, privLine: find(/3\.000 089 638/) });
} else if (!process.env.QMBL_NO_PRIVATE_CHECK) throw new Error("PRB 87, 035112: set QMBL_PRIVATE");

// --- Rontani, Cavazzoni, Bellucci & Goldoni, Table IV at N = 6 (journal) ----------------------------
// Full CI (the DONRODRIGO code) in the lowest 21 to 36 Fock-Darwin orbitals, by (M, S) sector; the paper
// names the ground state only for N = 6, 'the S = 0, M = 0 singlet' at 0 ≤ λ ≤ 10, so only those cells are
// stored (ruled 2026-11-29). Columns read against the page image (PDF p. 11).
for (const [lam, cells] of [[2, [[21, "28.03"], [36, "27.98"]]], [4, [[21, "40.74"], [28, "40.54"], [36, "40.45"]]], [6, [[28, "51.35"], [36, "51.02"]]],
  [8, [[26, "61.44"], [28, "61.35"], [36, "60.64"]]], [10, [[36, "69.74"]]]])
  for (const [dim, v] of cells)
    add("ron", 6, String(1 / lam ** 2), v, `FCI in the lowest ${dim} Fock-Darwin orbitals`, "variational", `Table IV, N = 6, λ = ${lam}, (M, S) = (0, 0), column ${dim} single-particle orbitals`, null,
      { scale: lam ** 2, note: "the text names the S = 0, M = 0 singlet the ground state of N = 6 for 0 ≤ λ ≤ 10; λ = 1/sqrt(ω)", reason: "full configuration interaction in a finite one-particle basis, a variational bound" });

// --- Høgberget's thesis, Table 6.5 (thesis text, not committed) ----------------------------------
// 'N ω EVMC EDMC E(a)ref E(b)ref E(c)ref E(d)ref': the thesis's own VMC and DMC; columns (a)-(d) are
// quoted (Pederiva/Lohne et al. DMC, Reimann SRG, Hirth CCSD, Olsen FCI) and held. arXiv:2210.00365
// quotes the EDMC column as its DMC reference.
if (PRIV && fs.existsSync(`${PRIV}/${REF.hog.journal}`)) {
  const L = txt(`${PRIV}/${REF.hog.journal}`);
  const cap = L.findIndex(s => /^Table 6\.5:/.test(s.trim()));
  let N = null, n = 0;
  for (let k = cap - 60; k < cap; k++) {
    const m = L[k].match(/^\s*(?:(\d+)\s+)?(0\.01|0\.1|0\.28|0\.5|1\.0|1)\s+(\d+\.\d+\(\d+\))\s+(\d+\.\d+\(\d+\))\s/);
    if (!m) continue;
    if (m[1]) N = +m[1];
    const w = m[2] === "1" ? "1.0" : m[2];
    add("hog", N, w, m[3], "Slater-Jastrow (Padé-Jastrow)", "variational", `Table 6.5, N = ${N}, ω = ${m[2]}, column EVMC`, null, { privLine: k + 1 });
    add("hog", N, w, m[4], "FN-DMC (Slater-Jastrow trial state)", "projected", `Table 6.5, N = ${N}, ω = ${m[2]}, column EDMC`, null, { privLine: k + 1 });
    n++;
  }
  if (n !== 29) throw new Error(`thesis Table 6.5: ${n} lines, expected 29`);
} else if (!process.env.QMBL_NO_PRIVATE_CHECK) throw new Error("thesis text: set QMBL_PRIVATE");

// --- conversion --------------------------------------------------------------------------
const lines = {};
const out = [];
for (const { k, N, w, printed, method, bound, where, line, extra } of R) {
  const want = clean(printed);
  let at = null;
  if (line != null) {
    const a = REF[k].txt ?? REF[k].arxiv, L = (lines[a] ??= txt(`sources/${a}.txt`));
    if (!clean(L[line - 1] ?? "").includes(want)) throw new Error(`${a}: '${printed}' not on line ${line}`);
    at = `sources/${a}.txt line ${line}`;
  }
  const J = priv(k);
  if (J != null && !J.includes(want)) throw new Error(`${k}: '${printed}' not in the journal text`);
  if (line == null && J == null && !process.env.QMBL_NO_PRIVATE_CHECK) throw new Error(`${k}: '${printed}' is journal-only; set QMBL_PRIVATE`);
  const m = want.match(/^(\d+(?:\.(\d+))?)(?:\((\d+)\))?$/), dg = m?.[2]?.length ?? 0; // '174(1)': no decimals
  if (!m) throw new Error(`cannot parse ${printed}`);
  const def = inst(N, w, extra.Nu, extra.Nd), src = REF[k];
  out.push({
    instance_id: def.id, eps: +m[1], tol: +(0.5 * 10 ** -dg).toPrecision(3),
    sigma_per_site: m[3] == null ? null : +(+m[3] * 10 ** -dg).toPrecision(6), var_per_site: null,
    ...(extra.scale && extra.scale !== 1 ? { scale: extra.scale, source_couplings: { omega: +w, energy_unit: "ħω" } } : {}),
    ...(src.arxiv ? { arxiv: src.arxiv } : src.doi ? { doi: src.doi } : { handle: src.handle }), ...(src.venue ? { venue_type: src.venue } : {}),
    ...(line == null ? { read_method: src.handle ? `the thesis PDF's text layer (not committed), Table 6.5 at line ${extra.privLine}, checked against the page image` : extra.file ? `the publisher PDF's text layer (${extra.file === REF.wal.journal ? "Phys. Rev. B 87, 035112" : "the Erratum, Phys. Rev. B 68, 089901"}; not committed), line ${extra.privLine}` : "the publisher PDF's text layer (not committed), checked against the page image" } : {}),
    peer_reviewed: src.pr, origin: "own", bound_type: bound, method,
    // each row is its own calculation (another method, R or K), even where it prints the value of another row
    same_value_distinct_method: true,
    ...(extra.reason ? { bound_type_reason: extra.reason } : {}),
    ...(extra.exact ? { precision_per_site: +(10 ** -dg).toPrecision(3), independent_exact: true } : {}),
    reference: src.ref,
    evidence: [`${where}${at ? `; ${at}` : ""}`, extra.note, extra.scale && extra.scale !== 1 ? `printed ${printed} in units of ħω, times ${extra.conv ?? `ω = ${w}`}` : null, m[3] == null && bound !== "exact" ? "no error bar printed" : null, VERSION[k]].filter(Boolean).join("; "),
    convention_check: CONV[k], reported_as: printed, confidence: "high",
    verified_by: "single reading (2026-11-29), checked against an independent reader's list", variance_as_reported: null, defect: null, sampled: /DMC|PIMC/.test(method),
    create: { model: def.model, lattice: def.lattice, n_sites: def.n_sites, boundary: def.boundary, params: def.params },
  });
}
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
const by = {}; for (const r of out) { const k = r.arxiv ?? r.doi ?? r.handle; by[k] = (by[k] ?? 0) + 1; }
console.log(`${out.length} rows on ${new Set(out.map(r => r.instance_id)).size} instances -> ${OUT}`, by);

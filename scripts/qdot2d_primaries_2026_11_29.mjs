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
  kyl: { doi: "10.1103/PhysRevB.96.205445", pr: true, ref: "Kylänpää & Räsänen, Path integral Monte Carlo benchmarks for two-dimensional quantum dots, Phys. Rev. B 96, 205445 (2017), doi:10.1103/PhysRevB.96.205445", journal: "PRB96.205445.txt" },
};
const READ = "journal version read 2026-11-29 (publisher PDF)";
const VERSION = {
  lohne: `${READ}; Tables III-V print the same digits in the arXiv text (sources/1009.4833.txt, where the Hartree-Fock column is headed E0); Tables I and II differ from the arXiv text, which has another R grid, and the journal's are stored`,
  yuan: `${READ}; Tables I and V print the same digits in the arXiv text (sources/1707.00229.txt); Table II stored as the journal prints it`,
  kyl: `${READ} (Phys. Rev. B 96, 205445); no arXiv version`,
};
const CONV = {
  lohne: "Sec. II: H = sum_i (p_i^2/2m* + m* ω^2 r_i^2/2) + sum_{i<j} e^2/(ε r_ij) in units ħ = e^2/ε = m* = 1 (effective atomic units), strictly 2D, no field; 'All energies are in atomic units'; closed shells with L = 0, S = 0; total energies, no conversion.",
  yuan: "Eq. (1): H = sum_i (p_i^2/2m + m ω^2 r_i^2/2) + sum_{i<j} e^2/(4πε |r_i - r_j|), strictly 2D, no field; 'we will use atomic units, chosen such that ħ = m = e = 4πε = 1', 'energies and frequencies are presented in hartrees'; closed shells; total energies, no conversion.",
  kyl: "Sec. II: 2D harmonic dot of GaAs (m* = 0.067, ε = 12.4) with ħω = 3.32, 5.93, 11.86 meV, i.e. 0.28, 0.5, 1.0 E_H^eff; 'Energies are given in effective atomic units with 1-σ statistical error estimate'; N_up = N_dn = N/2; total energies, no conversion.",
};

const fmt = w => String(+(+w).toPrecision(6));
const inst = (N, w) => ({ id: `QDot2D/harmonic_${N}_O_${N / 2}_${N / 2}_w${fmt(w)}`, model: "QDot2D", lattice: "harmonic", n_sites: N, boundary: "O", params: { omega: +w, N_up: N / 2, N_dn: N / 2 } });
const clean = s => s.replace(/[−–]/g, "-").replace(/[\s  ]+/g, "");
const txt = f => fs.readFileSync(f, "utf8").split("\n");
const priv = k => PRIV && fs.existsSync(`${PRIV}/${REF[k].journal}`) ? txt(`${PRIV}/${REF[k].journal}`).map(clean).join("\n") : null;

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
    // Held at ω = 0.5 (2026-11-29): the exact 1.659 772 lies above two variational rows of arXiv:2210.00365
    // (RBM+PJ 1.659637(6), Slater-Jastrow 1.65974(1)), which need a ruling on how they are marked first.
    if (w === "1.0") add("lohne", 2, w, VEFF[w], "CCSD with the two-body effective interaction (exact two-electron eigenvalue by construction)", "exact", `Table I, ω = ${w}, column CCSD-Veff (the same value at every R = 2 to 20)`, null,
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
      add("yuan", +N, w, cells[c], `${meth} (Hartree-Fock basis), extrapolated K → ∞ (5-point power-law fit, K = ${Ks - 4} to ${Ks})`, "extrapolated", `Table V, N = ${N}, ω = ${w}, Kstop = ${Ks}, column ${col}`, k,
        { note: "the parenthesis is the fit uncertainty from the approximate Hessian of the Levenberg-Marquardt fit" });
    });
  }
  if (n !== 54) throw new Error(`1707.00229 Table V: ${n} cells`);
  // Table II (journal): 'N ω K IM-SRG(2) CCSD FCI'; FCI is quoted from Olsen's thesis (held).
  for (const [N, w, K, im, cc] of [[2, "0.1", 5, null, "0.4416"], [2, "0.28", 5, "0.9990", "1.0266"], [2, "1.0", 5, "3.0068", "3.0176"], [2, "0.1", 10, null, "0.4411"],
    [2, "0.28", 10, "0.9973", "1.0236"], [2, "1.0", 10, "2.9961", "3.0069"], [6, "0.1", 8, "3.4906", "3.5853"], [6, "0.28", 8, "7.5802", "7.6446"], [6, "1.0", 8, "20.2020", "20.2338"]]) {
    if (im) add("yuan", N, w, im, `IM-SRG(2) (Hartree-Fock basis), K = ${K} harmonic-oscillator shells`, "projected", `Table II, N = ${N}, ω = ${w}, K = ${K}, column IM-SRG(2)`, null);
    add("yuan", N, w, cc, `CCSD (Hartree-Fock basis), K = ${K} harmonic-oscillator shells`, "projected", `Table II, N = ${N}, ω = ${w}, K = ${K}, column CCSD`, null);
  }
}

// --- Kylänpää & Räsänen, Table IV (journal only) ----------------------------------------------
for (const [N, w, v] of [[6, "0.28", "7.5927(2)"], [6, "0.50", "11.7659(4)"], [6, "1.00", "20.1063(8)"], [12, "0.28", "25.6098(13)"], [12, "0.50", "39.088(3)"], [12, "1.00", "65.488(5)"],
  [20, "0.28", "61.839(6)"], [20, "0.50", "93.703(9)"], [20, "1.00", "155.41(2)"], [40, "0.28", "202.38(3)"], [40, "0.50", "304.18(8)"], [40, "1.00", "498.8(4)"],
  [60, "0.28", "401.07(9)"], [60, "0.50", "601.37(14)"], [60, "1.00", "987.9(5)"]])
  add("kyl", N, w, v, "PIMC (restricted paths, free-particle nodes), extrapolated to T = 0 and time step → 0", "extrapolated", `Table IV, N = ${N}, ħω = ${w}, column PIMC`, null,
    { note: N === 60 ? "the T → 0 correction at N = 60 comes from a fit of the corrections at N ≤ 40 (Sec. II), not from a simulation at N = 60" : "T → 0 from simulations at T/T_F = 0.0125 to 0.1 (Sec. II); the caption calls the values an upper-bound estimate" });

// --- conversion --------------------------------------------------------------------------
const lines = {};
const out = [];
for (const { k, N, w, printed, method, bound, where, line, extra } of R) {
  const want = clean(printed);
  let at = null;
  if (line != null) {
    const a = REF[k].arxiv, L = (lines[a] ??= txt(`sources/${a}.txt`));
    if (!clean(L[line - 1] ?? "").includes(want)) throw new Error(`${a}: '${printed}' not on line ${line}`);
    at = `sources/${a}.txt line ${line}`;
  }
  const J = priv(k);
  if (J != null && !J.includes(want)) throw new Error(`${k}: '${printed}' not in the journal text`);
  if (line == null && J == null && !process.env.QMBL_NO_PRIVATE_CHECK) throw new Error(`${k}: '${printed}' is journal-only; set QMBL_PRIVATE`);
  const m = want.match(/^(\d+(?:\.(\d+))?)(?:\((\d+)\))?$/), dg = m?.[2]?.length ?? 0; // '174(1)': no decimals
  if (!m) throw new Error(`cannot parse ${printed}`);
  const def = inst(N, w), src = REF[k];
  out.push({
    instance_id: def.id, eps: +m[1], tol: +(0.5 * 10 ** -dg).toPrecision(3),
    sigma_per_site: m[3] == null ? null : +(+m[3] * 10 ** -dg).toPrecision(6), var_per_site: null,
    ...(src.arxiv ? { arxiv: src.arxiv } : { doi: src.doi }),
    ...(line == null ? { read_method: "the publisher PDF's text layer (not committed), checked against the page image" } : {}),
    peer_reviewed: src.pr, origin: "own", bound_type: bound, method,
    // each row is its own calculation (another method, R or K), even where it prints the value of another row
    same_value_distinct_method: true,
    ...(extra.reason ? { bound_type_reason: extra.reason } : {}),
    ...(extra.exact ? { precision_per_site: +(10 ** -dg).toPrecision(3), independent_exact: true } : {}),
    reference: src.ref,
    evidence: [`${where}${at ? `; ${at}` : ""}`, extra.note, m[3] == null && bound !== "exact" ? "no error bar printed" : null, VERSION[k]].filter(Boolean).join("; "),
    convention_check: CONV[k], reported_as: printed, confidence: "high",
    verified_by: "single reading (2026-11-29), checked against an independent reader's list", variance_as_reported: null, defect: null, sampled: /DMC|PIMC/.test(method),
    create: { model: def.model, lattice: def.lattice, n_sites: def.n_sites, boundary: def.boundary, params: def.params },
  });
}
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
const by = {}; for (const r of out) by[r.arxiv ?? r.doi] = (by[r.arxiv ?? r.doi] ?? 0) + 1;
console.log(`${out.length} rows on ${new Set(out.map(r => r.instance_id)).size} instances -> ${OUT}`, by);

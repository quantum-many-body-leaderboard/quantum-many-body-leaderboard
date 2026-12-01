// Generator of passes/track3/sweep-rows-2026-11-29-solids.json: the first Solid rows of track 3, hydrogen with
// fixed protons in a cubic periodic cell (RULES.md 13.1, 2026-11-29; SWEEP.md, 2026-11-29).
//
// - Holzmann, Ceperley, Pierleoni & Esler, Phys. Rev. E 68, 046707 (2003), arXiv:cond-mat/0304165. Table III:
//   bcc hydrogen at rs = 1.31, N = 16, 54 and 128, VMC (E_v) and fixed-node DMC (E_DMC) for seven trial
//   functions; 'Energies are given in hartrees per atom. Periodic boundary conditions (Γ point) and Ewald sums
//   were used.' The journal PDF was read 2026-11-29 from the page image: the same digits.
// - Linteau, Moroni, Carleo & Holzmann, Phys. Rev. Research 8, L022007 (2026), arXiv:2504.07062. Table 1 (bcc,
//   rs = 1.31, PBC) and Table 3 (bcc, fcc, diamond and sc at rs = 1 and 1.4): the PBC rows of its own
//   neural-network VMC, with σ²/N ('σ² denotes the energy variance'). The journal PDF was read 2026-11-29 from
//   the page images: the same digits.
// - Fu, arXiv:2601.02508 (2026), Table S1: Fermi Sets VMC at the equilibrium bcc geometry, N = 16, rs = 1.31,
//   '2×2×2 BCC supercell with periodic boundary conditions'.
//
// The cell. Each source puts N protons of the named structure in a cubic box of volume N (4π/3) rs³
// (arXiv:2504.07062: 'a cubic box of extension L = V^(1/3)'; arXiv:cond-mat/0304165: 'Γ point ... in a cubic
// unit cell'). A cubic box holds N atoms of bcc (2 per conventional cell), fcc (4), diamond (8) or sc (1)
// only as k x k x k conventional cells with N = k³ x atoms per cell, so N fixes k; arXiv:2601.02508 states
// 2×2×2 for N = 16. Spin: one electron per proton, N_up = N_dn = N/2, the default of the hydrogen
// chains and sheets (RULES.md 13.1); no source fixes N_up − N_dn otherwise, and arXiv:cond-mat/0304165 calls
// the N = 54 Slater determinant 'a closed shell'.
//
// The Coulomb sums. arXiv:2504.07062, Eq. (1): H = ... + ½ Σ_n Σ'_{a,b} q_a q_b / |x_a − x_b + nL|, where the
// prime 'specifies that n = 0 is omitted when a = b', evaluated by the Ewald procedure: every particle's
// interaction with its own images is in, as the instance's Hamiltonian has it (RULES.md 13.2, as 12.2).
// arXiv:cond-mat/0304165 states 'Ewald sums' and arXiv:2601.02508 'the standard Ewald summation for periodic
// systems [22]' (Foulkes et al., Rev. Mod. Phys. 73, 33 (2001)); arXiv:2504.07062 and arXiv:2601.02508 print
// the DMC energies of arXiv:cond-mat/0304165 beside their own as the same system ('identical conditions (N=16,
// rs=1.31, PBC)', arXiv:2601.02508 Table S2).
//
// Not here (SWEEP.md, 2026-11-29): every twist-averaged energy (Table 3 of arXiv:2504.07062 and the RMC values
// it quotes from Pierleoni et al., Comput. Phys. Commun. 179, 89 (2008)), which are not rows (RULES.md 12.1,
// 13.3); the BF-PBE RMC values of Table 1 of arXiv:2504.07062, which its acknowledgments say C. Pierleoni
// provided, a private communication; the three displaced geometries of arXiv:2601.02508, whose Table S3 does
// not say which corner site each displaced proton sits on; arXiv:2512.17703, whose Table 1 treats the protons
// as quantum particles.
//
// Numbers are read from the committed texts (sources/cond-mat-0304165.txt, pypdf layout text;
// sources/2504.07062.html, tags stripped; sources/2601.02508.txt) as printed; the script stops unless it finds
// each printed string on its cited line or in its cited table.
//
// usage: node scripts/track3/solids_2026_11_29.mjs   (writes the pass file; the build applies it)
import fs from "node:fs";
import { sigmaFromParen, num } from "./common.mjs";

const OUT = "passes/track3/sweep-rows-2026-11-29-solids.json";
const PER_CELL = { bcc: 2, fcc: 4, diamond: 8, sc: 1 };
const BASIS = { sc: [[0, 0, 0]], bcc: [[0, 0, 0], [0.5, 0.5, 0.5]], fcc: [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]] };
BASIS.diamond = [...BASIS.fcc, ...BASIS.fcc.map(r => r.map(x => x + 0.25))];

// The instance (RULES.md 13.1): k x k x k conventional cubic cells of the structure in a cube of volume N (4π/3) rs³.
function create(structure, N, rs) {
  const k = Math.round(Math.cbrt(N / PER_CELL[structure]));
  if (k ** 3 * PER_CELL[structure] !== N) throw new Error(`${N} atoms are no cube of ${structure} cells`);
  const L = Math.cbrt(4 * Math.PI * N / 3) * rs, a = L / k, geometry = [];
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) for (let l = 0; l < k; l++)
    for (const b of BASIS[structure]) geometry.push({ el: "H", r: [(i + b[0]) * a, (j + b[1]) * a, (l + b[2]) * a] });
  const supercell = `${k}x${k}x${k}`;
  return {
    id: `Solid/H-${structure}-${supercell}_${N}_P_rs${rs}_none`,
    header: { model: "Solid", lattice: structure, n_sites: N, boundary: "P", n_electrons: N,
      params: { formula: "H", structure, supercell, rs, N_up: N / 2, N_dn: N / 2, basis: "none", twist: "Gamma",
        cell: [[L, 0, 0], [0, L, 0], [0, 0, L]], geometry,
        geometry_source: `${supercell} conventional cubic cells of ${structure} hydrogen in a cube of side L = (4πN/3)^(1/3) rs = ${+L.toPrecision(10)} bohr (RULES.md 13.1); the source gives the structure, N and rs` } },
  };
}

const REF = {
  "cond-mat/0304165": "M. Holzmann, D. M. Ceperley, C. Pierleoni, K. Esler, Backflow correlations for the electron gas and metallic hydrogen, Physical Review E 68, 046707 (2003), arXiv:cond-mat/0304165, doi:10.1103/PhysRevE.68.046707",
  "2504.07062": "David Linteau, Saverio Moroni, Giuseppe Carleo, Markus Holzmann, Neural wave functions for high-pressure atomic hydrogen, Physical Review Research 8, L022007 (2026), arXiv:2504.07062, doi:10.1103/t72h-tkcx",
  "2601.02508": "Liang Fu, Fermi Sets: Universal and interpretable neural architectures for fermions, arXiv:2601.02508 (2026)",
};
const PR = { "cond-mat/0304165": true, "2504.07062": true, "2601.02508": false };
const READ = {
  "cond-mat/0304165": "arXiv text (sources/cond-mat-0304165.txt); journal version read 2026-11-29 (publisher PDF, page images), the same digits: Phys. Rev. E 68, 046707 (2003), Table III",
  "2504.07062": "arXiv v3 HTML (sources/2504.07062.html); journal version read 2026-11-29 (publisher PDF, page images), the same digits: Phys. Rev. Research 8, L022007 (2026)",
  "2601.02508": "arXiv v2 text (sources/2601.02508.txt; v1 has no hydrogen benchmark), no journal version found",
};
const TEXT_READ = { "cond-mat/0304165": "pypdf layout text", "2504.07062": "arXiv HTML, tags stripped", "2601.02508": "pypdf layout text" };
const CONV = {
  "cond-mat/0304165": "Table III caption: 'Energies for bcc hydrogen at rs=1.31 ... Energies are given in hartrees per atom. Periodic boundary conditions (Γ point) and Ewald sums were used'; protons classical and fixed on the lattice (λ_p = 0, Sec. I). Sec. I says 'Energies of the QMC calculations are given in Rydbergs per electron'; the Table III caption's hartrees per atom is the unit of the table itself, and arXiv:2504.07062 (Table 1, 'in units of hartree') and arXiv:2601.02508 (Table S2, 'energies per atom (Ha)') print the same numbers as Ha per atom. E/N x N stored.",
  "2504.07062": "Eq. (1): H = −Σ_a (1/2m_a) ∇² + ½ Σ_n Σ'_{a,b} q_a q_b / |x_a − x_b + nL|, the prime omitting n = 0 for a = b, Ewald-summed; static protons (Born-Oppenheimer, Eq. 7); 'N hydrogen atoms in a simulation cell of volume V = 4πN rs³ a0³/3 ... cubic box'; Table 1 caption: 'The energy per atom, E/N, is given in units of hartree'; PBC is the trivial twist (Γ). Table 3 prints no unit; its PBC energies are filed in Ha per atom as Table 1, the same quantity for the same method (E/N, σ²/N columns). E/N x N stored; σ²/N x N stored as Var(H).",
  "2601.02508": "Eq. (S1): the Born-Oppenheimer Hamiltonian in atomic units with fixed protons R_I and the proton-proton Ewald energy V_pp, 'All Coulomb interactions are evaluated with the standard Ewald summation for periodic systems [22]'; 'N = 16 hydrogen atoms in a body-centered cubic (BCC) crystal at electron-density parameter rs = 1.31 Bohr, using a 2×2×2 BCC supercell with periodic boundary conditions'; Table S1: 'Variational energy per atom' (Ha, Table S2). E/N x N stored.",
};

const holz = fs.readFileSync("sources/cond-mat-0304165.txt", "utf8").split("\n");
const lint = fs.readFileSync("sources/2504.07062.html", "utf8").replace(/<annotation[\s\S]*?<\/annotation>/g, "").replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ");
const fu = fs.readFileSync("sources/2601.02508.txt", "utf8").split("\n");
// The printed string, with its error bar, on the cited text line (± 2) or in the cited table snippet.
const onLine = (L, line, s) => { for (let d = -2; d <= 2; d++) if ((L[line - 1 + d] ?? "").replace(/−/g, "-").replace(/ \(/g, "(").includes(s)) return line + d; throw new Error(`'${s}' not on line ${line}`); };
const inTable = (anchor, s) => { const i = lint.indexOf(anchor); if (i < 0 || !lint.slice(i, i + 400).includes(s)) throw new Error(`'${s}' not after '${anchor}'`); };

const rows = [];
function row(src, structure, N, rs, printed, method, detail, bound, where, evidence, extra = {}) {
  const { id, header } = create(structure, N, rs);
  const digits = printed.replace(/\(.*$/, "").split(".")[1].length;
  rows.push({
    instance_id: id, eps: num(printed), tol: +(0.5 * 10 ** -digits).toPrecision(3), sigma_per_site: sigmaFromParen(printed),
    var_per_site: extra.var ? num(extra.var) : null, arxiv: src, peer_reviewed: PR[src], origin: "own", bound_type: bound,
    method, method_detail: detail, reference: REF[src],
    evidence: `${where} (${evidence})${extra.note ? `; ${extra.note}` : ""}; version read: ${READ[src]}`,
    convention_check: CONV[src],
    reported_as: `${printed}${extra.var ? `, ${extra.varLabel ?? "σ²/N"} = ${extra.var}` : ""} (hartree per atom)`,
    confidence: "high", verified_by: "reader 2026-11-29 and a journal-version reading from the page images 2026-11-29",
    variance_as_reported: extra.var ?? null, defect: null, sampled: true, text_read: TEXT_READ[src], create: header,
  });
}

// arXiv:cond-mat/0304165 Table III (sources/cond-mat-0304165.txt lines 674-694): N, trial function, E_v, σ², E_DMC.
// The σ² column is stored as Var(H)/N in hartree² per atom: the caption calls σ 'the variance per electron'
// with no unit, and Linteau et al. (arXiv:2504.07062, Table 1) reprint these numbers as σ²/N beside their own
// hartree values (ruled 2026-12-01).
const TRIAL = {
  "SJ-PW": ["Slater-Jastrow", "plane-wave orbitals, optimized Jastrow factor (SJ-PW)"],
  "LDA": ["Slater-Jastrow", "LDA orbitals, optimized 1-body factor and Jastrow factor (LDA)"],
  "BF3-O ep": ["Slater-Jastrow-backflow", "optimized e-p backflow, e-p polarization and Jastrow (BF3-O ep)"],
  "BF3-A ep": ["Slater-Jastrow-backflow", "analytical e-p backflow-3body only (BF3-A ep)"],
  "BF-A ee+ep": ["Slater-Jastrow-backflow", "analytical ee and ep backflow (BF-A ee+ep)"],
  "BF3-A ee+ep": ["Slater-Jastrow-backflow", "analytical ee and ep backflow with ee and ep 3body (BF3-A ee+ep)"],
  "BF-A ee+ep+b": ["Slater-Jastrow-backflow", "analytical ee and ep backflow, e-p Jastrow and backflow with the bound state (BF-A ee+ep+b)"],
};
const T3 = [
  [16, 674, "SJ-PW", "-0.4754(2)", "-0.4857(1)", "0.0773(25)"], [16, 675, "LDA", "-0.4870(10)", "-0.4890(5)", null], [16, 676, "BF3-O ep", "-0.4857(1)", "-0.4900(1)", "0.0317(5)"],
  [16, 677, "BF3-A ep", "-0.4798(1)", null, "0.0513(2)"], [16, 678, "BF-A ee+ep", "-0.4850(1)", "-0.4905(1)", "0.0232(1)"], [16, 679, "BF3-A ee+ep", "-0.4850(1)", null, "0.0227(1)"],
  [16, 680, "BF-A ee+ep+b", "-0.4878(1)", null, "0.0181(4)"],
  [54, 681, "SJ-PW", "-0.5241(3)", "-0.5329(1)", "0.0642(9)"], [54, 682, "LDA", "-0.5365(5)", "-0.5390(5)", null], [54, 683, "BF3-O ep", "-0.5331(6)", "-0.5381(1)", "0.033(1)"],
  [54, 684, "BF3-A ep", "-0.5261(1)", null, "0.0516(3)"], [54, 685, "BF-A ee+ep", "-0.5323(1)", "-0.5382(1)", "0.0222(2)"], [54, 686, "BF3-A ee+ep", "-0.5325(1)", null, "0.0214(1)"],
  [54, 687, "BF-A ee+ep+b", "-0.5353(2)", null, "0.0178(2)"],
  [128, 688, "SJ-PW", "-0.4818(2)", "-0.4900(2)", "0.0656(23)"], [128, 689, "LDA", "-0.4962(2)", "-0.4978(2)", null], [128, 690, "BF3-O ep", "-0.4934(2)", "-0.4958(3)", "0.035(2)"],
  [128, 691, "BF3-A ep", "-0.4846(3)", null, "0.059(1)"], [128, 692, "BF-A ee+ep", "-0.4928(2)", "-0.4978(4)", "0.030(1)"], [128, 693, "BF3-A ee+ep", "-0.4926(2)", null, "0.029(1)"],
  [128, 694, "BF-A ee+ep+b", "-0.4947(2)", null, "0.023(1)"],
];
// Linteau et al.'s Table 1 prints the N = 16 BF-A ee+ep row's σ² 0.0232(1) in its σ²/N column.
inTable("BF-PW (DMC) -0.4905(1)", "0.0232(1)");
const SIGMA2 = "the σ² column, stored as Var(H)/N in hartree² per atom: the caption says 'σ is the variance per electron' with no unit, and Linteau et al., Phys. Rev. Research 8, L022007 (2026), Table 1, reprint these numbers as σ²/N in hartree units (ruled 2026-12-01)";
for (const [N, line, wf, ev, edmc, s2] of T3) {
  const at = onLine(holz, line, `${wf}`), [ansatz, d] = TRIAL[wf], m = ansatz === "Slater-Jastrow" ? "VMC" : "VMC (backflow)";
  onLine(holz, line, ev);
  if (s2) onLine(holz, line, s2);
  row("cond-mat/0304165", "bcc", N, 1.31, ev.replace("-", "−"), m, d, "variational", `Table III, N = ${N}, ${wf}, column E_v`, `sources/cond-mat-0304165.txt line ${at}`,
    s2 ? { var: s2, varLabel: "σ²", note: SIGMA2 } : {});
  if (edmc) {
    onLine(holz, line, edmc);
    row("cond-mat/0304165", "bcc", N, 1.31, edmc.replace("-", "−"), "FN-DMC (trial state)", `trial state: ${ansatz}, ${d}`, "projected", `Table III, N = ${N}, ${wf}, column E_DMC`, `sources/cond-mat-0304165.txt line ${at}`);
  }
}

// arXiv:2504.07062 Table 1 (bcc, rs = 1.31, PBC) and Table 3 (PBC rows, rs = 1 and 1.4): its own NQS (VMC).
// The parameter count is printed for Table 1 only (ruled 2026-12-01).
const NQS = ["NQS (message-passing backflow)", "neural-network backflow with a message-passing network (MPNN), 2889 parameters, Γ point"];
const NQS3 = [NQS[0], "neural-network backflow with a message-passing network (MPNN), Γ point"];
for (const [N, anchor, e, v] of [[16, "BF-PW (DMC) -0.4905(1) 0.0232(1)", "-0.49154(1)", "0.0062(1)"],
  [54, "SJ-LDA (DMC) -0.5390(5) - BF-PBE (RMC) -0.54009(2) 0.00565(1)", "-0.54009(2)", "0.0046"],
  [128, "SJ-LDA (DMC) -0.4978(2) - BF-PBE (RMC) -0.49922(2) 0.00666(2)", "-0.49962(2)", "0.00721(2)"]]) {
  inTable(anchor, `NQS (VMC) ${e} ${v}`);
  const vv = N === 54 ? lint.slice(lint.indexOf(`NQS (VMC) ${e} `) + `NQS (VMC) ${e} `.length).split(" ")[0] : v;
  row("2504.07062", "bcc", N, 1.31, e.replace("-", "−"), ...NQS, "variational", `Table 1, N = ${N}, NQS (VMC)`, "the printed E/N and σ²/N cells", { var: vv });
}
for (const [N, lat, structure, e1, v1, e14, v14] of [
  [54, "BCC", "bcc", "-0.42232(2)", "0.0101(1)", "-0.55003(3)", "0.00392(5)"],
  [32, "FCC", "fcc", "-0.35927(1)", "0.00983(3)", "-0.51956(7)", "0.00365(2)"],
  [64, "DIAM", "diamond", "-0.35473(7)", "0.0176(1)", "-0.51887(7)", "0.01027(4)"],
  [8, "DIAM", "diamond", "-0.10057(7)", "0.00821(3)", null, null],
  [8, "SC", "sc", "-0.25179(3)", "0.01051(8)", null, null]]) {
  inTable(`${N} ${lat} PBC NQS (VMC)`, `${e1} ${v1}${e14 ? ` ${e14} ${v14}` : " - -"}`);
  row("2504.07062", structure, N, 1, e1.replace("-", "−"), ...NQS3, "variational", `Table 3, N = ${N}, ${lat}, PBC, NQS (VMC), rs = 1`, "the printed E/N and σ²/N cells", { var: v1 });
  if (e14) row("2504.07062", structure, N, 1.4, e14.replace("-", "−"), ...NQS3, "variational", `Table 3, N = ${N}, ${lat}, PBC, NQS (VMC), rs = 1.4`, "the printed E/N and σ²/N cells", { var: v14 });
}

// arXiv:2601.02508 Table S1, equilibrium bcc (sources/2601.02508.txt line 397).
{
  const at = onLine(fu, 397, "Equilibrium");
  onLine(fu, 397, "-0.49062(1)");
  row("2601.02508", "bcc", 16, 1.31, "−0.49062(1)", "Fermi Sets", "Fermi Sets VMC, K = 8 Slater determinants, 238,024 parameters, one model trained on four geometries", "variational",
    "Table S1, Equilibrium BCC", `sources/2601.02508.txt line ${at}; also Table S2 and the main text`,
    { note: "the error bar is the table's (1); the text after Table S1 says 'statistical errors of ±0.1 mHa/atom' (ruled 2026-12-01: the table's value is stored)" });
}

fs.writeFileSync(OUT, JSON.stringify(rows, null, 1) + "\n");

// Read and not filed, each with its reason (the file sits beside the rows; nothing loads it).
const HELD = "passes/track3/held-2026-11-29-solids.json";
const hb = fs.readFileSync("sources/2512.17703.html", "utf8").replace(/<annotation[\s\S]*?<\/annotation>/g, "").replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ");
const held = [];
const hold = (src, text, values, where, reason) => { for (const v of values) if (!text.includes(v)) throw new Error(`held '${v}' not in ${src}`); held.push({ source: src, where, as_printed: values, reason }); };
hold("2504.07062", lint, ["-0.54009(2) 0.00565(1)", "-0.49922(2) 0.00666(2)"], "Table 1, BF-PBE (RMC), N = 54 and 128",
  "A private communication: the acknowledgments say C. Pierleoni provided the BF-PBE results, and the cited work (Morales et al., Entropy 16, 287 (2014), read 2026-11-29 in its LLNL preprint) prints no bcc table.");
hold("2504.07062", lint, ["-0.3721(1)", "-0.5228(1)", "-0.37519(6)", "-0.52613(3)", "-0.3792(1)", "-0.5280(1)", "-0.3820(1)", "-0.53083(5)", "-0.3635(1)", "-0.5346(1)", "-0.35993(4)", "-0.52826(4)", "-0.41368(6)", "-0.4223(3)", "-0.4212(3)"],
  "Table 3, the TABC rows (its NQS and the RMC values of Pierleoni et al., Comput. Phys. Commun. 179, 89 (2008), Tables 1 and 2, 'averaging over a 6x6x6 fixed grid of twist angles')",
  "Twist-averaged: an average over the ground states of many boundary conditions, not a row (RULES.md 12.1, 13.3).");
hold("2601.02508", fu.join("\n"), ["−0.48958(1)", "−0.48979(1)", "−0.49012(1)"], "Table S1, random displacements 1 to 3",
  "Table S3 prints each proton's displacement from its bcc site and puts atoms 0-7 on corner sites and 8-15 on body-centred sites, but not which site each atom is on: the geometry is not given (RULES.md 13.3).");
hold("2512.17703", hb, ["-0.529674(5)", "-0.52854(9)", "-0.52610(7)"], "Table 1, N = 54 bcc, rs = 1.31",
  "The protons are quantum particles ('treated in full quantum manner', Eq. 1 with the proton kinetic energy): not a fixed-nuclei energy (RULES.md 13.1).");
fs.writeFileSync(HELD, JSON.stringify(held, null, 1) + "\n");
console.log(`${rows.length} rows on ${new Set(rows.map(r => r.instance_id)).size} instances -> ${OUT}`);

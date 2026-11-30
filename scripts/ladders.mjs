// The size ladders: instances of one Hamiltonian that differ only in their size, grouped from
// the instances rather than listed by hand, so a new size of a Hamiltonian joins its ladder.
// The front page's picker (hero.mjs) splits the instances by them (pickerFacets).
//
// A ladder is one model, lattice, boundary and set of couplings: J2, h, U, V, the filling
// per site (not Nf, which grows with the size) and any named variant in the instance id
// (t12, UV1V2). Clusters of one lattice share a ladder (kagome-36a and kagome-8x8 are both
// kagome); rectangles share one at the same first side, so a ladder of rectangles grows in
// length at fixed width, and at the same aspect ratio where no two widths match (the 1:2
// Heisenberg cylinders). An impurity "lattice" names the impurity problem (TB-DMFT-SOC) and
// is kept whole.
//
// Ladders sharing model and lattice are one lattice tab on the picker (an impurity problem's
// lattice is its first two words); the ladders of a tab differ only in boundary and couplings.
import { BOUNDARY, boundaryLabel, molParts, molGeometry, coreLabel, speciesLabel, conventionalFormula } from "./readme_table.mjs";
import { groundStateExact } from "./units.mjs";

// A coupling as labels print it: R to six figures (params.R holds the unrounded bond length since 2026-11-11).
const shown = (k, v) => (k === "R" || k === "g" || k === "w" ? +(+v).toPrecision(6) : v); // g = √2 prints as 1.41421, as in the id
const COUPLINGS = ["J2", "J3", "K", "J", "Gamma", "Jd", "h", "U", "V", "t2", "t3", "rs", "R", "basis", "w", "g"]; // t2: the t12 variants at more than one t2; J, t3: t-J; R, basis: track 3; w, g: Holstein
const COUPLING_LABEL = { R: "R (bohr)", w: "ω" };

// Particles per site: Hubbard files carry Nf = N_up = N_dn, t-V is spinless.
// The electron gas (track 2) has no filling; its spin polarization zeta = (N_up - N_dn) / N plays
// that part in a ladder, since N_up and N_dn grow with N.
const zetaOf = inst => /^HEG/.test(inst.model) ? Number(((inst.params.N_up - inst.params.N_dn) / inst.n_sites).toFixed(4)) : null;
// tJ carries N_up and N_dn: its filling is (N_up + N_dn) / N (RULES.md 2.1, 2026-10-22).
const tjFill = inst => inst.model === "tJ" && inst.params?.N_up != null ? (inst.params.N_up + inst.params.N_dn) / inst.n_sites : null;
// Holstein and Hubbard-Holstein (2026-11-16): a few particles (a polaron, two bipolarons) are a particle
// count, the same at every N; a finite density (n >= 0.4: the half-filled chains) is a filling, so a
// half-filled series is one ladder.
const holParticles = inst => /Holstein$/.test(inst.model) ? inst.params.N ?? inst.params.N_up + inst.params.N_dn : null;
const holFill = inst => holParticles(inst) != null && holParticles(inst) / inst.n_sites >= 0.4 ? holParticles(inst) / inst.n_sites : null;
// Bose-Hubbard (2026-11-11): the boson density N_b / N, so a unit-filling series is one ladder.
const bhFill = inst => inst.model === "BoseHubbard" ? inst.params.N_b / inst.n_sites : null;
const fillingOf = inst => zetaOf(inst) != null ? zetaOf(inst) : tjFill(inst) != null ? Number(tjFill(inst).toFixed(4))
  : holFill(inst) != null ? Number(holFill(inst).toFixed(4)) : bhFill(inst) != null ? Number(bhFill(inst).toFixed(4)) : inst.params?.Nf == null ? null
  : Number(((inst.model === "Hubbard" ? 2 : 1) * inst.params.Nf / inst.n_sites).toFixed(4));
const latticeOf = inst => (inst.model === "Impurity" ? inst.lattice.split("-").slice(0, 2).join("-") : inst.lattice.replace(/-.*$/, ""));
const sidesOf = inst => inst.lattice.match(/^rectangular-(\d+)x(\d+)$/)?.slice(1).map(Number) ?? null;
// A coupling written into the id (K-1, J0.5, G0.5, J3-0.1, Jd1), and a t-J coupling or hole count
// (J0.4, tp0.3, tpp-0.2, h2), is a coupling or the filling, labelled from params, not a variant.
const variantsOf = inst => inst.instance_id.split("/")[1].split("_").slice(2)
  .filter(s => /[A-Za-z]/.test(s) && !(s in BOUNDARY) && s !== "P" && !/^(K|J|G|J3|Jd)-?[\d.]+$/.test(s) &&
    !(inst.model === "tJ" && /^(J|tp|tpp|h)-?[\d.]+$/.test(s)) &&
    // Holstein: the particles (f2, e4) and U, ω, g are in params, labelled from there.
    !(/Holstein$/.test(inst.model) && /^([fe]\d+|U-?[\d.]+|w[\d.]+|g-?[\d.]+)$/.test(s)) &&
    // Bose-Hubbard: the boson count (b64) and U are in params.
    !(inst.model === "BoseHubbard" && /^(b\d+|U-?[\d.]+)$/.test(s)) &&
    // Track 3: the bond length (R1.8) and the basis token (sto6g) are in params, labelled from there.
    !(/^H(chain|sheet)$/.test(inst.model) && (/^R[\d.]+$/.test(s) || s === inst.instance_id.split("_").pop())));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// The rows a figure draws: a bound, a projection, an extrapolation or a ground-state exact
// energy. A flagged row is drawn too, with a slashed mark, so the reader sees the number and
// that it is contested; RULES.md 6.1 keeps it off the record line. A row flagged
// wrong-instance is not drawn, as its energy belongs to another instance. Rows without a bound type are not, nor the minimum of a sector other than
// the ground state's, which the build moves to the instance's `spectrum` (DATA.md).
const BOUNDS = new Set(["variational", "projected", "extrapolated", "approximate"]);
export const drawnRows = inst => inst.rows.filter(r => r.defect?.flag !== "wrong-instance" && (r.bound_type === "exact" ? groundStateExact(r) : BOUNDS.has(r.bound_type)));


// A rectangle's ladder: its width, or its aspect ratio where no other size shares the width.
function rectangleShapes(instances) {
  const shapes = new Map();
  const base = i => [i.model, i.boundary, ...COUPLINGS.map(k => i.params?.[k]), fillingOf(i), holFill(i) == null ? holParticles(i) : null, ...variantsOf(i)].join("|");
  const rects = instances.filter(sidesOf);
  for (const ms of Map.groupBy(rects, i => `${base(i)}|${sidesOf(i)[0]}`).values()) {
    const oneSize = new Set(ms.map(i => i.n_sites)).size < 2;
    for (const i of ms) {
      const [a, b] = sidesOf(i), g = gcd(a, b), m = s => (s / g === 1 ? "L" : `${s / g}L`);
      shapes.set(i, oneSize ? { key: `${a / g}:${b / g}`, label: `${m(a)} × ${m(b)}` } : { key: `W${a}`, label: `${a} × L` });
    }
  }
  return shapes;
}

// The figure's lattice badge, "square", "kagome", "TB-DMFT", with the boundary where all
// of its ladders share a non-periodic one.
// A t12 variant (next-nearest hopping, DATA.md) is a figure of its own beside its lattice's,
// so a t2 series gets its own slider and leaves the lattice's figure as it was.
const t12Of = inst => variantsOf(inst).includes("t12");
const latticeLabel = (inst, oneBoundary) => [latticeOf(inst) + (t12Of(inst) ? ", t12" : ""), oneBoundary && boundaryLabel(inst)].filter(Boolean).join(", ");

// The front page's picker (hero.mjs): every instance with a drawn row, with the badges a reader
// picks it by: the lattice tab first (a t12 variant its own
// tab), then boundary, rectangle shape, the impurity problem, each coupling, the filling and any
// other variant. Each badge is [name, label, order]. One source for these words, so the picker
// names a Hamiltonian as the figures and the table do.
export function pickerFacets(instances) {
  const shapes = rectangleShapes(instances);
  return instances.filter(i => drawnRows(i).length).flatMap(i => {
    // Two-dimensional quantum dots (RULES.md 16.5): two views of the same instances, the energy
    // against ω at fixed electron numbers (ω the horizontal axis, site.mjs) and against N at fixed ω.
    if (i.model === "QDot2D") {
      const p = i.params, spin = p.N_up === p.N_dn ? "unpolarized" : p.N_dn === 0 || p.N_up === 0 ? "polarized" : `N↑ − N↓ = ${p.N_up - p.N_dn}`;
      return [
        { inst: i, tab: "against ω", x: p.omega, dims: [["electrons", `${i.n_sites}, ${spin}`, i.n_sites + (p.N_up === p.N_dn ? 0 : 0.5)]] },
        { inst: i, tab: "against N", dims: [["ω", String(+(+p.omega).toPrecision(6)), p.omega], ["spin", spin, Math.abs(p.N_up - p.N_dn)]] },
      ];
    }
    // Solids (RULES.md 13.5): one tab per structure, the energy per atom against the cell size N (the
    // picker's default axis) at fixed rs, basis and twist.
    if (i.model === "Solid") {
      const p = i.params;
      return { inst: i, tab: p.structure, dims: [["rs", String(p.rs), p.rs], ["basis", p.basis === "none" ? "basis-free" : p.basis, p.basis === "none" ? "" : p.basis],
        ["twist", p.twist === "Gamma" ? "Γ point" : String(p.twist), p.twist === "Gamma" ? "" : p.twist]] };
    }
    // Atoms and molecules (RULES.md 13.5): one column of dots per species, geometry, sector, basis and
    // core; a diatomic's bond lengths are the horizontal axis instead (site.mjs, the picker's x).
    if (i.model === "Atom" || i.model === "Molecule") {
      const m = molParts(i);
      const dims = [["species", i.model === "Molecule" ? speciesLabel(m.species) : m.species, i.model === "Molecule" ? conventionalFormula(m.species).replace(/[()]/g, "") : m.species]];
      if (m.geometry && !/^R[\d.]+$/.test(m.geometry)) dims.push(["geometry", [i.params?.name && !/^[a-z0-9]+$/.test(i.params.name) && !/^[A-Z][A-Za-z0-9+]*$/.test(i.params.name) ? i.params.name : null, molGeometry(m.geometry, i)].filter(Boolean).join(", "), m.geometry]);
      if (m.charge) dims.push(["charge", (m.charge > 0 ? "+" : "") + m.charge, m.charge]);
      dims.push(["N↑ − N↓", String(m.sz), m.sz], ["basis", m.basis === "none" ? "basis-free" : String(i.params?.basis ?? m.basis), m.basis === "none" ? "" : m.basis],
        ["core", coreLabel(m.variants), m.variants.join(", ")]);
      return { inst: i, tab: latticeLabel(i, false), dims };
    }
    const dims = [["boundary", boundaryLabel(i) ?? "periodic", Math.max(0, Object.keys(BOUNDARY).indexOf(i.boundary) + 1)]];
    const shape = shapes.get(i);
    if (shape) dims.push(["shape", shape.label, sidesOf(i)?.[0] ?? 0]);
    if (i.model === "Impurity") dims.push(["problem", i.lattice, i.lattice]);
    for (const k of COUPLINGS) {
      const v = i.params?.[k];
      if (v != null) dims.push([COUPLING_LABEL[k] ?? k, k === "basis" && v === "none" ? "basis-free" : String(shown(k, v)), v]);
    }
    if (holParticles(i) != null) {
      dims.push(["spin", i.params.spinless ? "spinless" : "spin-1/2", i.params.spinless ? 0 : 1]);
      const ne = holParticles(i);
      if (holFill(i) == null) dims.push(["particles", `${ne} ${i.params.spinless ? "fermion" : "electron"}${ne === 1 ? "" : "s"}`, ne]);
    }
    const f = fillingOf(i);
    if (f != null) dims.push([zetaOf(i) != null ? "ζ" : "filling n", String(f), f]);
    const v = variantsOf(i).filter(x => x !== "t12");
    if (v.length) dims.push(["variant", v.join(", "), v.join(", ")]);
    return { inst: i, tab: latticeLabel(i, false), dims };
  });
}

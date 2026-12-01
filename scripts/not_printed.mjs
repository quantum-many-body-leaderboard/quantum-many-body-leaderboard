// The `not_printed` field (DATA.md) of instances whose rows all come from one source that does not
// print a fact the instance needs (RULES.md 8, option C, 2026-12-01). The rows share whatever the
// source assumed, so they are compared on equal terms and keep their best values; the instance
// says which fact is missing. Where rows of other sources share the instance, the rows that lack
// the fact are flagged in defects.mjs instead (cluster-not-printed, convention-not-printed).
import fs from "node:fs";

const KITAEV = L => ({
  kind: "cluster",
  fact: `the shape and boundary of the ${L} x ${L} cluster`,
  note: `Lin, Zaletel & Pollmann (arXiv:2112.08394, Table III) print only N = Lx x Ly x 2. Neither their arXiv versions, the journal version (Phys. Rev. B 106, 245102) nor the exact-solution paper they cite (Zschocke & Vojta, Phys. Rev. B 92, 014403) states the cluster or boundary of the table (read 2026-12-01).`,
});
const NOT_PRINTED = {
  "Kitaev/honeycomb-5x5_50_O_K-1": KITAEV(5),
  "Kitaev/honeycomb-7x7_98_O_K-1": KITAEV(7),
  "Kitaev/honeycomb-11x11_242_O_K-1": KITAEV(11),
  "tJ/square_18_P_h2_J0.4": {
    kind: "cluster",
    fact: "the shape and boundary of the 18-site cluster",
    note: "Becca, Capriotti & Sorella (arXiv:cond-mat/0006353) call it 'a small 18-site cluster, where exact results are available' and cite no source for it. The standard 18-site cluster of this literature is the periodic sqrt(18) x sqrt(18) square of Poilblanc, Schulz & Ziman (Phys. Rev. B 46, 6435), but nothing printed ties the paper to it (read 2026-12-01).",
  },
  "HEG2D/triangular_169_P_169_0_30": {
    kind: "convention",
    fact: "that the Madelung term is included",
    note: "Gaggioli, Azadi & Fu (arXiv:2607.08616) print a Hamiltonian without a background term and 'Ewald summation', and defer the DMC details to their Ref. [27]; no passage states the Madelung convention (read 2026-12-01).",
  },
};

for (const [id, np] of Object.entries(NOT_PRINTED)) {
  const p = `data/${id}.json`;
  if (!fs.existsSync(p)) throw new Error(`not_printed: no instance ${id}`);
  const inst = JSON.parse(fs.readFileSync(p, "utf8"));
  const refs = new Set(inst.rows.map(r => (r.reference.match(/arXiv:[\w./-]+/) ?? [r.reference])[0]));
  if (refs.size !== 1) throw new Error(`not_printed: ${id} has rows of ${refs.size} sources; flag the rows instead`);
  inst.not_printed = np;
  fs.writeFileSync(p, JSON.stringify(inst, null, 2) + "\n");
}
console.log(`not_printed set on ${Object.keys(NOT_PRINTED).length} instances`);

# Hartree-Fock energies of the electron gas (RULES.md 5, 12.3)

`hf.mjs` gives the Hartree-Fock energy per electron of a plane-wave determinant in a periodic cell (Ewald sum,
uniform background, Madelung term included). Checks of the code: the Madelung constants of the unit simple-cubic
cell (-2.8372975) and unit square (-3.9002649) to 1e-9, and the large-N limits 3D 1.105/rs² - 0.458/rs and
2D 0.5/rs² - 0.600/rs (Ha).

Since 2026-12-01 this energy is a conversion from the printed Hamiltonian, and only that: on a closed-shell cell
at the Gamma point it turns a printed correlation energy into the total QMBL stores (RULES.md 12.3). It is never
evidence for a convention (RULES.md 5); where a source prints its own E_HF of the same cell, the row uses the
printed one.

`printed-check.mjs` (output in `printed-check.out`): against the determinant energies Spencer & Thom's data archive
prints for the 14-electron simple-cubic cell (doi:10.5281/zenodo.33883, rs = 0.1 to 5, without the Madelung term),
`hf.mjs` agrees to 2e-12 Ha. Against the E_HF Cassella et al. print for the same cell (PRL 130, 036401, SM Table IV,
with the Madelung term) it agrees to 3e-7 Ha at rs = 2 and 5, and lies 5.5e-6 and 4.6e-6 Ha (totals) above
the printed values at rs = 0.5 and 1.

`convention-check-2026-10-16.json` and `convention-check-2026-10-17.json` record the comparisons of the 2026-10-16/17
passes, when a printed energy's distance from QMBL's HF energy was taken to fix a source's unit, cell and Madelung
convention. That use ended on 2026-11-24/26; the files stay as the record of what was checked then.

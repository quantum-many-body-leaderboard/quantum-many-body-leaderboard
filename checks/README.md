# Checks

Reruns that settle a specific claim about a row. Each one exists because
`scripts/validate.mjs` flagged something that could not be resolved by reading.

## `tfim-obc-ed/`: is arXiv:2605.13807's variational column below its own exact column?

**Question.** The first TFIsing candidate the sweep ever produced came from
arXiv:2605.13807 (parallel-scan recurrent NQS), whose transverse-field Ising chain table
reports a `1D LRU` variational energy and an `e exact (N)` reference at each size. At
N = 10, 24 and 32 the variational value sits *below* the exact one; at N = 6, 8, 12, 16,
48, 64 and 96 it sits correctly above. Is that a real inversion, or did the harvester
misread the columns? A fair suspicion, since a column-shift bug had just been fixed.

**Design.** Matrix-free Lanczos ground state of `H = -sum s^z s^z - h sum s^x` on an OPEN
chain at h = 1, for N = 6…16, in the Pauli convention. Independent of the harvester and of
VarBench. If our ED reproduces the paper's `e exact (N)` column, the columns are assigned
correctly and the inversion is in the data.

**Result.** ED reproduces the paper's exact column at all five sizes to seven decimals.
The cells also came through the HTML path, which has real cell boundaries rather than the
PDF position heuristic. So the column assignment is right and the inversion is real:
−1.2381549 against an exact −1.2381490 at N = 10, about 8σ on the paper's own error bar.

The same ED reproduces `TFIsing/chain_10_O_1`'s stored exact row to seven digits, which
independently confirms the instance, the open boundary and the corrected E/N convention.

**Note.** This is the *second* source reporting a sub-exact variational energy on this one
10-site instance: VarBench's own `RBM (alpha = 1)` row is 2.3e-5 below exact, resolved
below (first read as an optimization-trace minimum; withdrawn 2026-09-21, see the next two sections). Two unrelated
groups making the same class of error on the same tiny instance is a pattern, not a
coincidence, and it is an argument for reporting converged energies with their variance.

**Reproduce.** `node checks/tfim-obc-ed/tfim_obc_ed.mjs` (seconds, no GPU).

## `tfising-rbm-check/`: the three `RBM (alpha = 1)` rows below exact

**Question.** VarBench's TFIsing `RBM (alpha = 1)` rows sit below the exact ground state
by 3.8 to 10.4 sigma. Is the energy wrong, or is the error bar wrong?

**Design.** At N = 10 the Hilbert space is 1024, so the trained parameters can be evaluated
by *full summation*: the RBM's true variational energy with zero Monte-Carlo error. The
variational principle then gives a hard answer instead of a statistical one. Three seeds per
instance; the training trace is kept so its minimum can be compared against the published value.

**Result** (`tfising-rbm-check/results-tfising-rbm.json`, an AMD EPYC 9554 server with NVIDIA L40S cards, netket 3.22.4, 2026-09-11).

| | chain_10_P_1 | chain_10_O_1 |
|---|---|---|
| our ED | −12.784906442999315 | −12.381489999654761 |
| VarBench exact | −12.784906442999322 | −12.381489999654734 |
| VarBench RBM row | −12.785231 (6.8σ below) | −12.381718 (10.4σ below) |
| our converged RBM, full summation | −12.78412 … −12.78458 (**above** ED) | −12.38099 … −12.38138 (**above** ED) |
| our training-trace minima | −12.78785 … −12.78835 (**below** ED) | −12.38299 … −12.38433 (**below** ED) |
| tau_corr / R_hat | ≤ 0.05 / 1.0000 | ≤ 0.05 / 1.0000 |

**Conclusion at the time.** The published values are minima of the optimization trace, not
converged measurements: each lies between our converged energy and our trace minimum. The
autocorrelation hypothesis is ruled out. Our ED reproduces both VarBench exact values to 1e-14,
so the reference is sound and only the RBM rows are at fault.

**Withdrawn 2026-09-21.** This check ran a different program from the one the rows link (a
complex RBM in netket 3.22, 2000 steps). The rerun below of the linked program itself, plus
VarBench's upload history, shows the stored numbers are final 2^20-sample estimates (their
bars equal sqrt(variance / 2^20)), entered in 2023 without code, and that the linked program
cannot produce them. The flag stands; the "trace minimum" mechanism does not.

**Reproduce.**

```bash
CUDA_VISIBLE_DEVICES="" JAX_PLATFORMS=cpu python checks/tfising-rbm-check/tfising_rbm_check.py   # ~45 min, CPU, 16 cores
```

## `tfising-rbm-varbench-rerun/`: the linked VarBench program, run as pinned

**Question.** Does the program the three `RBM (alpha = 1)` rows cite
(varbench/methods `programs/vmc_netket`, commit ed31bb0) produce the stored numbers, and can
it produce a value below the exact energy at all?

**Design.** `run.sh` builds the pinned environment (`requirements.txt`: NetKet 3.13.0,
jax 0.4.30; Python 3.11 because the pinned etils needs it despite the README's 3.10) and runs
the three `vmc_rbm.sh` command lines unchanged (real float32 RBM alpha = 1, SR, 10^4 steps,
1024 chains, seed 123, final estimate with 2^20 samples) on CPU. `eval_final.py` then loads
the final parameters and computes the exact ground state (ED at N = 10, free fermions at
N = 32), the full-summation energy of the same parameters (N = 10), and five repeated
2^20-sample estimates with tau_corr and R_hat. `trace_summary.json` holds the training
trace minima and every 100th step.

**Result** (an AMD EPYC 9654 server with NVIDIA H100 NVL cards, 2026-09-19; `run.log`, `*.eval.json`).

| | chain_10_P_1 | chain_10_O_1 | chain_32_P_0.5 |
|---|---|---|---|
| exact | -12.784906443 | -12.381489999655 | -34.033421119168 |
| VarBench row (2023-01-09, no code) | -12.785231(48) | -12.381718(22) | -34.033633(56) |
| linked script, final estimate | -12.784382(65) | -12.381393(27) | -34.03197(10) |
| full summation of the same parameters | -12.784376 | -12.381411 | - |
| five repeats, scatter about the full sum | <= 1.5 sigma | <= 2.2 sigma | <= 2.2 sigma about the printed value |
| training-trace minimum | -12.79495 | -12.38785 | -34.04687 |

**Conclusion.** The script's own estimator is unbiased and lands above the exact energy in all
three cases; the stored values (a better-converged state, variance about half of the rerun's,
biased 2-3e-4 below exact) are not reproducible from anything published. VarBench history:
`6e7a021` (2023-01-09) replaced -12.784707(48) and -12.381447(21) of 2022-12-12, both above
exact; the code links were attached on 2024-07-30 (`5047bfd`) without regenerating a number.

**Reproduce.** `bash checks/tfising-rbm-varbench-rerun/run.sh` in a copy of
varbench/methods `programs/vmc_netket` (~35 min, CPU, 8 cores; `eval_final.py` goes next
to `vmc.py`).

## `peps-4x4-open-ed/`: the S.S convention of arXiv:1611.09467

**Question.** Are the two finite-PEPS energies on the open 6x6 cluster (Table II, D = 8 and
D = 10) in the same convention as the instance's exact row, so that their dip below it is
real and not a constant shift or a per-bond mislabel?

**Result.** `ed_4x4_open.py` (Lanczos, Sz = 0, H = sum S_i.S_j) reproduces the paper's 4x4
"Exact" -0.57432544 per site to 1.6e-9, so the table is per site in S.S units with no shift.
The dip is in the numbers (1.2 sigma at D = 8, 13 sigma at D = 10) on a bar the paper says is
sampling-only over a PEPS contracted at Dc = 2D.

## `hqt-figure-readings/`: what arXiv:2607.00398 plots against what it prints

**Question.** The paper prints three different variances for its 8x8 J2 = 0.5 state and
reads its 10x10 number off a training curve. What do the figures actually show?

**Result.** `digitise_figs.py` calibrates the axes of Fig. 2(a) and Fig. 3 from the
e-print's image files (tick rows and gridlines, checked against matplotlib's 5 % autoscale
margin and against the Chen & Heyl reference line, which reads -0.497687 against the printed
-0.497715) and reads every plotted point (`digitise_figs.out.txt`). The J2 = 0.5 scan point
of Fig. 2(a) sits at E/N ~ -0.485 with sigma^2 ~ 0.094, not at the -0.5001 / 1.4e-3 of
Table 1; the Fig. 3 trace tail (iterations 80-109) has mean -0.497813, sd 2.4e-5, last
iterate -0.497827, which is the printed -0.49782(3).

## `hubbard-u-labels/`: which U were the 4x4 and 14-site chain Hubbard rows computed at?

**Question.** Four VarBench exact diagonalizations on 4x4 Hubbard instances sat *below* the
ground state of the Hamiltonian their instance names (U = 3.5981 and 7.74264, 8 and 10
electrons), which no eigenvalue can. Is the energy wrong, or the name?

**Design.** Lanczos ground state over the full fixed-(N_up, N_dn) space, no symmetry, t = 1,
`H = -sum (c+c + h.c.) + U sum n_up n_dn` on the periodic 4x4 lattice (32 bonds) and the
periodic 14-site chain, at the U in each instance name and at the grid value
10^(k/9) it rounds. Two independent codes: `ed_check.py` (numpy/scipy) and `ed_lib.mjs` with
`run_fermions.mjs` (node), plus `skeptic_ed.py` for the 5+5, U = 2.1544 case. Self-tests at
U = 0 reproduce free fermions, and `skeptic_ed.py` reproduces the paper's U = 10 value.

**Result.** Every stored exact energy is the ground state at the grid U, to 1e-10 or better
(`ed_results_hypothesis.jsonl`, `logs_fermions_altU.log`); at the named U it is off by up to
3.4e-3. The HFDS rows of Robledo Moreno et al. (PNAS 119, e2122059119), whose supplement
prints the same exact energies at "U = 2.15, 3.6, 7.75", are at the grid U too. The DMRG run
scripts set the named U, and each DMRG energy sits just above the ground state at that U
(`ed_results.jsonl`, `logs_fermions_small.log`, `logs_fermions_16_5.log`).

**Conclusion.** The names are wrong, not the energies. `scripts/relabels.mjs` moves the six
instances to the grid U and keeps the DMRG rows, with the ground state at their own U as the
exact row, on the old names where the two ground states differ by more than the DMRG rows
resolve. Since 2026-10-02 that is all six (ruling E6, from the reading of 2026-09-29): the
14-site chain's DMRG row resolves the 3.0e-9 between its two couplings (its variance, 8.2e-12,
puts it within 7e-11 of the ground state at U = 4.64158882, and it sits 2.2e-9 below the one at
4.64158883), and the 4 + 4 DMRG row whose script is a copy of the U = 10 file belongs to
U = 7.74264 by its sibling 5 + 5 script and its variance-to-error ratio (1.16 there, 0.18 at
7.74263683, against about 1.3 for the series). Their exact rows at the named U are in
`ed_results.jsonl` and `logs_fermions_small.log`.

**Superseded 2026-11-26.** No fact rests on a computation of QMBL's own (RULES.md 5, 11), so the
result above no longer places any row: the instances at the grid U are gone, VarBench's exact and DMRG
rows sit on the U their run scripts set (3.5981, 2.1544, 7.74264, 4.64158882) and the paper's rows on
the labels the paper prints (0.6, 2.15, 3.6, 7.75). This section stays as the record of what the two
codes computed; the four exact rows QMBL computed at the script's U stay where they are until a
separate decision.

**Reproduce.**

```bash
node run_fermions.mjs Hubbard/square_16_P_5_2.1544 Hubbard/square_16_P_5_2.1544@2.15443469   # ~4 min each, ~1 GB
python ed_check.py '[{"lattice":"square","L":4,"n":5,"U":2.15443469}]' out.jsonl
```

## `pyrochlore-32-ed/`: is VarBench's exact energy on the 32-site pyrochlore the ground state?

**Question.** VarBench carries `Exact diagonalization` -66.1514 on `Heisenberg/pyrochlore-2x2x2_32_P`
(-0.5168078 per site in S.S units). The papers that diagonalized this cluster print E/N = -0.5168
and a triplet gap of 0.6872 (arXiv:2010.03563 Table I; arXiv:2101.08787 Table II), four digits that
do not decide between that number and a lower one. Is the stored energy the ground state?

**Design.** Lanczos ground state of `H = sum_b sigma_i . sigma_j` (Pauli) on the cluster VarBench's
own generator builds: `programs/mVMC_RBM/src/StdFace/Pyrochlore.c` of varbench/methods, 2 x 2 x 2
fcc cells of four sites, 96 bonds, every site six-fold, cross-checked against a real-space
nearest-neighbour list. Two codes on an AMD EPYC 9654 server, 2026-09-16: `ed_full.py`, matrix-free over the
whole S^z = 0 space (601,080,390 states, no spatial symmetry, true residual measured on a rebuilt
Ritz vector), and `ed_perm.py` (with `ed_sym.py`), in the fully symmetric sector of the cluster's
384-element space group times spin inversion (789,438 states). An S^z = 1 run gives the triplet gap.

**Result.** -66.15792523719963 (`ed_full.py`, residual 6.9e-10) and -66.15792523721132
(`ed_perm.py`, residual 6.3e-10), 1.2e-11 apart; E/N = -0.51685879. The lowest S^z = 1 level,
-63.4091232, gives the gap (E1 - E0)/4 = 0.68720, the papers' 0.6872, so this is their cluster; their
-0.5168 is this energy truncated. The stored -66.1514 sits 6.5e-3 above the ground state, 65 times
the 1e-4 it is printed to.

**Conclusion.** Not the ground-state energy at its own precision: the row is removed and the
recomputed energy stands (RULES.md §11; `scripts/removals.mjs`, `scripts/add_exact_rows.mjs`
batch B2; ruled 2026-09-29).

**Reproduce.** About 55 min and 19 GB on 64 threads for the full space, 1.5 min and 5 GB on 16
threads for the symmetric sector (numba):

```bash
python ed_full.py --model heis_pyrochlore --L 2 --instance Heisenberg/pyrochlore-2x2x2_32_P --out full.json
python ed_perm.py --W 2 --subgroup full --outdir sectors
```

## `hubbard-4x4-half-filling-ed/`: are the 4x4 Hubbard ED rows at half filling the ground state?

**Question.** `Hubbard/square_16_P_8_4` and `square_16_P_8_8` carried `ED` -13.62192 and -8.46896:
the per-site values -0.85137 and -0.52931 that arXiv:2602.03031 quotes from Anderson et al.,
Comput. Theor. Chem. 1003, 22 (2013), times 16. The producer prints the totals -13.6219 and
-8.46888 (arXiv:1207.4847, Table IV). Is either stored value the ground state at its own precision?

**Design.** Lanczos ground state of `H = -t sum (c+c + h.c.) + U sum n_up n_dn`, t = 1, on the
periodic 4x4 lattice (32 bonds), N_up = N_dn = 8, no spatial symmetry (165,636,900 states; by
Lieb's theorem the half-filled ground state is the unique singlet, so the (8, 8) sector holds it).
Two codes on an AMD EPYC 9654 server, 2026-09-29: `ed_full2.py` (code B: the pyrochlore-32
`ed_full.py` with a fixed-(N_up, N_dn) Hubbard kernel, plain Lanczos, true residual measured on the
rebuilt Ritz vector) and `hub_fact.py` (code A: the factorised matvec T x 1 + 1 x T + U D of
`checks/hubbard-u-labels/ed_check.py`, copied unchanged as `ed_check.py`, driven by ARPACK). Both
first reproduced solved cases to 1e-9 (`validation/`: code B the 14-site chain at 4 + 4, U = 1, and
the 4x4 lattice at 5 + 5, U = 4, and 4 + 4, U = 8; code A the chain and the 4x4 lattice at 4 + 4,
U = 4).

**Result.** U = 4: -13.621854821161437 (code B, residual 5.2e-11) and -13.621854821162666 (code A,
residual 9.8e-12), 1.2e-12 apart; E/N = -0.851365926. U = 8: -8.468875014199401 (code B, residual
3.7e-11) and -8.468875014196898 (code A, residual 5.7e-12), 2.5e-12 apart; E/N = -0.529304688.
The stored -13.62192 lies 6.5e-5 and -8.46896 8.5e-5 below the ground state, beyond the producer's
print precision; the producer's -13.6219 and -8.46888 are the ground state at their printed digits,
and the quote's -0.52931 is one unit off in its last digit. Qin, Shi & Zhang's AFQMC on the same
instances, -13.616(6) and -8.476(9), is 1.0 and 0.8 sigma away.

**Conclusion.** The rows carried a per-site rounding times 16 that lies below the ground state, not
the exact energy: QMBL's recomputed energies stand, to the 10 decimals the two codes agree on
(`scripts/add_exact_rows.mjs` batch B2). The U = 8 quote is removed (`scripts/removals.mjs`); the
U = 4 quote is QMBL's energy rounded to its printed digits, so `add_allresults_rows.mjs` skips it as
the exact row already carried. Ruled 2026-09-30.

**Reproduce.** About 7 min and 5 GB on 32 threads (code B), 30 min and 26 GB on 4 threads (code A),
with numpy, scipy and numba:

```bash
python ed_full2.py --model hubbard --lattice square --L 4 --nup 8 --ndn 8 --U 4 --instance Hubbard/square_16_P_8_4 --out Hubbard__square_16_P_8_4__B.json --tol 1e-10
python hub_fact.py --lattice square --L 4 --n 8 --U 4 --threads 4 --k 1 --ncv 12 --instance Hubbard/square_16_P_8_4 --out Hubbard__square_16_P_8_4__A.json
```

## `hubbard-4x4-n78-ed/`: the exact ground state of the 4x4 Hubbard torus at n = 7/8, U = 8

**Question.** `Hubbard/square_16_P_7_8` (N_up = N_dn = 7, U = 8, periodic) carried two VMC rows and no
exact energy. Its fixed-(7, 7) space has 130,873,600 states, the size the half-filling check above
already diagonalised without spatial symmetry.

**Design.** The two codes of `hubbard-4x4-half-filling-ed/`, unchanged (`ed_full2.py` md5 6604ee7e,
`hub_fact.py` c3f50162), with N_up = N_dn = 7 and U = 8, on the AMD EPYC 9654 server, 2026-11-10:
code B (plain Lanczos, tol 1e-10, 32 threads) and code A (factorised matvec with ARPACK, k = 1,
ncv = 12, 4 threads). The (7, 7) space holds the S^z = 0 member of every spin multiplet at 14
electrons, so its lowest level is the ground state at this filling whatever its total spin.

**Result.** -11.868835569563833 (code B, true residual 6.3e-11, 285 iterations, 15 min, 3.9 GB) and
-11.868835569563995 (code A, residual 9.8e-12, 614 matvecs, 95 min, 20.6 GB), 1.6e-13 apart;
E/N = -0.741802223. The two VMC rows lie above it: -11.86832(80) (Chen et al., neural-network-augmented
Pfaffian) by 5.2e-4, 0.6 sigma, and -11.8544(16) (Robledo Moreno et al., hidden fermions) by 1.44e-2.

**Conclusion.** An exact row computed by QMBL (`scripts/add_exact_rows.mjs` batch B3).

**Reproduce.** Code B in about 15 min and 4 GB on 32 threads, code A in about 1.5 h and 21 GB on 4
threads (both on a loaded host), with numpy, scipy and numba, from `hubbard-4x4-half-filling-ed/`:

```bash
python ed_full2.py --model hubbard --lattice square --L 4 --nup 7 --ndn 7 --U 8 --instance Hubbard/square_16_P_7_8 --out Hubbard__square_16_P_7_8__B.json --tol 1e-10
python hub_fact.py --lattice square --L 4 --n 7 --U 8 --threads 4 --k 1 --ncv 12 --instance Hubbard/square_16_P_7_8 --out Hubbard__square_16_P_7_8__A.json
```

## `hubbard-4x4-open-ed/`: the exact ground states of the open 4x4 Hubbard lattice at n = 7/8 and 1, U = 8

**Question.** `Hubbard/square_16_O_7_8` (N_up = N_dn = 7) and `Hubbard/square_16_O_8_8` (N_up = N_dn = 8),
both U = 8 with open boundaries, carry fPEPS and DMRG rows of Liu et al. (arXiv:2502.13454) and no exact
energy. Their fixed-(n, n) spaces hold 130,873,600 and 165,636,900 states, the sizes the torus checks above
already diagonalised.

**Design.** The two codes of `hubbard-4x4-half-filling-ed/`, copied with one change: a `--obc` flag that
builds the 24 open bonds instead of the 32 torus bonds (`ed_full2.py` md5 e0af5089, `hub_fact.py` 09696c9e,
`ed_check.py` unchanged, 81c0682f). Without the flag both are the originals. Validation, 2026-11-12, on the
AMD EPYC 9654 server (`validation/`): at U = 0 and 3 + 3 both codes give the free-fermion energy of the
open grid, -15.416407864998742, to 8e-14; at U = 8 and 4 + 4 on the open lattice they agree to 1e-14; and
code B without `--obc` reproduces the stored torus value at 4 + 4, U = 8, to 4e-14. The (7, 7) space holds
the S^z = 0 member of every multiplet at 14 electrons; at half filling Lieb's theorem puts the unique
singlet in (8, 8).

**Result.**

| instance | code B (Lanczos) | code A (ARPACK) | apart | E/N |
|---|---|---|---|---|
| `square_16_O_7_8` | -10.12189369559474 (residual 8.8e-11, 335 iterations, 9 min, 4.1 GB) | -10.121893695594185 (residual 9.7e-12, 752 matvecs, 64 min, 20.7 GB) | 5.6e-13 | -0.632618356 |
| `square_16_O_8_8` | -6.80841446644252 (residual 7.0e-11, 190 iterations, 6 min, 5.2 GB) | -6.808414466441927 (residual 4.1e-12, 344 matvecs, 38 min, 26.2 GB) | 5.9e-13 | -0.425525904 |

Liu et al.'s largest variational DMRG runs (SU(2), m = 2500) lie above, by 9.0e-7 at n = 7/8 and 6.6e-8 at
half filling. Their energies extrapolated in the truncated weight lie below: -10.121904 (sigma 1.6e-6) by 1.0e-5
and -6.80841536 (sigma 1.6e-7) by 8.9e-7, 6.4 and 5.6 sigma. The best fPEPS rows (D = 16,
gradient optimisation) lie 4.5e-3 and 1.1e-4 above.

**Conclusion.** Exact rows computed by QMBL (`scripts/add_exact_rows.mjs` batch B3).

**Reproduce.** Code B in about 10 min and 5 GB on 32 threads, code A in about 1 h and 26 GB on 8 threads,
with numpy, scipy and numba (`production.sh`, `validate.sh`):

```bash
python ed_full2.py --model hubbard --lattice square --L 4 --nup 7 --ndn 7 --U 8 --obc --instance Hubbard/square_16_O_7_8 --out Hubbard__square_16_O_7_8__B.json --tol 1e-10
python hub_fact.py --lattice square --L 4 --n 7 --U 8 --obc --threads 8 --k 1 --ncv 12 --instance Hubbard/square_16_O_7_8 --out Hubbard__square_16_O_7_8__A.json
```

## `tfising-4x4-open-ed/`: the exact ground states of the open 4x4 transverse-field Ising square

**Question.** arXiv:2510.20063 (Table 2) prints block-MPS reference energies of the open 4x4
transverse-field Ising model at g = 1, 2, 3 and 3.5 and no exact energy. `TFIsing/square_16_O_<h>`
were created for them (2026-11-12) and need their exact rows.

**Design.** `ed_tfim_4x4.py`: H = - sum_<ij> sz_i sz_j - h sum_i sx_i (Pauli matrices) on the open 4x4
lattice (24 bonds), on the full 2^16 = 65,536-state space with no symmetry. Code A builds the sparse
matrix and calls ARPACK (scipy `eigsh`, tol 1e-14); code B is a separate matrix-free Lanczos with full
reorthogonalisation. numpy 2.5.3, scipy 1.18.1, an AMD EPYC 9654 server, 2026-11-13, seconds.

**Result** (`results.txt`). Totals (code A; code B agrees to 1.6e-13 or better, residuals below 2e-13):
h = 1: -26.86050463952785; h = 2: -35.907257620408934; h = 3: -50.18662388277763; h = 3.5:
-57.8243697764037. The block-MPS references of arXiv:2510.20063 agree to their eight printed decimals:
-50.18662388 lies 2.8e-9 above at h = 3, -57.82436977 6.4e-9 above at h = 3.5, -35.90725762 4.1e-10
above at h = 2, and -26.86050464 3.5e-10 below at h = 1, inside its last printed digit.

**Conclusion.** Exact rows computed by QMBL (`scripts/add_exact_rows.mjs` batch B3).

**Reproduce.**

```bash
uv run --with numpy --with scipy python -I checks/tfising-4x4-open-ed/ed_tfim_4x4.py 1 2 3 3.5
```

## `heisenberg-chain-16-ed/`: the exact ground state of the periodic 16-site Heisenberg chain

**Question.** arXiv:2510.08430 (Table 2) prints two VMC energies of the periodic 16-site chain and no
exact energy. `Heisenberg/chain_16_P` was created for them (2026-11-11) and needs its exact row.

**Design.** `ed_chain.py`: H = sum_i S_i.S_{i+1} on the periodic chain in the S^z = 0 space (12,870
states, no spatial symmetry), which holds a member of every spin multiplet. Code A builds the sparse
matrix and calls ARPACK (scipy `eigsh`, tol 1e-14); code B is a separate matrix-free Lanczos with full
reorthogonalisation. numpy 2.5.4, scipy 1.18.1, an Apple M5 laptop, 2026-11-11, 5 s and well under
1 GB. QMBL's Bethe solver (`bethe-heisenberg-chain/`) is the third calculation.

**Result** (`results.txt`). -28.56918544246714 (code A, residual 2.4e-14) and -28.56918544246712 (code B,
residual 8.1e-15) in the Pauli form; the Bethe ansatz gives -28.5691854424671195. E/N = -0.446393523 in
S.S units. The same script at N = 20 gives -35.61754611950573 and -35.617546119505775, the exact row
of `Heisenberg/chain_20_P` (-35.61754611950579) to 6e-14. The two VMC rows of arXiv:2510.08430,
-28.5685(3) and -28.5674(6), lie 6.9e-4 (2.3 sigma) and 1.8e-3 (3.0 sigma) above it.

**Conclusion.** An exact row computed by QMBL (`scripts/add_exact_rows.mjs` batch B3).

**Reproduce.**

```bash
uv run --with numpy --with scipy python -I checks/heisenberg-chain-16-ed/ed_chain.py 16
uv run --with numpy --with mpmath python -I checks/bethe-heisenberg-chain/bethe_xxx.py 16 P 30
```

## `exact-recompute-2026-09/`: which printed exact energies are QMBL's value rounded?

**Question.** Several exact rows carry an energy printed to 6 or 9 digits. Where the printed value
is the true ground state rounded or truncated to those digits, the row can carry the full value;
where it is neither, the printed value is not the ground state at its own precision. Which is which
for the rows recomputed in the verification pass of 2026-09-29?

**Design.** Lanczos ground states on an AMD EPYC 9654 server, 2026-09-29 (the shuriken's second
code ran in the pass of 2026-09-15). Shuriken 24 (the "D4 symmetric 6x2^2 cluster" of arXiv:2110.08198, Supplement Sec. I,
48 bonds): `ed_full2.py` over the whole S^z = 0 space (2,704,156 states) and `run_spins.mjs` (node,
with `ed_lib.mjs`). Kagome clusters 12, 24, 30, 36a, 36b, 36c and 36d of Läuchli, Sudan & Sørensen,
PRB 83, 212401 (2011), Table I (basis vectors as printed, except 36b: its printed b = (-3,4) gives
a cluster equivalent to 36c, and (-2,4) reproduces the printed energy; bonds by nearest-neighbour
search, `gen_clusters.mjs` -> `clusters/`): `ed_full2.py` over the full space for 12, 24 and 30, and
`ed_perm2.py` (cluster space group, real 1D characters, on the `ed_perm.py` and `ed_sym.py` kernels
of the pyrochlore-32 check) for all seven, at k = 0 and spin-inversion even for the 36-site
clusters, for which that basis is the only one computed. On 30 the real characters miss the ground
state, which carries a complex momentum pair (their lowest level lies 0.0116 higher), so the full
space is the one determination there. J1-J2 on the 6x6 torus at J2 = 0.1, 0.2, 0.55, 0.65: `ed_sym.py` in the C4v
A1 sector at k = 0, a second basis (`c2v_axes`, which holds A1 + B1), and a screening of the other
irreps at k = 0 and M (`*__summary.jsonl` lists every sector computed).

**Result.** Printed value against the recomputed energy (Pauli totals; printed values in the
source's units):

| row | printed | stored | recomputed | printed is |
|---|---|---|---|---|
| `Heisenberg/shuriken_24_P` | -0.448329 per site (the author's upload; the paper plots it) | -43.039584 | -43.0395889922721 | rounded |
| `Heisenberg/kagome-2x2_12_P` | -5.444875216 (S.S total) | -21.779500864 | -21.779500867887435 | truncated |
| `Heisenberg/kagome-24_24_P` | -10.589965547 | -42.359862188 | -42.35986218805902 | rounded |
| `Heisenberg/kagome-30_30_P` | -13.154318948 | -52.617275792 | -52.61727579388159 | rounded |
| `Heisenberg/kagome-36a_36_P` | -15.787874847 | -63.151499388 | -63.15149939025944 | truncated |
| `Heisenberg/kagome-36b_36_P` | -15.806927756 | -63.227711024 | -63.22771102445205 | rounded |
| `Heisenberg/kagome-36c_36_P` | -15.814334002 | -63.257336008 | -63.257336011794834 | truncated |
| `Heisenberg/kagome-36d_36_P` | -15.781555118 | -63.126220472 | -63.12622047596263 | truncated |
| `J1J2/square_36_P_0.2` | -0.599046 per site | -86.262624 | -86.26267036121452 | rounded |
| `J1J2/square_36_P_0.55` | -0.495178 per site | -71.305632 | -71.30558885966441 | rounded |
| `J1J2/square_36_P_0.65` | -0.506588 per site | -72.948672 | -72.9486516516581 | rounded |
| `J1J2/square_36_P_0.1` | -0.638096 per site | -91.885824 | -91.88574274986225 | neither (-0.638095436) |

The two shuriken codes agree to 6.4e-11, the two kagome-12 bases to 1e-14, the two kagome-24 bases
to 1.4e-13, and the two J1-J2 bases to 6e-13 or better; every residual is below 1e-9.

**Conclusion.** The eleven rows whose printed value is the recomputed energy rounded or truncated
keep their citation and carry QMBL's digits, with the printed value kept on the row
(`scripts/corrections.mjs`; rule of 2026-09-30, kagome 24, 30 and 36b by the ruling of
2026-10-02). J2 = 0.1 keeps the paper's -0.638096 (ruled
2026-09-30); the recompute is in its verification note.

**J2 = 0.45 (2026-10-09).** No published exact energy is carried for the 6x6 torus at J2 = 0.45,
so QMBL's own Lanczos is its exact row (2026-10-09; `scripts/add_exact_rows.mjs`, batch
B3). `ed_sym.py` at k = 0 and M, every C4v irrep, spin inversion even, on the same server,
2026-09-28: the lowest level is k = 0, A1, -74.2546644341862 (Pauli total, -0.515657392 per site;
15,804,956 states, residual 6.0e-10); the next is -71.9586017 (k = 0, B1). The second basis
(`c2v_axes`, A1 + B1 at k = 0, 31,601,346 states, 2026-10-09) gives -74.25466443418684, 6.4e-13
from it, residual 4.0e-10. Chen et al. quote
-0.51565739 at this coupling, which matches to 1e-8; Golubev et al.'s ED lies 6.1e-7 below it
(arXiv:2606.04558, Table I).

**The 32-site t-V chains (ruling of 2026-10-02).** VarBench's exact rows on `tV/chain_32_P_16_1`,
`_2` and `_4` link a lattice-symmetries script that fixes every symmetry sector to 0, and their
numbers came from a QuSpin run whose script is not in VarBench's methods repository. `ed_full.py`
over the full N_f = 16 space (601,080,390 states, no spatial symmetry; verification pass of
2026-09-17, 64 threads, about 5.5 min and 19 GB each) reproduces the three stored energies to
2.1e-13 relative or better, residuals below 1e-9, with a translation expectation of zero: the
ground state is the K = ±π/2 doublet (`results/tV__chain_32_P_16_*.json`). The rows cite these
files beside the script link.

**Reproduce.** Seconds for the shuriken and kagomes 12 and 24 (the node code takes 15 min), 46 min
and 5 GB on 32 threads for the full kagome-30 space, 10 to 30 min and 77 to 83 GB on 96 threads per
36-site kagome sector, about a minute and 72 GB per 6x6 J1-J2 sector (numpy,
numba):

```bash
python ed_full2.py --model heis_bonds --bonds clusters/shuriken_24.json --instance Heisenberg/shuriken_24_P --out shuriken.json --tol 1e-11
node run_spins.mjs Heisenberg/shuriken_24_P
python ed_perm2.py --cluster clusters/kagome_36a.json --chars gamma --z 1 --outdir results --tol 1e-9
python ed_sym.py --lattice square --L 6 --name J1J2__square_36_P --outdir results --group c4v --tol 1e-9 --second_pass 1 --tasks '0.2/0,0/A1/1'
python ed_full.py --model tv_chain --L 32 --Nf 16 --V 1 --instance tV/chain_32_P_16_1 --out results/tV__chain_32_P_16_1.json
```

## `j1j2-40-sector-ed/`: are Richter & Schulenburg's 40-site J1-J2 energies the ground state?

**Question.** `J1J2/square_40_P_{0.6, 0.65, 0.7, 0.8, 0.9, 1}` carried E_GS(S = 0) from Richter & Schulenburg,
Eur. Phys. J. B 73, 117 (2010), arXiv:0909.3723, Table 1, the only exact reference on each instance. The paper
diagonalised one sector, "the GS symmetry sector" with n_h = 430,909,650 basis states: momentum q = 0, the trivial
character of the cluster's C4 rotation, spin-flip even (A+). On C4 clusters the ground state can leave that sector as
J2 grows: on the 20-site cluster below it moves to the C4 sign character (B+) between J2 = 0.55 and 0.6, and on 6 x 6
the B1 level is the ground state from J2 = 0.7. Is the printed A+ level the ground state at J2 >= 0.6?

**Design.** Lanczos in the symmetric sectors of the S^z = 0 space (C(40, 20) = 137,846,528,820 states) of the
C4-symmetric tilted cluster L1 = (6, 2), L2 = (-2, 6), `H = sum_NN sigma_i . sigma_j + J2 sum_NNN sigma_i . sigma_j`
(Pauli, J1 = 1). `ed40b.py` builds a hashed basis of orbit representatives under translations x C4 x spin flip (320
elements) and runs several (sector, J2) vectors in lockstep, measuring the true residual and the Hermiticity of every
matvec. Sectors, all at q = 0 and spin-flip even: A+ and B+ of C4 (430,909,650 and 430,909,268 states), and a second
basis over the C2 subgroup, whose even sector is A+ + B+ (861,818,918) and whose odd sector is C4's complex pair E
(861,309,014). Before the 40-site runs, a gate: on the 20-site C4 cluster (4, 2), (-2, 4) every sector energy and
dimension against `bf_check.py` (full S^z = 0 space, explicit projector, ARPACK, its own site bookkeeping), to 3e-15;
on 6 x 6 (the C4 subgroup of C4v) the stored exact rows and B1 levels to 5e-15 and the sector dimensions exactly
(`validation/`, `logs/W4_compare.log`, `logs/G3_compare_c2.log`). An AMD EPYC 9654 server, 2026-10-03.

**Result.** S.S totals as Table 1 prints them; true residuals at most 9.7e-10, Hermiticity at most 5.1e-12, the A and B
dimensions as above (A = the paper's n_h).

| J2 | printed (A+) | lowest of A+ + B+ (C2 even) | lowest B+ (C4) | lowest of the E pair (C2 odd) |
|---|---|---|---|---|
| 0.6 | -19.18368038 | -19.1849299507 | -19.1849299507 | -18.1248351936 |
| 0.65 | -20.04603255 | -20.0460325547 | -20.0459929784 | -18.5214690356 |
| 0.7 | -21.05530239 | -21.0553023878 | -21.0540893422 | -19.2114020741 |
| 0.8 | -23.34020427 | -23.3402042812 | -23.3111313615 | -20.8657506590 |
| 0.9 | -25.83691287 | -25.8369128683 | -25.7288855565 | -22.6741523822 |
| 1 | -28.43880892 | -28.4388089164 | -28.2241966640 | -24.5705125918 |

The C4 A+ runs reproduce the printed values directly at J2 = 0.6 (-19.1836803841) and 1 (-28.4388089164); the C2-even
basis reproduces them at 0.55, 0.65, 0.7, 0.9 and 1 to all eight printed decimals, while at 0.8 the printed last digit
is one unit high (QMBL -23.3402042812, 4.8e-10 relative). At J2 = 0.6 the lowest B+ level lies 1.25e-3 below
the printed one (6.5e-5 relative), and the C2-even basis finds the same level to 2.2e-15; the printed
state's <s0 . s1> = -0.129468 (Table 2) belongs to the A+ level (QMBL -0.1294685), not to the B+ one
(-0.1290810). At 0.65 to 1 the B+ and E levels lie above the printed one.

**Conclusion.** At J2 = 0.6 the printed energy is the lowest A+ level, not the ground state: the row is removed and
QMBL's B+ energy, -76.73971980261 (Pauli total), stands, to the 11 decimals the two bases agree on (RULES.md §11;
`scripts/removals.mjs`, `scripts/add_exact_rows.mjs` batch B2; ruled 2026-10-02 and 2026-10-03). At 0.65 to 1 the
printed energies are the lowest q = 0, spin-flip-even level and stay, QMBL's values in their verification notes; 0.8
keeps its printed digits (ruled 2026-10-03). Momenta q != 0 and odd total spin were not diagonalised: the paper puts the
ground state at q = (0, 0), and its triplet levels above it.

**Reproduce.** numpy, scipy and numba, 192 threads: about 2 to 2.5 h and 170 GB per C4 command, 5.5 to 6 h and 340 GB per C2 one:

```bash
python ed40b.py --L1 6,2 --L2 -2,6 --group c4 --name sq40 --outdir r40c4b --vectors B:0.6,B:0.65,B:0.7,B:0.8,B:0.9,B:1,A:1 --expect A=430909650,B=430909268
python ed40b.py --L1 6,2 --L2 -2,6 --group c2 --name sq40c2 --outdir r40c2 --vectors A:0.6,A:0.65,A:0.7,A:0.8,A:0.9,A:1,A:0.55 --expect A=861818918
python ed40b.py --L1 6,2 --L2 -2,6 --group c2 --name sq40c2m --outdir r40c2m --vectors B:0.6,B:0.65,B:0.7,B:0.8,B:0.9,B:1 --expect A=861818918,B=861309014
python ed40b.py --L1 6,2 --L2 -2,6 --group c4 --name sq40a --outdir r40c4a --vectors A:0.6 --expect A=430909650,B=430909268
python bf_check.py --sectors A,B,E --J2 0.5,0.55,0.6,0.7,1 --out bf20e.json
```

## `exact-recompute-2026-10-families/`: the exact rows of the Kitaev and Shastry-Sutherland families

**Question.** The families pass of 2026-10-20 added exact rows on Kitaev clusters (arXiv:1411.5198, 2112.08394,
2009.04129) and Shastry-Sutherland clusters (cond-mat/0605464, cond-mat/0309368). Are they the ground states of
the instances as defined, and where the source prints fewer digits than a recomputation gives, which digits
does the row carry?

**Design.** Own code only, 2026-10-23/24. `kitaev_majorana.py`: free Majorana fermions, every gauge (flux)
class; on a torus the physical-parity projection prod_j D_j = 1 by the Pfaffian sign. `ed.c` (C/OpenMP
Lanczos, Pauli form, S^z = 0 or full basis, optional deflation of the dimer-singlet product state), bonds from
`gen.py` and `geom.py`; `xcheck.py` is a scipy cross-check. The spin ED reproduces the projected Majorana energy
on 11 tori of 6 to 24 sites (6 of them tori where the projection changes the answer) to 1e-12. The 32-site
Shastry-Sutherland cluster is the (4,4), (4,-4) torus, S^z = 0 (601,080,390 states), 32 threads, with the dimer
state deflated, so the Lanczos run finds the lowest state orthogonal to it (Ritz values converged to about
1e-10); J = 0.7 with and without deflation agree to 1.5e-14. The 36-site clusters above J = 0.5 were not run.

**Result.** `results/summary.json` (recomputed, stored, difference per row), `results/ss32_results.json`,
`results/majorana_results.jsonl`, `results/logs/`. All seven Kitaev exact rows agree within their printed digits;
the open 5 x 5, 7 x 7 and 11 x 11 patches are the 60-degree rhombus (A(m,n) bonded to B(m,n), B(m-1,n),
B(m,n-1)); the 120-degree rhombus gives other energies. On the 32-site cluster at J = 0.677, 0.67724, 0.677244
and 0.677246 the lowest state orthogonal to the dimer state lies above it, so E0 = -48 exactly, and at
J/Jd = 1/2 the dimer state is a proven ground state (E0 = -54 on 36 sites); the printed values carry the source's
Lanczos residual (about 1e-10). At J = 0.677248, 0.6778 and 0.68 the recomputed energy lies 8.1e-8, 3.6e-10 and
4.0e-9 below the printed one, beyond its convergence; Ritz values are upper bounds, so the printed runs were not
fully converged. At J = 0.6772, 0.6773, 0.6775 and 0.7 the printed values agree. The 16-site cluster (4 x 4
torus) gives -25.401007836214 (S^z = 0, full 2^16 basis and scipy agree), the printed -6.3502 truncated.

**Conclusion.** The rows carry QMBL's digits with the printed value kept on the row (`scripts/corrections.mjs`;
rule of 2026-09-30, ruled for these rows 2026-10-24); the agreeing rows are verified
(`scripts/verifications.mjs`).

**Reproduce.** `python gen.py` writes `bonds/`; `gcc -O3 -fopenmp ed.c -o ed -lm`; `run_small.sh` (Kitaev tori,
16 and 20 sites, seconds), `run_ss32.sh <J>` (about 30 min per J on 32 threads, 16 GB);
`python kitaev_majorana.py` for the free-Majorana energies.

## `tj-ed-2026-10/`: do the t-J sources mean the Hamiltonian, cluster and boundary QMBL files them under?

**Question.** The first t-J pass (SWEEP.md, 2026-10-22) files exact energies from sources that print
their exchange term, boundary or cluster only in words or in a figure. Does the instance definition
(RULES.md §2.1: -t sum P(c+c + h.c.)P + J sum (S_i.S_j - n_i n_j / 4), t = 1) reproduce them?

**Design.** `tj_ed.py`: sparse Lanczos (SciPy `eigsh`) in the full space of fixed N_up and N_dn, no
lattice symmetry, on a server. Bonds are listed explicitly, with a sign of -1 on hoppings across an
antiperiodic boundary. The jobs and their output are in `results.jsonl` (energies in units of t).

**Result.** Each printed exact energy is reproduced to its printed digits:

| instance | QMBL | printed |
|---|---|---|
| `tJ/square_18_P_h2_J0.4` (cluster (3, 3), (3, -3)) | -0.6590431107 per site | -0.65904 (arXiv:cond-mat/0006353) |
| `tJ/square_16_O_h2_J0.4` | -0.564366793 per site | -0.56436 (arXiv:1908.10000) |
| `tJ/ladder-3x6_18_A_h1_J0.5` | -10.4075745288 | -10.40757 (arXiv:cond-mat/9706147) |
| `tJ/ladder-3x6_18_A_h2_J0.5` | -11.8068024851 | -11.80680 (same) |
| `tJ/ladder-2x11_22_P_h2_J0.5` | -12.9997844296 | -12.99978 (arXiv:cond-mat/0010072) |
| `tJ/honeycomb-flake24_24_O_h1_J0.333333` | -8.2605976752 (x 3 = -24.78179 in units of J) | -24.782 (arXiv:2406.16865) |

This fixes the -n_i n_j / 4 term, the boundaries, the 7-hexagon flake and the factor 3 of the t/J = 3
source. The diagonalizations are unrestricted in momentum and spin, so each energy is the ground state
at its electron number. Not checked: the 26-site cluster (12 instances; about 3e7 states per momentum
sector need a symmetry-adapted code), the 2 x 13 ladder and the 32-site cluster with t' and t''.


## `tj-exact-recompute-2026-10/`: which printed t-J exact energies are QMBL's value rounded?

**Question.** The verification pass of 2026-10-23 recomputed every exact row of the t-J family
(23 rows on 23 instances; checks/tj-ed-2026-10/ had reproduced six). Does each printed value come from the instance as defined, and to how many
digits?

**Design.** `tjk.c`: C/OpenMP Lanczos in a basis adapted to the lattice translations and the
point-group operations with one-dimensional characters, converged to |dE| < 1e-13 per step. `gen.py`
writes the clusters (bonds listed once) and the symmetry sectors; `spec.py` lists the sets. `bf.py`
is an independent brute-force diagonalization of the full space at fixed N_up and N_dn; it agrees with
`tjk.c` to 1e-10 on 12 small clusters (`results/bf-*.txt`, `results/cmp-test.txt`, `results/test*.jsonl`).
The production runs (2026-10-23, 16 threads) are `results/<set>.jsonl`, one line per sector;
`summary.json` compares each instance's lowest sector with the printed value in its printed form.

**Result.** 22 of the 23 printed energies are reproduced to their printed digits (energies in units
of t, totals):

| instance | QMBL | printed | sectors |
|---|---|---|---|
| `tJ/honeycomb-flake24_24_O_h1_J0.333333` | -8.260597675193 | -24.782 (E_tot in units of J (t/J = 3)) | 4 of 4 |
| `tJ/honeycomb-flake24_24_O_h2_J0.333333` | -9.944599589435 | -29.834 (E_tot in units of J (t/J = 3)) | 4 of 4 |
| `tJ/ladder-2x11_22_P_h2_J0.5` | -12.999784429648 | -12.99978 (E_GS total, units of t) | 12 of 12 |
| `tJ/ladder-2x13_26_P_h2_J0.5` | -14.907654276052 | -14.90765 (E_GS total, units of t) | 14 of 14 |
| `tJ/ladder-3x6_18_A_h1_J0.5` | -10.407574528812 | -10.40757 (total, units of t) | 1 of 1 |
| `tJ/ladder-3x6_18_A_h2_J0.5` | -11.806802485145 | -11.80680 (total, units of t) | 1 of 1 |
| `tJ/square_16_O_h2_J0.4` | -9.029868687223 | -0.56436 (E_ED per site) | 1 of 1 |
| `tJ/square_18_P_h2_J0.4` | -11.862775993031 | -0.65904 (E0/L, p = infinity) | 13 of 14 |
| `tJ/square_26_P_h2_J0.3` | -13.025267202995 | -0.50097 (E/L) | 14 of 14 |
| `tJ/square_26_P_h2_J0.4` | -15.457434662825 | -0.59452 (E/L) | 14 of 14 |
| `tJ/square_26_P_h2_J0.5` | -17.925669794311 | -0.68945 (E/L) | 14 of 14 |
| `tJ/square_26_P_h2_J0.6` | -20.419736257759 | -0.78537 (E/L) | 14 of 14 |
| `tJ/square_26_P_h2_J0.8` | -25.463200957002 | -0.97935 (E/L) | 14 of 14 |
| `tJ/square_26_P_h2_J1` | -30.559852374433 | -1.17538 (E/L) | 14 of 14 |
| `tJ/square_26_P_h4_J0.3` | -16.708026076752 | -0.64262 (E/L) | 6 of 14 |
| `tJ/square_26_P_h4_J0.4` | -18.573539395453 | -0.71437 (E/L) | 1 of 14 |
| `tJ/square_26_P_h4_J0.5` | -20.491228545965 | -0.78812 (E/L) | 1 of 14 |
| `tJ/square_26_P_h4_J0.6` | -22.447652574704 | -0.86337 (E/L) | 1 of 14 |
| `tJ/square_26_P_h4_J0.8` | -26.450585746393 | -1.01733 (E/L) | 1 of 14 |
| `tJ/square_26_P_h4_J1` | -30.548073706468 | -1.17493 (E/L) | 1 of 14 |
| `tJ/square_32_P_h1_J0.3_tp0.3_tpp-0.2` | -13.913615604089 | -13.913616 (E_Nc total) | the 4 at k = (π, 0), the source's ground-state sector |
| `tJ/square_32_P_h2_J0.3_tp0.3_tpp-0.2` | -16.601689053076 | -16.601689 (E_Nc total) | the 1 at k = 0, d_x2-y2, the source's ground-state sector |

The 26-site energies confirm the (5, 1) cluster the 12 instances use (ruled 2026-10-24). With 2 holes all 14 sectors were computed, so those are ground states; with 4
holes, and on the 32-site cluster, only the sectors in the last column were, so the ground-state
claim there rests on the source. The 18-site, 3 x 6 and open 4 x 4 runs include the full space at
their electron number. The open 4 x 4 value -0.56436 per site is the recomputed
-0.5643667930 truncated, not rounded; every other printed value is the recomputed one rounded. Under
RULES.md §11 the exact rows carry these digits, the printed value kept in their `corrections`
(`scripts/corrections.mjs`, ruled 2026-10-24). Not recomputed: the 32-site cluster with 4 carriers
(about 5.6e9 states in its zero-momentum sector without spin inversion), whose row stays as printed.

## `bethe-heisenberg-chain/`: the exact ground state of the 200-site Heisenberg chains

**Question.** `Heisenberg/chain_200_O` and `chain_200_P` had no exact row, only DMRG. The
spin-1/2 Heisenberg chain is solved by the Bethe ansatz, so their exact energies can be computed
to any number of digits.

**Design.** `bethe_xxx.py` solves the Bethe equations in logarithmic form for the M = N/2 real
roots of the singlet ground state: the periodic chain with quantum numbers -(M-1)/2 ... (M-1)/2,
the open chain (N - 1 bonds) in the form of Alcaraz et al., J. Phys. A 20, 6397 (1987), with
quantum numbers 1 ... M. Newton's method in double precision gives the roots; mpmath then refines
them at 70 and 90 digits. The energy is N_bonds/4 - sum_j 1/(2 (l_j^2 + 1/4)) in S.S units; QMBL
stores four times this (Pauli units).

**Result.** (`results.txt`, Pauli units, 20 significant digits)

| instance | Bethe ansatz | best row before |
|---|---|---|
| `Heisenberg/chain_20_P` | -35.617546119505769398 | ED -35.61754611950579 |
| `Heisenberg/chain_20_O` | -34.729893337595862403 | ED -34.72989333759587 |
| `Heisenberg/chain_200_P` | -354.53421300896648104 | DMRG -354.534213002 |
| `Heisenberg/chain_200_O` | -353.76622227800365156 | DMRG -353.766222278 |

At N = 20 the solver reproduces the stored ED rows to all their 16 digits, which checks the
equations, the quantum numbers and the units. The runs at 70 and 90 digits agree in all 50 digits the first one prints.
The values agree to a relative 1e-49 with those of the `bethe` library
(https://github.com/Uni20-dev/bethe, built with arbitrary-precision reals), sent to QMBL on
2026-10-27. Both DMRG rows lie above the exact energy, by 7.0e-9 (periodic) and 3.7e-12 (open).
Since 2026-11-09 the exact rows on the 200-site chains are I. P. McCulloch's values from the
`bethe` library, an unpublished exact solution (RULES.md §8.3); this check is their re-evaluation.

**Reproduce.** `python3 checks/bethe-heisenberg-chain/bethe_xxx.py 200 O 70` (numpy, mpmath;
under a minute).

## `hchain-fci/`: full CI of the open hydrogen chains in minimal bases

**Question.** Do QMBL's track-3 conventions (total energy with the nuclear repulsion, R in
bohr, open chain, the basis as the source names it) reproduce the published exact energies of
the hydrogen chains? And what is the exact energy of the STO-3G chains at R = 0.8 Å
(`Hchain/chain_{4..16}_O_R1.51178_sto3g`), where the only rows are VQE energies and no full CI
energy is printed?

**Design.** `fci_all.py` runs PySCF (2.14): N protons on the z axis at z_i = i R
(i = 0 ... N - 1), R in the unit the job states (`jobs.json`), the named basis (PySCF's
default spherical form; the hydrogen basis sets here are s-only at STO-nG), neutral, S_z = 0
for even N. RHF (conv_tol 1e-12), then full CI in the RHF orbitals (`pyscf.fci.FCI`,
conv_tol 1e-10). It prints the total energy with the nuclear repulsion, the nuclear repulsion,
the RHF energy and <S^2>. 36 jobs on 16 CPU threads, 2026-10-21; the largest, H16 in STO-3G
(16 orbitals, 165,636,900 determinants), took 560 s. `compare.mjs` sets each energy against
the exact rows of the track-3 pass.

**Result.** (`results.jsonl`, `comparison.md`) Every published exact energy is reproduced to
its printed digits (31 energies from six papers): Motta et al.'s H10 STO-6G full CI
(arXiv:1705.01608) at all ten R, and in STO-3G the H6 and H8 values of arXiv:2305.05168 and
the H12 value at 1 Å of arXiv:2505.08635 (-6.452816 against -6.45281586 here). Every ground state is a
singlet (<S^2> below 1e-12).

The STO-3G chains at R = 0.8 Å = 1.51178 bohr, total energies in hartree:

| instance | full CI | per atom |
|---|---|---|
| `Hchain/chain_4_O_R1.51178_sto3g` | -2.1675605441 | -0.541890136 |
| `Hchain/chain_6_O_R1.51178_sto3g` | -3.2044118795 | -0.534068647 |
| `Hchain/chain_8_O_R1.51178_sto3g` | -4.2433910126 | -0.530423877 |
| `Hchain/chain_10_O_R1.51178_sto3g` | -5.2835524518 | -0.528355245 |
| `Hchain/chain_12_O_R1.51178_sto3g` | -6.3244185696 | -0.527034881 |
| `Hchain/chain_14_O_R1.51178_sto3g` | -7.3657328652 | -0.526123776 |
| `Hchain/chain_16_O_R1.51178_sto3g` | -8.4073474660 | -0.525459217 |

These are the exact rows of the seven instances, carried to 10 decimals, the full CI
convergence tolerance. The UCCSD rows on them (TenCirChem, arXiv:2303.10825, Table 1) lie
0.01 to 3.72 mHa above. That table also prints each UCCSD energy's error against full CI;
energy minus error agrees with these values within the rounding of the two printed columns
(0.01 mHa) for every chain but H10, where it gives -5283.58 mHa against -5283.55 mHa here
(a printed error of 1.37 mHa against 1.34 mHa from these values).

**Reproduce.** `python checks/hchain-fci/fci_all.py checks/hchain-fci/jobs.json > results.jsonl`
(PySCF; about 10 minutes, nearly all of it H16), then
`node checks/hchain-fci/compare.mjs results.jsonl passes/track3/sweep-rows-2026-10-20-hydrogen.json`.

## `holstein-ed-2026-11/`: the Holstein conventions, and variational energies of the four smallest instances

**Question.** (1) Does QMBL's Holstein convention (RULES.md §2.1: coupling g n_i (b†_i + b_i), phonon
term ω b†_i b_i, no zero-point energy) reproduce the sources that couple to n_i − 1/2, with the shift
−g²N/(4ω) at half filling? (2) What is the lowest energy that exact diagonalization with a phonon
cutoff gives on the four smallest Holstein instances, where no paper prints an exact energy?

**Design.** `holstein_ed.py` builds the Holstein (and Hubbard-Holstein) Hamiltonian on a chain with a
cutoff M on the total phonon number, in the instance's convention and in a source's convention
(coupling to n_i − ρ, optional ω/2 per site), and diagonalizes both with `eigsh`. `cases-1.json` is
the 4-site spinless chain of arXiv:2405.08701 Table 2 (ω = 1, g = 1.5, ρ = 1/2, antiperiodic),
2026-11-16. `rows_ed.py` uses the same Hamiltonian on the four instances, 2026-11-18, and prints the
true residual |Hv − Ev| at each cutoff. At half filling it counts phonons in the basis displaced by
g/(2ω) per site, where the cutoff converges faster (at M = 12 on 6 sites the plain basis gives
−8.57799, the displaced basis −8.58442). A cutoff keeps a subspace of the instance's states, and
the displacement maps that subspace onto states of the instance, so the lowest eigenvalue is an
upper bound and does not increase with M (RULES.md §2.1: `variational`).

**Result.** (1) (`results-1.jsonl`) −0.8939876 per site in the source's convention, against the
printed NQS −0.89394(7) and GFMC −0.895(1); the shift between the two conventions is −2.25, the
rule's value, to 1e-10. (2) (`results-2.jsonl`; every residual below 4e-12):

| instance | largest M | states | energy at the largest M | change from the M below |
|---|---|---|---|---|
| `Holstein/chain_4_A_f2_w1_g1.5` | 32 | 353,430 | −5.82595024588948 | 2e-15 |
| `Holstein/chain_6_P_f3_w1_g1.5` | 16 | 1,492,260 | −8.584423623000326 | 7.4e-8 |
| `Holstein/chain_4_P_f1_w0.5_g1` | 40 | 543,004 | −2.8343490235198243 | 4e-15 |
| `Holstein/chain_4_P_e4_w4_g2` | 20 | 382,536 | −10.29198866359705 | 4.1e-10 |

The other rows on these instances: the MLP rows of arXiv:2405.08701 lie 1.9e-4 (0.7 sigma, 4 sites)
and 5.0e-3 (4.2 sigma, 6 sites) above; the GFMC rows of cond-mat/9512046, −5.830(4) and −8.583(6),
are 1.0 sigma below and 0.2 sigma above; the best VMC row of arXiv:1403.4150 on the one-electron
chain, −2.796(1), is 3.8e-2 above; on the ω = 4 chain the CP-AFQMC row of arXiv:2012.13473,
−10.293(2), is 0.5 sigma below, and its DMRG row, −10.292, is this energy rounded to three decimals.

**Conclusion.** The convention and the shift rule hold. The four energies were rows of QMBL from
2026-11-18 to 2026-11-24 and were removed when QMBL stopped adding rows of its own (RULES.md §8.2).
The convention check makes no row.

**Reproduce.** With numpy and scipy, on a laptop (Apple M5): `rows_ed.py` takes 28 s for all
four instances and peaks at 3.4 GB (6 sites at M = 16).

```bash
python checks/holstein-ed-2026-11/holstein_ed.py checks/holstein-ed-2026-11/cases-1.json results-1.jsonl
python checks/holstein-ed-2026-11/rows_ed.py > results-2.jsonl
```

## `tfising-chain-8-ed/`: the two 8-site TFIsing rings of pull request #30

**Question.** Pull request #30 (2026-12-17) submitted exact energies for `TFIsing/chain_8_P_0.5`
and `TFIsing/chain_8_P_2` (RULES.md 8.3). Do they agree with an independent solution?

**Design.** `H = -sum Z_i Z_{i+1} - h sum X_i` on the periodic 8-site ring, Pauli convention.
Two solutions: the dense 256 x 256 matrix diagonalized with numpy, and the closed-form
free-fermion energy of the even fermion-parity sector, `E0 = -sum_k sqrt(1 + h^2 - 2h cos k)`
over k = (2n+1)π/8, in mpmath at 40 digits.

**Result** (`results.txt`, 2026-12-19). h = 0.5: −8.509082235140278 (free fermions),
−8.509082235140296 (dense). h = 2: −17.018164470280556 and −17.018164470280553. The submitted
values agree to a relative 1.2e-15 or better. The 24-site Heisenberg ring of the same pull
request is checked by `bethe-heisenberg-chain/` (`results.txt`, N = 24).

**Reproduce.** `uv run --with numpy --with mpmath python -I checks/tfising-chain-8-ed/tfi_check.py` (one second).

## `hchain-fci/`: tighter FCI for the 0.8 Å STO-3G chains (2026-12-19)

**Question.** Pull request #30 submitted FCI energies for `Hchain/chain_N_O_R1.51178_sto3g`,
N = 4 to 14, to 12 decimals. QMBL's run of 2026-11-09 (`results.jsonl`) used an energy
tolerance of 1e-10. At N = 12 it differs from the submitted value by 1.8e-11 Ha, a relative
2.8e-12, which is more than RULES.md 8.3 allows.

**Design.** The same driver, `fci_all.py`, with the tolerance as a second argument:
`python -I fci_all.py jobs-r151178.json 1e-13` (PySCF 2.14.0, 16 threads).

**Result** (`results-r151178-tol1e-13.jsonl`). Every submitted value lies within 8.8e-13 Ha
(a relative 2.1e-13) of the new run. N = 16 has no submitted value and was not rerun.

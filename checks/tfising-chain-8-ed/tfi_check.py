# QMBL re-evaluation of TFIsing chain_8_P_{0.5,2}: H = -sum Z_i Z_{i+1} - h sum X_i on the periodic ring.
# (1) dense diagonalisation of the 256 x 256 matrix; (2) closed-form free-fermion energy, even sector,
# k = (2n+1) pi / N: E0 = -sum_k sqrt(1 + h^2 - 2 h cos k), in mpmath at 40 digits.
import sys, numpy as np, mpmath as mp
mp.mp.dps = 40
N = 8
for h in (0.5, 2):
    s = np.arange(1 << N)
    H = np.zeros((1 << N, 1 << N))
    for i in range(N):
        j = (i + 1) % N
        H[s, s] -= 1 - 2 * (((s >> i) ^ (s >> j)) & 1)
        H[s ^ (1 << i), s] -= h
    e_dense = np.linalg.eigvalsh(H)[0]
    hm = mp.mpf(h)
    e_ff = -mp.fsum(mp.sqrt(1 + hm**2 - 2*hm*mp.cos((2*n + 1) * mp.pi / N)) for n in range(N))
    print(f"h={h} dense={e_dense!r} freefermion={mp.nstr(e_ff, 25)}")

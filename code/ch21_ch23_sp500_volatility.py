"""Chapters 21-23: volatility of S&P 500 daily returns, 2006-2010 (T = 1259).

The data ship with the arch package (arch.data.sp500): no download is needed.
Replicates: descriptive statistics and Jarque-Bera, the correlograms of returns and squared returns,
the ARCH-LM test, ARCH(1), GARCH(1,1) with normal and Student-t errors, EGARCH, GJR-GARCH,
the model comparison table and the variance forecasts.
Requires: pip install arch statsmodels
"""
import numpy as np
import statsmodels.api as sm
from scipy import stats
from arch import arch_model
from arch.data import sp500
from statsmodels.stats.diagnostic import acorr_ljungbox, het_arch
from statsmodels.tsa.stattools import acf

p = sp500.load()["Adj Close"]
r = (100 * np.log(p).diff().dropna())["2006":"2010"]      # returns in percent: always scale before GARCH
T = len(r)

# ---- Chapter 21: stylised facts
jb, jb_p = stats.jarque_bera(r)
print(f"T = {T}  mean = {r.mean():.4f}  sd = {r.std():.4f}  min = {r.min():.3f}  max = {r.max():.3f}")
print(f"skewness = {stats.skew(r):.3f}  kurtosis = {stats.kurtosis(r, fisher=False):.3f}  JB = {jb:.2f}")
print("ACF returns, lags 1-6:", acf(r, nlags=6)[1:].round(3), " band = +/-", round(2 / np.sqrt(T), 3))
print("ACF squares, lags 1-6:", acf(r**2, nlags=6)[1:].round(3))
print("Ljung-Box Q(10): returns %.2f, squares %.2f" % (acorr_ljungbox(r, [10]).lb_stat.iloc[0], acorr_ljungbox(r**2, [10]).lb_stat.iloc[0]))

# ARCH-LM(1) by hand: regress squared residuals on their own lag, LM = T* x R2
u = r - r.mean()
u2 = (u**2).to_numpy()
aux = sm.OLS(u2[1:], sm.add_constant(u2[:-1])).fit()
print(f"ARCH-LM(1): const = {aux.params[0]:.4f}, lag = {aux.params[1]:.4f}, R2 = {aux.rsquared:.6f}, LM = {aux.nobs * aux.rsquared:.3f}")
print("ARCH-LM(5) = %.2f" % het_arch(u, nlags=5)[0])

# ---- Chapter 23: estimation and comparison
specs = {
    "ARCH(1)":          dict(vol="ARCH", p=1),
    "GARCH(1,1)":       dict(vol="GARCH", p=1, q=1),
    "GARCH(1,1)-t":     dict(vol="GARCH", p=1, q=1, dist="t"),
    "EGARCH(1,1)":      dict(vol="EGARCH", p=1, o=1, q=1),
    "GJR-GARCH(1,1)":   dict(vol="GARCH", p=1, o=1, q=1),
    "GJR-GARCH(1,1)-t": dict(vol="GARCH", p=1, o=1, q=1, dist="t"),
}
fits = {}
for name, kw in specs.items():
    res = arch_model(r, mean="Constant", **kw).fit(disp="off")
    fits[name] = res
    z = res.std_resid.dropna()
    q = acorr_ljungbox(z**2, [10])
    print(f"\n{name}: logL = {res.loglikelihood:.2f}  AIC = {res.aic:.2f}  BIC = {res.bic:.2f}  Q(10) on z^2 = {q.lb_stat.iloc[0]:.2f} (p = {q.lb_pvalue.iloc[0]:.3f})")
    print(res.params.round(4).to_string())

g = fits["GARCH(1,1)"]
a, b, w = g.params["alpha[1]"], g.params["beta[1]"], g.params["omega"]
print(f"\nGARCH(1,1): persistence = {a + b:.4f}, unconditional variance = {w / (1 - a - b):.3f}, half-life = {np.log(0.5) / np.log(a + b):.1f} days")
print("LR test ARCH(1) vs GARCH(1,1): %.2f" % (2 * (g.loglikelihood - fits["ARCH(1)"].loglikelihood)))
f = g.forecast(horizon=22).variance.iloc[-1]
print("Variance forecasts h = 1, 2, 5, 10, 22:", f.iloc[[0, 1, 4, 9, 21]].round(3).to_list(), " 10-day sum:", round(f.iloc[:10].sum(), 2))

# what happens without scaling: the optimiser does not move from its starting values
bad = arch_model(r / 100, vol="GARCH", p=1, q=1).fit(disp="off", show_warning=False)
print("\nReturns as decimals:", bad.params.round(4).to_dict())

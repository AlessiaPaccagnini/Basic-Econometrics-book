"""Chapter 9: functional form (Wooldridge data sets wage2, ceosal1 and wage1).

Replicates:
  the same wage regression in levels and in logs (wage2, T = 935)
  salaries and sales in levels and in logs (ceosal1, T = 209)
  wages and experience: the quadratic and its turning point (wage1, T = 526)
  the return to education, Mincer equation (wage1)
  Ramsey's RESET test, built in and by hand
Requires: pip install wooldridge statsmodels
"""
import numpy as np
import wooldridge as woo
import statsmodels.formula.api as smf
from scipy import stats
from statsmodels.stats.diagnostic import linear_reset

# ---- levels and logs (wage2)
wage2 = woo.data("wage2")
print(smf.ols("wage ~ age + educ", wage2).fit().summary().tables[1])
print(smf.ols("np.log(wage) ~ age + educ", wage2).fit().summary().tables[1])

# ---- salaries and sales (ceosal1): salary in $1000s, sales in $ millions
ceo = woo.data("ceosal1")
lev = smf.ols("salary ~ sales", ceo).fit()
log = smf.ols("np.log(salary) ~ np.log(sales)", ceo).fit()
print(lev.summary().tables[1], "R2:", round(lev.rsquared, 4))
print(log.summary().tables[1], "R2:", round(log.rsquared, 4))

# ---- wages and experience (wage1)
wage1 = woo.data("wage1")
lin = smf.ols("wage ~ exper", wage1).fit()
quad = smf.ols("wage ~ exper + I(exper**2)", wage1).fit()
print(quad.summary().tables[1], "R2:", round(quad.rsquared, 3), "F:", round(quad.fvalue, 2))
b = quad.params
print("turning point:", round(-b["exper"] / (2 * b["I(exper ** 2)"]), 1), "years")

# ---- Mincer equation (wage1)
mincer = smf.ols("np.log(wage) ~ educ", wage1).fit()
print(mincer.summary().tables[1], "R2:", round(mincer.rsquared, 3))
print("exact effect of one more year: %.1f%%" % (100 * (np.exp(mincer.params["educ"]) - 1)))

# ---- RESET, built in (adds yhat^2 and yhat^3)
for name, m in [("linear", lin), ("quadratic", quad)]:
    r = linear_reset(m, power=3, use_f=True)
    print(f"RESET, {name}: F = {float(r.fvalue):.2f}, p-value = {float(r.pvalue):.4f}")

# ---- RESET by hand for CEO salary on sales (adds yhat^2, yhat^3, yhat^4)
ceo = ceo.assign(yhat=lev.fittedvalues)
aux = smf.ols("salary ~ sales + I(yhat**2) + I(yhat**3) + I(yhat**4)", ceo).fit()
F = ((lev.ssr - aux.ssr) / 3) / (aux.ssr / aux.df_resid)
print(f"RSS_R = {lev.ssr:,.0f}, RSS_UR = {aux.ssr:,.0f}, F = {F:.2f}, p-value = {1 - stats.f.cdf(F, 3, aux.df_resid):.2f}")

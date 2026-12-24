"""Chapter 11: the Chow test on a wage equation by gender (Wooldridge data set wage1, T = 526).

Requires: pip install wooldridge statsmodels
"""
import wooldridge as woo
import statsmodels.formula.api as smf
from scipy import stats

wage1 = woo.data("wage1")


def chow(formula, data, mask, k):
    """F test that all k coefficients are the same in the two groups defined by mask."""
    m_all = smf.ols(formula, data).fit()
    m1 = smf.ols(formula, data[mask]).fit()
    m2 = smf.ols(formula, data[~mask]).fit()
    T = m_all.nobs
    F = ((m_all.ssr - m1.ssr - m2.ssr) / k) / ((m1.ssr + m2.ssr) / (T - 2 * k))
    return m_all, m1, m2, F, 1 - stats.f.cdf(F, k, T - 2 * k)


m_all, m_w, m_m, F, p = chow("wage ~ educ + exper", wage1, wage1.female == 1, k=3)
for name, m in [("Whole sample", m_all), ("Women", m_w), ("Men", m_m)]:
    print(f"{name:<13} T = {int(m.nobs):>3}  {m.params.round(3).to_dict()}  RSS = {m.ssr:.1f}")
print(f"F = {F:.2f}, 5% critical value F(3, {int(m_all.nobs) - 6}) = {stats.f.ppf(0.95, 3, m_all.nobs - 6):.2f}, p-value = {p:.4f}")

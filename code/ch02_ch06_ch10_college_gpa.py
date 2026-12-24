"""Chapters 2, 6 and 10: college GPA and SAT scores (Wooldridge data set gpa2, T = 4137).

Replicates:
  Chapter 2  - does the SAT influence college GPA, or do we need other variables?
  Chapter 6  - adding one regressor at a time: R2, adjusted R2, AIC, BIC
  Chapter 10 - are girls better than boys at college? Dummy and interaction
Requires: pip install wooldridge statsmodels
"""
import wooldridge as woo
import statsmodels.formula.api as smf

gpa2 = woo.data("gpa2")

# ---- Chapter 2: simple and multiple regression
m1 = smf.ols("colgpa ~ sat", gpa2).fit()
print(m1.params.round(5), "t on sat:", round(m1.tvalues["sat"], 1), "R2:", round(m1.rsquared, 3))
m2 = smf.ols("colgpa ~ sat + tothrs + hsize + hsperc", gpa2).fit()
print(m2.summary())

# ---- Chapter 6: adding one regressor at a time
print("\nModel                 K     R2  adj.R2      AIC      BIC")
rhs = []
for x in ["sat", "tothrs", "hsize", "hsperc", "female", "athlete"]:
    rhs.append(x)
    m = smf.ols("colgpa ~ " + " + ".join(rhs), gpa2).fit()
    print(f"+ {x:<18} {len(rhs)+1:>2} {m.rsquared:6.3f} {m.rsquared_adj:7.3f} {m.aic:8.1f} {m.bic:8.1f}")

# ---- Chapter 10: pooled regression, the two sub-samples, the dummy, the interaction
pooled = smf.ols("colgpa ~ sat + tothrs + hsize", gpa2).fit()
print("\nPooled:", pooled.params.round(5).to_dict())
for g, name in [(0, "men"), (1, "women")]:
    sub = gpa2[gpa2.female == g]
    print(name, "T =", len(sub), smf.ols("colgpa ~ sat + tothrs + hsize", sub).fit().params.round(5).to_dict())
dummy = smf.ols("colgpa ~ sat + tothrs + hsize + female", gpa2).fit()
print(dummy.summary().tables[1], "R2:", round(dummy.rsquared, 3), "F:", round(dummy.fvalue, 1))
inter = smf.ols("colgpa ~ sat + tothrs + hsize + female + female:sat", gpa2).fit()
print(inter.summary().tables[1], "R2:", round(inter.rsquared, 3))

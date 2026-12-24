# Python code for the examples

Scripts that reproduce the examples of *Introductory Basic Econometrics* that use publicly available data.
Each script prints the numbers shown in the book.

```
pip install -r requirements.txt
python ch09_functional_form.py
```

| Script | Chapters | Data | Where the data come from |
|---|---|---|---|
| `ch02_ch06_ch10_college_gpa.py` | 2, 6, 10 | `gpa2` | Wooldridge data sets, Python package `wooldridge` |
| `ch09_functional_form.py` | 9 | `wage2`, `ceosal1`, `wage1` | Wooldridge data sets, Python package `wooldridge` |
| `ch11_chow_test.py` | 11 | `wage1` | Wooldridge data sets, Python package `wooldridge` |
| `ch21_ch23_sp500_volatility.py` | 21, 22, 23 | S&P 500, 2006-2010 | ships with the `arch` package (`arch.data.sp500`) |

The Longley example of Chapter 6 has its code in the chapter (`sm.datasets.longley`).

Not covered: the examples built on simulated data (the chapters show the code that generates a series of the same kind;
a new simulation gives different numbers) and the other examples whose data are not included yet.

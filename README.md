# Introductory Basic Econometrics

An online book by Alessia Paccagnini (UCD Michael Smurfit Graduate Business School), inspired by the lecture notes she created for her students in Financial Econometrics (FIN 41660) at University College Dublin. This repository holds the Quarto edition.

## What is in this folder

| Path | What it is |
|---|---|
| `docs/` | The rendered website. This is what GitHub Pages serves. |
| `*.qmd` | One page per chapter (`ch01.qmd` to `ch26.qmd`), plus the preface (`index.qmd`), history, review exercises, formula sheet, final test, flashcards, games and appendices. |
| `_quarto.yml` | Book structure (parts, chapter order), theme and options. |
| `assets/book.css` | Styles of the boxes, quizzes and games. |
| `assets/bank.js` | Question bank, flashcards, section titles and the map from section to page. |
| `assets/fe.js` | Quiz engine with feedback, checklists and "My progress". |
| `images/` | Figures and portraits. |
| `code/` | Python scripts that replicate the examples built on public data (see Appendix E of the book). |

## Put it online with GitHub Pages

1. Create a repository on GitHub and upload the whole content of this folder (including `docs/` and the empty file `.nojekyll`).
2. In the repository: **Settings → Pages → Build and deployment → Deploy from a branch**, branch `main`, folder `/docs`. Save.
3. After a minute or two the book is at `https://<your-user>.github.io/<repository>/`.

No software is needed for these steps: the site in `docs/` is already rendered.

## Change something

1. Install Quarto (https://quarto.org), version 1.11 or later.
2. Edit a `.qmd` file. Chapter text is HTML inside ```` ```{=html} ```` blocks; section headings are ordinary Markdown (`## Title {#id}`).
3. Run `quarto render` in this folder, then commit and push, `docs/` included.

Questions live in `assets/bank.js` (field `mcq`): one question per line, fields separated by a vertical bar:
`chapter|name|question|4 options|index of the right option|explanation|section id|why each option is wrong (4 fields, empty for the right one)`.

## What differs from the Claude edition

- The built-in AI tutor only works inside Claude. Here each chapter has an "Ask an AI assistant" box that copies a prompt (tutor rules, chapter text, question) to paste into Claude or another assistant.
- Checklist ticks, quiz scores and flashcard progress are stored in the reader's browser, per site. Nothing is sent anywhere.
- The two editions are separate copies: a change made in one does not appear in the other.

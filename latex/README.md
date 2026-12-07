# Academic CV generator

Uses the website JSON and BibTeX directly; no duplicated CV database.

On Ubuntu:

```bash
sudo apt install latexmk texlive-luatex texlive-latex-extra lmodern
cd latex
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python main.py
```

Outputs: `build/cv.tex` and `build/cv.pdf`. Use `python main.py --tex-only` without a TeX installation.

Edit CONFIG at the top of main.py to toggle sections, contact fields, photo, publication categories/year/links, supervision groups, projects, software selection and descriptions. Edit template.tex for typography and layout. The default is a concise English professional CV, with detailed academic sections disabled but still available in CONFIG. Education and awards have configurable limits. The headline and current appointment date are editable in CONFIG. The target is one or two pages, not a guaranteed page count. Publication categories follow the website rules. The generator does not replace CV/my_CV.pdf or modify deployment. Generated files are ignored by Git.

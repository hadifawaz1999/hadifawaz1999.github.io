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

Edit CONFIG at the top of main.py to toggle sections, contact fields, photo, publication categories/year/links, supervision groups, projects, software selection and descriptions. Edit template.tex for typography and layout. The default is an English academic CV; optional biography, news, visitors, certificates and phone are disabled. The current appointment comes from profil.json (no start date is inferred). Publication categories follow the website rules. The generator does not replace CV/my_CV.pdf or modify deployment. Generated files are ignored by Git.

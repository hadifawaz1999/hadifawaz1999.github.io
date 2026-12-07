# Short CV (English / French)
Install LuaLaTeX and Python dependencies as before. From latex/short-CV:
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python main_en.py
python main_fr.py
```
Outputs build/en/cv.pdf and build/fr/cv.pdf. Both accept --tex-only.
Edit CONFIG in each entry point (shared defaults in generator.py). French uses an editable exact-string translation dictionary; unmatched source text stays in English, especially optional academic sections and new data. No automatic translation or network calls. Template is shared. One-page target; enabling more content can add pages. Design inspired by AltaCV and Awesome-CV, independently implemented.

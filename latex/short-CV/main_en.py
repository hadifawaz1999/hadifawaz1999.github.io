from copy import deepcopy
from pathlib import Path
from shutil import copy2
from generator import DEFAULT_CONFIG, main

CONFIG = deepcopy(DEFAULT_CONFIG)
CONFIG["photo"] = True
CONFIG["sections"]["projects"] = True
CONFIG["project_groups"]["past"] = False
# Edit any CONFIG switch here to override the shared defaults.

if __name__ == "__main__":
    pdf = main(CONFIG, "en")
    if pdf is not None:
        destination = Path(__file__).resolve().parents[2] / "CV" / "my_CV.pdf"
        copy2(pdf, destination)
        print(f"Website CV updated: {destination}")

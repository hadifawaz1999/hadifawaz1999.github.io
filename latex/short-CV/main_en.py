from copy import deepcopy
from generator import DEFAULT_CONFIG, main

CONFIG = deepcopy(DEFAULT_CONFIG)
CONFIG["photo"] = True
CONFIG["sections"]["projects"] = True
CONFIG["project_groups"]["past"] = False
# Edit any CONFIG switch here to override the shared defaults.

if __name__ == "__main__":
    main(CONFIG, "en")

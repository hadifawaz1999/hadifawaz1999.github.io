from copy import deepcopy
from generator import DEFAULT_CONFIG, main

CONFIG = deepcopy(DEFAULT_CONFIG)
CONFIG["photo"] = True
CONFIG["headline"] = "Maître de conférences en informatique | Apprentissage automatique"
CONFIG["appointment_date"] = "2025–présent"
CONFIG["sections"]["projects"] = True
CONFIG["project_groups"]["past"] = False
# Edit any CONFIG switch here to override the shared defaults.

# Exact source strings are mapped to French; extend for newly added website data.
TRANSLATIONS = {
    "Research interests": "Domaines de recherche",
    "Professional experience": "Expérience professionnelle",
    "Education": "Formation",
    "Honours and awards": "Prix et distinctions",
    "Teaching": "Enseignement",
    "Open-source software": "Logiciels libres",
    "Skills and languages": "Compétences et langues",
    "Research projects": "Projets de recherche",
    "Role": "Rôle",
    "Funding": "Financement",
    "Internship": "Stage",
    "6 months": "6 mois",
    "PhD in Computer Science": "Doctorat en informatique",
    "Bachelor Degree in Engineering": "Diplôme d’ingénieur (Bachelor)",
    "Languages": "Langues",
    "Arabic": "Arabe",
    "French": "Français",
    "English": "Anglais",
    "Data Science": "Science des données",
    "Time Series": "Séries temporelles",
    "Pattern Recognition": "Reconnaissance de formes",
    "Machine Learning": "Apprentissage automatique",
    "Deep Learning": "Apprentissage profond",
    "Human Motion Generation": "Génération de mouvements humains",
    "Generative Models": "Modèles génératifs",
    "Time Series Classification": "Classification de séries temporelles",
    "Core developer": "Développeur principal",
    "Partner/Member": "Partenaire / membre",
    "Member": "Membre",
    "PI": "Responsable scientifique",
    "Series-to-Series Transformation": "Transformation de séries temporelles",
    "Domain Foundation Models For Time Series Classification": "Modèles de fondation spécialisés pour la classification de séries temporelles",
    "Multi-Modal Big Data Analytics: knowledge distillation and deep learning for actionable insights": "Analyse multimodale de données massives : distillation de connaissances et apprentissage profond",
    "Algorithm and Data Structures": "Algorithmique et structures de données",
    "Artificial Intelligence – Reinforcement Learning": "Intelligence artificielle – apprentissage par renforcement",
    "Advanced Deep Learning": "Apprentissage profond avancé",
    "Open Source Development": "Développement open source",
    "Statistical and Machine Learning": "Apprentissage statistique et automatique",
    "ENSISA · 1st year": "ENSISA · 1re année",
    "ENSISA · 2nd year": "ENSISA · 2e année",
    "ENSISA · 3rd year": "ENSISA · 3e année",
    "Master in Science, <a href=\"https://micas.telecom-paris.fr/\">MICAS</a> program with highest honours": "Master recherche MICAS, mention très bien",
    "Best PhD Thesis Award, <a href=\"https://www.uha.fr/en/index.html\">Université de Haute-Alsace</a>, for <a href=\"https://theses.hal.science/tel-05164981/document\">Deep Learning for Time Series Analysis with Application on Human Motion</a> (announced in 2026).": "Prix de thèse 2025 de l’Université de Haute-Alsace (annoncé en 2026)."
}

if __name__ == "__main__":
    main(CONFIG, "fr", TRANSLATIONS)

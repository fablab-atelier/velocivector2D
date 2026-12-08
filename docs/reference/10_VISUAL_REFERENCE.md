# 10 — Référence visuelle

Captures de la version source au commit de [00](00_INDEX.md), sous Edge, à 1440 × 1000 pixels CSS, thème sombre. Les écrans ci-dessous sont de vrais rendus de l’interface. Les géométries de démonstration sont synthétiques.

## 01 — État au démarrage

![Fenêtre de dessin au démarrage](screenshots/01-dessin.png)

**Reproduire**. Ouvrir `index.html` dans Edge avec un profil neuf. Langue française et thème sombre, dessin vierge, outil Sélection. Conserver le panneau des raccourcis déplié.

**Observer**. Menus sur une rangée. Contraintes et modifications en bande haute. Pictogrammes de dessin en colonne. Origine POA au croisement des axes. Panneau de droite avec un calque noir « 0 », choix de l’origine, opacité de construction de 80 % et des cotes de 60 %. Les indications contextuelles restent en pied de zone de dessin.

## 02 — Impression à 1:1

![Aperçu d’impression A4 à 1:1](screenshots/02-impression.png)

**Reproduire**. En millimètres, créer un carré de (0,0) à (130,130), puis un cercle de centre (65,65) et de rayon 32 sur le calque visible. Cliquer sur Tout voir, ouvrir **Fichier → Imprimer…**. Garder A4 portrait, **Taille réelle (1:1)**, marges de 10 et dessin centré.

**Observer**. Boîte modale, contrôles à gauche et feuille blanche à droite. Le carré reste centré, le cercle reste concentrique. La marge pointillée appartient à l’aperçu. Le recadrage de la sélection, la boîte système d’impression et le résultat papier sont des vérifications séparées. La liste étroite peut tronquer les libellés à l’écran.

## États encore à capturer

Les captures livrées ne couvrent que les états décrits. Pour compléter la comparaison visuelle Rust, rejouer les scénarios du [catalogue](08_REGRESSION_TEST_SCENARIOS.md), notamment les sources de cotes mises en évidence, le cadre en échelle, les trois temps de feedback des relations, les aimants, les ateliers d’import et de plugins, le thème clair et le persan RTL.

# 02 — Interface et expérience utilisateur

**Code**. La structure de référence est `index.html`. Les dimensions ci-dessous sont en pixels CSS. Le rendu des pictos dépend aussi de `cursors.js` et des fabricants DOM de `app.js`. Consulter l’inventaire DOM en fin de document pour les points d’ancrage exacts.

## Fenêtre principale

`body` est une grille verticale avec en-tête, navigation, espace de travail extensible et pied. Le centre contient le rail de dessin à gauche, le Canvas extensible et les propriétés/calques à droite. Règle de base CSS du rail, largeur 58 et boutons de hauteur minimale 35. Panneau de droite de base 224 avec remplissage 12. Sous 720 pixels le panneau de base passe à 165, l’en-tête peut revenir à la ligne. Les règles plus spécifiques par dialogue et mode modifient ces dimensions. Le Canvas remplit son conteneur et neutralise les gestes tactiles natifs par `touch-action:none`. Les styles de focus au clavier utilisent un contour de 2 px. Thème clair/sombre et traits adaptés au contraste via `applyTheme`, `drawingLayerInk`.

| Zone | Composition, variation et action |
| --- | --- |
| Fichier | Nouveau, Ouvrir, Ouvrir récent, import vectoriel et matriciel, Enregistrer, Enregistrer sous, Export rapide, Imprimer, Préférences. Les raccourcis affichés suivent le réglage. |
| Projet | Tableau des cotes du dessin et échange CSV. |
| Contrainte, Dessin, Modification | Les commandes et bascules œil concernent les barres visibles. Les libellés du menu restent accessibles. Les options de visibilité peuvent être réinitialisées. |
| Extensions | Peuplement par le registre hôte, Fabrique d’ateliers séparée en bas lorsqu’il y a d’autres entrées. |
| Aide | Fenêtre par catégories, cartes avec outil, visuel, comportement et raccourci résolu au moment de l’affichage. À propos ouvre une fenêtre séparée. |
| Outils de dessin | Les variantes d’arc, rectangle et polyligne partagent leur bouton avec un indicateur. Appui prolongé et choix au relâchement. Les variantes gèrent leur libellé et leur icône. |
| Barre de modification | Actions à pictogrammes, séparateur puis grille et aimantation, panneau de taille de la transformation et contrôle du trait de construction. Le cadre de sélection donne les tailles X et Y et le déplacement relatif ou absolu. |
| Panneau droit | Options de l’état courant, pile de calques, poignées de réordonnancement, couleur et visibilité, origine active, contrôles raster lorsqu’un calque image est actif. Les réglages généraux de construction et de cotes restent disponibles. |
| Pied | Indication de l’outil et messages, coordonnées/zoom, panneau de raccourcis repliable en bas à droite. Les informations évoluent avec l’outil et les modificateurs. |

## Couches de feedback

- Les tracés et points survolés se distinguent de l’état neutre et de la sélection. Les références théoriques se matérialisent au survol ou quand elles sont utilisées par une relation visible. Le cadre de sélection porte les mesures au-dessus et à droite. Près d’une poignée, le comportement dépend de la zone et du mode de transformation.
- Flèche précise colorée par outil et indice contextuel en mode principal. Le profil de curseur historique est sélectionnable. L’indice d’aimantation reste distinct, avec quadrant d’affichage choisi selon le geste et la place disponible. Le texte garde son propre curseur d’édition.
- Contraintes par pictos colorés, sélectionnables sur le dessin. Une cote sélectionnée ou éditée prend une opacité entière. Pendant l’édition de formule, les cotes sources ressortent en vert foncé. Voir `drawConstraintBadge`, `drawDimensions`, `updateSnapIndicator`.
- Une prévisualisation de modification affiche l’original à 60 % dans les branches concernées. Les relations éliminées ou demandes impossibles sont signalées en rouge puis disparaissent. Les relations qui bloquent un déplacement protégé clignotent en vert sans suppression. `drawPreviewSource`, `drawRemovedRelations`, `drawBlockedMovement`.
- Les menus contextuels sont conditionnels. Dépendent notamment de la sélection de points, tracés, groupes, cotes et calques. Transfert/copie vers calque existant ou nouveau, groupement, propriétés de cotes, références et suppression passent par leurs handlers dédiés.

## Dialogues et adaptation

- Import vectoriel, aperçu zoomable, rapports par étape, paramètres, progression et insertion. Raster, aperçu à la molette, outils répartis en luminosité/couleurs, plan scanné, recadrage/redressement. Les dialogues sont distincts.
- Impression, grille en deux colonnes, largeur maximale 940 px ou 94 vw, hauteur maximale 94 vh, une colonne sous 650 px. Aperçu blanc, marges pointillées, déplacement souris ou flèches. Vue papier distincte du Canvas.
- Ateliers, dialogue commun monté par `plugins/host.js`, barre de titre déplaçable, poignée bas droite, géométrie sauvegardée par plugin, zone de rapport prioritaire sur la hauteur d’aperçu. Les onglets incluent préférences et à propos selon le contrat hôte.
- Préférences, navigation latérale et options langue, curseurs, raccourcis et valeurs d’outils. Le chargement de langue met à jour les textes statiques et les données construites par JS. Le persan passe le document en RTL. Certaines zones graphiques conservent leurs axes physiques.
- VelociFAO réutilise la coque mais remplace les commandes de projet, masque les menus et outils propres à la CAO et ajoute brut, opérations et programmes. Voir `velocifao/workspace.js` et `workspace.css`.

La géométrie exacte de chaque contrôle selon navigateur, thème, langue et densité reste à mesurer à partir du CSS et des captures. Les dimensions ci-dessus n’imposent pas de reprendre le pixel CSS comme unité logique dans Rust.

Voir [l’inventaire des contrôles et dialogues](annexe-dom.md).

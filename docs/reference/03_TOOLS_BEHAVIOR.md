# 03 — Comportements des outils

**Code**. Les identifiants correspondent à [01](01_FUNCTIONAL_SPECIFICATION.md). Les règles de focus et de gestes communes sont dans [04](04_INPUT_AND_SHORTCUTS.md). Un seuil en pixels concerne le geste, une tolérance en mm concerne la géométrie. Pour les outils qui partagent le même cycle, les conditions ci-dessous s’ajoutent au cycle commun.

## Pose et édition dans le Canvas

`choose` sélectionne l’outil et réinitialise les brouillons d’interaction concernés. `pointerdown` mémorise le point, la position écran, les modificateurs et l’heure. `pointermove` recalcule le candidat, suit l’angle, produit les guides et met à jour l’indice d’aimantation. `pointerup` arbitre pose simple et trajet, puis pousse les points et lance la construction si le nombre suffit. Le champ numérique passe par `Numeric.install` et le formulaire de pose. Les variantes partagent les mêmes mesures de glissade mais leur nombre d’étapes diffère. L’aperçu ne change pas le document. Une géométrie dégénérée est rejetée ou non proposée par `G.shape` et les chemins spécialisés. Le dernier point posé près d’une référence peut produire une relation lors du commit. Échap quitte les états temporaires selon la cascade, et peut terminer une chaîne ouverte.

```mermaid
stateDiagram-v2
  [*] --> Pret
  Pret --> Appui: appui mémorisé
  Appui --> Apercu: mouvement
  Appui --> Pose: relâchement bref
  Apercu --> Pose: relâchement et seuil accepté
  Pose --> Pret: points encore requis
  Pose --> Construction: points suffisants ou commande Terminer
  Construction --> Pret: commit accepté ou géométrie refusée
  Apercu --> Pret: perte de capture
```

| ID | Outil et séquence | Cas particuliers et ancrage |
| --- | --- | --- |
| VV-select | Sélection. Clic sur vide désélectionne, appui glissé sur vide trace un cadre. Corps/sommet/milieu/centre du cadre donne une prise. Ctrl, y compris pendant le glissé, bascule localement suivant la cible. | Objet, portion, groupe, point théorique et cote sont différents. Le déplacement global protège les relations. Un corps circulaire avec centre fixé peut permettre une variation de rayon. Ctrl sur contour ajuste rayon. Ctrl sur extrémité d’arc cible le point en privilégiant le rayon existant. `pick`, `pickBox`, `switchSelectionDrag`, `updateDragPreview`, `Formal.solveArcEndpoint`. |
| VV-poly | Polyligne classique. Départ, sommets successifs, fin par Entrée, Échap, double-clic ou retour sur le point initial avec assez de segments. Deux points donnent un segment. | En appui accepté, le point de pression et celui de relâchement peuvent prolonger la chaîne. Le bouton P utilise la variante active et L appelle la classique. La classique ne possède plus l’alternance d’arc tangent. `finishPolyline`, `delayedPointTools`. |
| VV-tangentPoly | Polyligne tangente. Sans Ctrl, pose de segment. Ctrl et direction du dernier élément permettent l’arc tangent jusqu’au point visé. | En revenant à un segment, tangence suggérée près de la tangente sortante. Seuil de 3° à contrôler en dessous et au dessus. Colinéarité possible à proximité sur segments, après les autres accroches. `G.tangentArc`, `tangentLineEnd`, `collinearLineEnd`. |
| VV-rect / VV-rectCenter | Rectangle par deux coins opposés ou centre puis coin. Variante par appui prolongé sur le bouton. | L’outil trace une polyligne fermée. Relations de forme automatiques, dont l’horizontale du côté supérieur dans la variante deux coins. `G.shape`, `Formal.shapeConstraints`. |
| VV-circle | Centre, rayon par point. | Rayon positif. Le centre peut s’accrocher à un point, origine ou support visible et porter une relation. `placingCircularCenter`, `snapped`, `Formal.automatic`. |
| VV-arc | Centre, départ, arrivée avec progression signée. Appui long du centre au départ ou du départ à l’arrivée selon point déjà posé. | Peut franchir 180°. Sens suit le déplacement du curseur, avec suivi du tour et centre réutilisable comme référence. `G.arcProgress`, `G.arcFromCenter`. |
| VV-arcThree | Deux points de bord d’abord, dont une paire en appui/glissé possible. Le pointeur fournit ensuite le troisième point; clic pour valider. | La courbe traverse le point intermédiaire choisi par la souris. Refuser les triplets colinéaires. `G.arc`, routage `pointerup`. |
| VV-polygon | Nombre de côtés, centre, sommet. | Régularité et contraintes automatiques à examiner pour chaque cardinalité. `G.shape`, `Formal.shapeConstraints`. |
| VV-ellipse | Centre, extrémité du premier axe, demi-largeur. | La troisième position fixe la largeur perpendiculaire. Les portions elliptiques existent aussi à l’import et après transformation. `G.shape`, `scaleAxes`. |
| VV-slot | Deux centres, ou deux extrémités selon option, puis demi-largeur. | Forme composée de deux droits et deux demi-cercles. Tangences et égalités de forme, segment de construction entre les centres. Les solveurs de cote et glissé ont des branches dédiées. `G.slotParts`, `stretchSlot`, `Formal.slotConstraints`, `slotCenterline`. |
| VV-bezier | Plume. Suite de nœuds, maintien/glissé pour deux points, Entrée/Échap pour arrêt, retour au départ pour fermer. | Le sélecteur expose les bras du nœud. Déplacer le point, tourner ou étirer une poignée. Longueurs dissociées sur un axe commun ou angles dissociés séparément. 138 % au départ. Ratio borné par le contrôle et le contexte de nœud. `finishBezier`, `G.splineHandle`, `bezierKnot`, `withBezierKnot`, `updateHandleFields`. |
| VV-point | Pose d’un point de construction par clic ou coordonnées. | Sert aux relations et cotes mais n’est pas écrit dans l’export vectoriel normal. |
| VV-origin | Pose de POT, dialogue de coordonnées absolues, Entrée valide. Sélection seule réouvre des propriétés modifiables. | Nom incrémental, choix d’origine active par calque, POA inchangé. `openOriginDialog`, `updateOriginEditor`, `layerOrigins`. |
| VV-offset | Sélectionner des éléments, saisir distance, cocher côté intérieur et/ou extérieur, choisir de garder la sélection. | Aperçu et validation passent par `offsetProposal`, `applyOffset`. Les côtés et cas ouverts dépendent de la topologie. La sélection source est gardée par défaut. |
| VV-text | Contenu et réglages, clic de pose. Glisser déplace, double-clic ouvre l’édition sur place, double-clic mot et triple-clic contenu dans cette édition. | Alignement gauche/centre/droite, hauteur, interlettre/interligne, échelle largeur et rotation. Modes droit, arc paramétré ou tracé associé, sens et orientation. Aperçu des polices dans leur famille. Source toujours éditable, export la transforme en tracés. Autorisation polices locales selon navigateur, nom mémorisé. `startInlineText`, `finishInlineText`, `cadTextValues`, `TextGeometry.vectorize`. |
| VV-dimension | Choisir un ou plusieurs éléments compatibles, survol pour choisir mode, poser puis saisir. | Près d’un segment ou de la ligne entre deux points, longueur. Déplacement de l’annotation propose largeur/hauteur. Cercle seul diamètre selon contexte, centre/bord rayon. Deux droites non parallèles angle, parallèles distance. Point/segment distance perpendiculaire. Centres et origines sont des références. Si la cote ne peut piloter, créer une cote pilotée avec avis. `dimensionDraft`, `dimensionTarget`, `dimensionClick`, `editDimension`, `Formal.dimensionGeometry`, `dimensionCanDrive`. |

### Cotes, tableau et contraintes

La cote s’affiche sur calque actif avec l’opacité globale, et ressort opaque lors de la sélection ou édition. Le déplacement de son repère change `offset` sans modifier la mesure. Suppr retire la cote sélectionnée. L’éditeur conserve l’expression et affiche la valeur évaluée sur le dessin. Cliquer sur une cote source insère son identifiant. Une expression ou référence affiche `fx :`, et la cote référencée ressort pendant la saisie. Dans le tableau, renommage, validation et import CSV passent par `DimensionTable`. Les relations de formule sont réconciliées lors de `commit`. Cycle ou référence absente doivent rester des cas de test.

Pour **VV-constraintWorkflow**, choisir la contrainte puis accumuler des références laisse l’outil actif. Sélectionner d’abord puis déclencher tente la demande et peut quitter après réussite. Le pictogramme est cliquable et supprimable. La coïncidence auto à la pose ou au déplacement est une voie différente de la fusion topologique. Un conflit de pose déclenche l’alerte rouge. Sources `collectConstraint`, `applyFormal`, `applyFormalBatch`, `Formal.accepts`, `make`, `residual`.

| ID | Références et effet |
| --- | --- |
| VV-horizontal / VV-vertical | Segment droit, alignement d’un axe. Peut provenir d’un dessin avec Maj ou mouvement compatible. |
| VV-coincident | Deux points, origine, ou point sur support. Droite/cercle prolongés pour segment/arc. Autres courbes projetées sur leur tracé. |
| VV-midpoint | Point et milieu d’un segment, ou milieux de deux segments dans la branche segment-segment. Point théorique visible quand utilisé. |
| VV-parallel / VV-collinear | Deux droites. Même axe directionnel, ou même droite de support pour colinéaire. |
| VV-radial | Segment et centre ou contour d’arc/cercle. Le support passe par le centre. |
| VV-perpendicular | Deux segments à angle droit. Picto placé à proximité de l’angle. |
| VV-equal | Longueurs de droits ou rayons de cercles/arcs. Lot via `equalSelection` en ignorant les types incompatibles. |
| VV-tangent | Segment/cercle ou arc et paires circulaires acceptées, selon résolution des contacts. |
| VV-symmetry | Deux cibles ponctuelles et axe de segment. |
| VV-locked | Référence fixée dans l’état géométrique de la contrainte. |

## Modification

Activation avant ou après sélection. Options à droite. Règle commune, Entrée applique quand le focus ne sert plus à saisir un paramètre. Après application, garder commande et sélection selon la branche. Échap ou autre outil quitte. Les commandes destructives peuvent retirer des relations et les afficher rouges avant disparition. Ctrl+Z restitue l’état dans une étape. Une transformation protégée peut refuser le résultat.

| ID | Geste, résultat et fonctions |
| --- | --- |
| VV-transform | Cadre de la sélection, mode automatique selon zone, saisie sur le tracé pour translation, zone proche hors cadre pour échelle, zone plus éloignée pour rotation. Verrouillage possible d’une fonction. `openTransformation`, le choix du mode dans les handlers, `snapTransform`, `finishTransformGesture` et handlers. |
| VV-move | Glisser depuis une prise ou centre de sélection. Position absolue ou différence, pivot par défaut au centre et possibilité de prise aimantée. Ctrl limite la portée selon l’état. |
| VV-scale | Poignées du cadre, dimensions X/Y, pivot, cadenas de ratio, adaptation des cotes selon option. Modèle anisotrope possible. Valeur insoluble restaure la précédente et clignote. `changeScale`, `commitTransform`. |
| VV-rotate | Centre de forme/groupe par défaut, choix du pivot dans le dessin. Clic bref sélectionne, appui puis glissé tourne. Angle signé dans la plage autour de ±180°. Maj apporte l’aimantation d’angle selon geste. `changeRotation`, `pickRotationGroup`. |
| VV-mirror | Choix horizontal, vertical ou segment. Axes du plan par défaut pour H/V. Point choisi décale l’axe, copie optionnelle. Relations conservées si remappables et satisfaites. |
| VV-reverse | Parcours identifié par des flèches répétées dans l’aperçu. Inverse le sens vectoriel, y compris l’ordre des parties et le balayage. Reste actif pour vérifier le sens et répéter. |
| VV-explode | Applique aux tracés sélectionnés seulement. Les fragments sont éditables individuellement avec l’outil. Vérifier remappage et groupes sur géométrie mixte. |
| VV-close | Ferme selon la tolérance de la commande et la sélection. Valeur utilisateur mémorisée et retour par défaut. `applyModification`, `closeTolerance`. |
| VV-autoClose | Sélection de contours entiers et compteurs ouvert/fermé. Après sélection en lot, fusion sur prolongement, ajout d’arc tangent à rayon coté, ou segment de fermeture. Tolérance de départ 0,1 mm. `applyAutomaticClosure`, `Formal.closeTraces`. |
| VV-fillet | Rayon puis coin à traiter. Cherche un arc tangent aux deux côtés, découpe et raccorde. En cas d’impossibilité, retour rouge sur la cible. Le portage doit tester les cas où cotes/contraintes doivent céder. `applyFillet`. |
| VV-scissors | Clic retire la portion jusqu’aux limites détectées. Maintien/glissé fait un trait temporaire et toutes les cibles touchées sont évaluées au relâchement. Tolérance 0,05 mm. Prolongement le long du contour et coïncidence aux limites par défaut. Distinguer raccord interne, point proche, croisement externe et auto-intersection. `scissorsTarget`, `scissorsSweep`, `applyScissorsCuts`. |

## Outils auxiliaires et ateliers

- **Construction**. X bascule la sélection, y compris une portion. Choisir le style dans le menu met à jour une sélection admissible. Trait et point-trait, visibilité par calque et opacité générale. **Grille et aimantation** ouvre les réglages de repère et les interrupteurs. **Panneau des raccourcis** mémorise l’état replié.
- **Calques**. Double clic renomme. La poignée réordonne. Suppr depuis la poignée retire un calque vide ou ouvre le dialogue de suppression/transfert si des éléments existent. Le transfert et la copie contextuels proposent aussi un nom de calque neuf. Entrée valide la création et l’action. Ctrl+Z annule le geste si enregistré.
- **Calque raster**. Angle, facteur, opacités active/inactive. Calibrer saisit deux points et la valeur de leur distance, puis recalcule le facteur. Tourner emploie la prise comme pivot, appui/glissé avec Maj par 15° et Ctrl au quart de la sensibilité. Caler au POA translate à partir d’un point choisi. `rasterMode`, `updateRasterRotation`, `applyRasterTransform`.
- **Import raster**. Molette et recentrage d’aperçu. Luminosité/contraste, pipette avec protection multiple et opacité du reste, nettoyage plan scanné, recadrage/redressement dont perspective. Modifier les réglages et valider produit le PNG. `renderRasterImport`, `RasterEditing`.
- **Import vectoriel**. Examiner source et proposition, zoomer, ajuster les tolérances, calculer manuellement au-dessus du seuil, puis insérer par calque ou sur un seul. Réglages d’usine par groupe ou global. Le rapport détaille résultats et étapes. Voir [06](06_FILE_FORMATS_AND_DATA.md).
- **Ateliers d’extension**. Engrenage et poulie/courroie génèrent des composants et les insèrent groupés par pièce. L’atelier poulie privilégie longueur primitive multiple du pas avec ajustement et retour visuel. Atelier avion produit nervures, demi-ailes, empennage et fuselage par catégories. Atelier drone propose châssis selon nombre d’hélices, perçages et visualisation des éléments. Fabrique d’ateliers décline un VCV avec cotes et textes, peut produire un paquet et rouvrir le VCV source. Le registre généré en [07](07_ARCHITECTURE.md) localise les paramètres, points d’entrée de calcul, handlers et insertions. Les interfaces internes et tests de chaque atelier sont à consulter pour transformer ces fiches en parité champ par champ.

Voir aussi l’[annexe des cas et paramètres](annexe-cas-et-parametres.md) pour les formes contraintes, les ateliers et VelociFAO.

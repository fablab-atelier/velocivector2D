# 04 — Entrées, focus et raccourcis

**Code**. `app.js` définit `shortcutCatalog`, `gestureDefaults`, `keyboardChord`, `pointerModifiers`, `updateGestureModifiers`. Le catalogue exact généré figure plus bas. Les touches des menus et de l’aide suivent la configuration utilisateur. La normalisation convertit les lettres en minuscules, espace en Space et traite Ctrl, Alt, Maj et Meta séparément. Alt peut s’appuyer sur la lettre physique de `event.code`. Les touches mortes, la composition et les modificateurs seuls ne forment pas une commande ordinaire. Le chargement des personnalisations élimine les doublons, migre les anciens pas des flèches et laisse un raccourci vide si sa valeur par défaut est occupée.

## Ordre et focus

1. Le dialogue de logo intercepte son interaction. Les modificateurs mettent ensuite à jour le dessin ou la rotation d’image. Le dialogue impression capte son propre raccourci pour soumettre. Les autres dialogues bloquent les raccourcis généraux selon la liste du gestionnaire.
2. Enregistrer, Ouvrir et Imprimer sont traités avant la garde des champs éditables. Dans une modification, Entrée traite d’abord le champ numérique ou la liste s’il a le focus, valide ou signale l’erreur, puis quitte le champ. Un nouvel appui permet d’appliquer.
3. Dans les autres champs texte et listes, les raccourcis ordinaires laissent la priorité à la saisie. Échap peut toujours entrer dans sa cascade. En dehors de ces champs et dialogues, les flèches déplacent la sélection avec répétition native et protection des relations. VelociFAO neutralise notamment déplacement au clavier, couper/coller et groupement par raccourci.
4. Échap ferme d’abord l’éditeur de cote ou rétablit la valeur mémorisée du champ actif, puis quitte les interactions/rubriques temporaires. Dans un tracé Bézier ou polyligne, la terminaison peut valider un contour ouvert. Vérifier la priorité par état dans le bloc `command==='exit'`. Entrée et les clics hors champ passent par les validations propres au formulaire. `Numeric.install` évalue à l’entrée, au changement et à la perte de focus, normalise les calculs littéraux, garde les expressions qui contiennent des références.

## Pointeur

| Geste | Routage |
| --- | --- |
| Clic gauche | `pointerdown` reconnaît d’abord les modes et poignées prioritaires. `pointerup` décide avec l’état mémorisé et le seuil du geste. |
| Pression puis glissé | `pointDragDelay=100` ms pour les outils de pose dans `delayedPointTools`, avec déplacement strictement supérieur à 4 px. En dessous, la pose utilise le point mémorisé à l’appui. Échelle, déplacement de cote et autres gestes ont leurs seuils propres, notamment 2 px pour valider l’échelle et 3 px pour la cote. |
| Relâchement | Termine un geste d’édition, finalise l’éventuel solveur, applique la géométrie et met à jour l’historique si accepté. Le mode temporaire de transformation automatique est restauré. |
| Perte de capture ou annulation | `lostpointercapture`/`pointercancel` nettoient le glissé et son timer. Vérifier chaque mode modal lors du portage. |
| Double-clic | Termine un tracé selon l’outil, sélectionne l’objet/segment, ouvre l’édition de texte, de cote ou de calque selon la cible. Triple clic dans l’éditeur de texte élargit la sélection au contenu de l’édition. |
| Molette / bouton milieu | Zoom autour du curseur, déplacement de la vue. Les aperçus raster et vectoriel ont leurs gestionnaires locaux. |
| Clic droit | Construit les actions de contexte d’après la cible. L’éditeur de texte et les boîtes modales ont leurs propres priorités. |
| Maj, Ctrl, Alt | Maj ajoute à la sélection ou aligne par pas de 15° selon contexte. Ctrl retire dans la sélection ou limite l’édition à la référence saisie. Alt sert à l’édition directe dans les branches concernées. Les modificateurs de geste sont configurables. |
| Tab, Maj+Tab, Espace | Tab peut arrondir la mesure en cours à 1 mm, Maj+Tab à 10 mm dans les états concernés, sinon Tab peut cycler l’accrochage suivant la configuration. Espace suspend l’aimantation. Alt+Tab appartient au système. |
| Survol de bouton de variante | Maintien 350 ms, suivi pendant le glissé et choix à la libération. Annulation de pointeur ferme le menu. |

Les combinaisons portées doivent être testées avec contrôle de focus, fenêtre modale, raccourci non assigné, touche maintenue et changement de modificateur en cours de glissé. Les collisions avec les raccourcis réservés du navigateur ou du système restent dépendantes de la plateforme.

## Catalogue des valeurs par défaut

### Déplacement au clavier

| Commande | Libellé | Valeur |
| --- | --- | --- |
| `nudge:1:ArrowLeft` | Déplacer la sélection de {distance} | `ArrowLeft` |
| `nudge:1:ArrowRight` | Déplacer la sélection de {distance} | `ArrowRight` |
| `nudge:1:ArrowUp` | Déplacer la sélection de {distance} | `ArrowUp` |
| `nudge:1:ArrowDown` | Déplacer la sélection de {distance} | `ArrowDown` |
| `nudge:0.1:ArrowLeft` | Déplacer la sélection de {distance} | `Ctrl+ArrowLeft` |
| `nudge:0.1:ArrowRight` | Déplacer la sélection de {distance} | `Ctrl+ArrowRight` |
| `nudge:0.1:ArrowUp` | Déplacer la sélection de {distance} | `Ctrl+ArrowUp` |
| `nudge:0.1:ArrowDown` | Déplacer la sélection de {distance} | `Ctrl+ArrowDown` |
| `nudge:10:ArrowLeft` | Déplacer la sélection de {distance} | `Maj+ArrowLeft` |
| `nudge:10:ArrowRight` | Déplacer la sélection de {distance} | `Maj+ArrowRight` |
| `nudge:10:ArrowUp` | Déplacer la sélection de {distance} | `Maj+ArrowUp` |
| `nudge:10:ArrowDown` | Déplacer la sélection de {distance} | `Maj+ArrowDown` |

### Fichier

| Commande | Libellé | Valeur |
| --- | --- | --- |
| `save` | Enregistrer | `Ctrl+s` |
| `saveAs` | Enregistrer sous | `Ctrl+Maj+s` |
| `open` | Ouvrir | `Ctrl+o` |
| `print` | Imprimer | `Ctrl+p` |

### Édition

| Commande | Libellé | Valeur |
| --- | --- | --- |
| `copy` | Copier | `Ctrl+c` |
| `cut` | Couper | `Ctrl+x` |
| `paste` | Coller | `Ctrl+v` |
| `undo` | Annuler | `Ctrl+z` |
| `group` | Grouper | `Ctrl+g` |
| `ungroup` | Dégrouper | `Ctrl+Maj+g` |
| `redo` | Rétablir | `Ctrl+y` |
| `redoAlternate` | Rétablir (second raccourci) | `Ctrl+Maj+z` |
| `remove` | Supprimer | `Delete` |
| `selectLayer` | Sélectionner les tracés du calque actif | `Ctrl+a` |
| `construction` | Basculer le trait de construction | `x` |

### Contraintes

| Commande | Libellé | Valeur |
| --- | --- | --- |
| `constraint:horizontal` | Horizontale | `Maj+h` |
| `constraint:vertical` | Verticale | `Maj+v` |
| `constraint:coincident` | Coïncidente | `Maj+c` |
| `constraint:midpoint` | Milieu | `Maj+m` |
| `constraint:parallel` | Parallèle | `Maj+p` |
| `constraint:collinear` | Colinéaire | `Maj+b` |
| `constraint:radial` | Radiale | `Maj+r` |
| `constraint:perpendicular` | Perpendiculaire | `Maj+d` |
| `constraint:equal` | Égale | `Maj+e` |
| `constraint:tangent` | Tangente | `Maj+t` |
| `constraint:symmetry` | Symétrie | `Maj+s` |
| `constraint:locked` | Verrouillée | `Maj+l` |

### Modification

| Commande | Libellé | Valeur |
| --- | --- | --- |
| `operation:transform` | Transformer | `Alt+t` |
| `operation:mirror` | Miroir | `Alt+m` |
| `operation:reverse` | Inverser | `Alt+i` |
| `operation:explode` | Éclater | `Alt+x` |
| `operation:close` | Fermer | `Alt+o` |
| `operation:autoClose` | Fermeture automatique | `Alt+j` |
| `operation:scissors` | Ciseaux | `Alt+c` |
| `operation:fillet` | Congé | `Alt+u` |
| `transform:auto` | Transformation automatique | `Alt+a` |
| `transform:move` | Verrouiller le déplacement | `Alt+g` |
| `transform:scale` | Verrouiller la mise à l’échelle | `Alt+s` |
| `transform:rotate` | Verrouiller la rotation | `Alt+r` |

### Dessin et navigation

| Commande | Libellé | Valeur |
| --- | --- | --- |
| `tool:select` | Sélection et déplacement | `v` |
| `tool:poly` | Polyligne (variante active) | `p` |
| `tool:tangentPoly` | Polyligne tangente | `u` |
| `tool:rect` | Rectangle | `r` |
| `tool:circle` | Cercle | `c` |
| `tool:arc` | Arc | `a` |
| `tool:polygon` | Polygone régulier | `g` |
| `tool:ellipse` | Ellipse | `e` |
| `tool:slot` | Oblong | `o` |
| `tool:bezier` | Plume Bézier | `b` |
| `tool:origin` | Origine de travail | `j` |
| `tool:point` | Point de construction | `n` |
| `tool:offset` | Décalage de tracé | `k` |
| `tool:text` | Texte | `t` |
| `tool:dimension` | Cotation intelligente | `i` |
| `polyAlternate` | Polyligne classique | `l` |
| `fit` | Tout voir | `f` |
| `finish` | Terminer ou appliquer | `Enter` |
| `exit` | Quitter / annuler la saisie | `Escape` |
| `cycleSnap` | Aimantation suivante | `Tab` |
| `suspendSnap` | Suspendre l’aimantation | `Space` |

### Gestes

| Commande | Libellé | Valeur |
| --- | --- | --- |
| `shiftKey` | Aligner par 15° / ajouter à la sélection | `Shift` |
| `ctrlKey` | Éditer localement / retirer de la sélection | `Control` |
| `altKey` | Édition directe du tracé | `Alt` |

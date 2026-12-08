# 05 — Géométrie, résolution et rendu

**Code**, sauf tests identifiés dans [08](08_REGRESSION_TEST_SCENARIOS.md). Les constantes font partie des conditions de comparaison. Les angles internes sont en radians, sauf interface et rotation raster. Coordonnées cartésiennes Y vers le haut et conversion écran Y vers le bas. `screen`, `world`, `gridPoint`, `viewFaoPoint` définissent la projection, le repère actif et l’adaptation FAO. Le zoom conserve le point sous le curseur. L’unité du document change l’interprétation du modèle, l’échange convertit via `Formats.millimeters`.

## Types et invariants

| Type | Champs géométriques dominants et sens |
| --- | --- |
| `point` | `p` coordonnée, référence de travail et construction. |
| `line` | `p=[a,b]`, orientation donnée par cet ordre. |
| `poly` | `p` suite de sommets, `closed` ajoute la liaison dernier-premier. |
| `circle` | `c,r`, centre et rayon. |
| `arc` | `c,r,a,s`, départ et balayage signé. |
| `ellipse` | `c,r,ry,a`, orientation de l’axe et demi-axes. `t,s` pour portion. |
| `bezier` | `p` contient les quatre contrôles cubiques. |
| `spline` | `p` contient les points de passage, `closed,tension,handles` déterminent les cubiques. |
| `path` | `segments` ordonnés et fermeture éventuelle, les portions peuvent être de familles différentes. |

Les entités portent une identité et un calque, éventuellement groupe et construction globale ou par portion. Le texte éditable et les images sont stockés à part. `geometry.serial` et `editing.valid` constituent les gardes à recopier dans le codec, avec `Formats.validateNative`. Les références utilisent notamment un ID et un indice de point, bord ou point théorique. Plusieurs outils doivent remapper ces indices après modification topologique.

## Algorithmes de référence

| Algorithme | Entrée → sortie | Paramètres et cas limites |
| --- | --- | --- |
| `G.arc`, `arcFromCenter`, `arcProgress` | Trois points ou centre/départ/arrivée → arc | Trois points quasi colinéaires refusés. La progression suit le signe et la continuité angulaire de la souris. |
| `G.tangentArc`, `tangentLineEnd`, `collinearLineEnd` | Élément précédent et arrivée → arc ou extrémité projetée | La proximité angulaire est testée dans le contexte d’outil. Vérifier inversion, quasi-alignement et départ coïncident. |
| `splineHandle`, `splineSpans`, `withBezierKnot` | Nœuds et modes de poignées → cubiques ou mise à jour locale | Défaut 138 %. Longueur dépend de l’espacement voisin, de la tension et du virage. Les modes longueur et angle sont séparés. Fermeture traite les voisins cycliquement. |
| `trace`, `traceAt`, `traceDerivative`, `traceLocation`, `boundsPoints` | Entité et paramètre, point ou zoom → points, tangente, projection ou enveloppe | Distinction entre dessin exact, échantillonnage et interfaces de calcul. Préserver les composantes d’un chemin mixte. Les intersections de deux droites seules ne couvrent pas les intersections génériques de courbes. |
| `transform`, `scaleAxes`, `reverse` | Entité, application et pivot → entité transformée | Une échelle anisotrope peut changer la famille d’une courbe circulaire. L’inversion inverse ordre, sens et index de styles. Vérifier le sens des arcs et la couture fermée. |
| `snapped` et `visibleSnapFeatures` | Point monde et visibilité → coordonnée et référence candidates | Rayon 10 px, tri par distance avec support de tracé après les points, fusion des candidats à moins de 0,1 px. Intersections de segments voisins, grille seulement en repli. Selon outil, suspension, sélection, origine et étape de dessin. |
| `hit`, `pickBox`, `pick` | Clic ou cadre et modificateurs → sélection d’objets/portions/références | Gauche-droite inclut entièrement, droite-gauche traverse. Groupe et comportement de fermeture automatique ont leur propre expansion. Les références utilisables dépendent des calques et de la construction visible. |
| `Edit.joinContours`, `Formal.remap` | Géométrie changée et références → nouveau contour et mapping | La fusion ne doit pas introduire un choix arbitraire à une jonction multiple. Protection du nombre de relations lorsqu’exigée par `commit`. |
| `Formal.coincidenceProjection` | Support et point → projection | Segment prolongé en droite, arc en cercle entier, courbe restante projetée sur le tracé. Vérifier un support dégénéré ou plusieurs paramètres proches. |
| `Formal.solve`, `solveTogether` | Entités, relations, ancrages, échéance → état valide ou échec | Résidus par type. Voies locales et couplées, système normal amorti et variante creuse. Tolérance de base 1e-7, 100 passes par défaut et couplage par défaut hors échéance. Se limiter au sous-graphe `connected` lorsque le contexte l’autorise. |
| `solveDimension`, `solveResize`, `solveArcEndpoint` | Cote ou cible d’édition, géométrie et contraintes → résultat résolu | Chemins spécialisés pour déplacement d’extrémité, oblong, contraintes de forme et protection des branches. `preservesContourOrientation` compare le sens et les contacts tangents. |
| `movementRelations`, `automatic` | Avant/après et visibilité → liste enrichie | Dépend de l’option coïncidence auto, type du geste, origine, support et proximité. Le résultat doit demeurer compatible avec l’état existant. |

`geometry.eps` vaut 1e-9. Il sert aux dégénérescences numériques et diffère des tolérances utilisateur en mm et des seuils d’interaction en pixels. `previewInterval` vaut 40 ms et `previewSolveBudget` 6 ms. En glissé, `updateDragPreview` limite les essais et peut garder la dernière prévisualisation cohérente. Au relâchement, `commit` revérifie l’état, tente la solution ancrée et peut refuser la modification. Les relations et les cotes sont réconciliées avant d’inscrire l’annulation.

## Rendu

`requestDraw` et `draw` composent fond, grille, rasters, géométrie des calques visibles, textes, relations, aperçu, points et annotations selon l’état. Le zoom transforme les coordonnées de modèle, plusieurs traits d’interface conservent une largeur écran. Le SVG d’impression utilise les coordonnées physiques indépendamment du zoom Canvas. Le SVG d’export écrit un repère de page et l’origine POA en métadonnée.

Les ateliers complexes évitent de bloquer directement l’interaction par traitement différé et worker si disponible. Voir `createImportWorker`, les branches de création de worker dans `app.js` et la chaîne `renderRasterImport`. Le résultat en retard est écarté par identité d’atelier, révision et worker actif. Mesurer les performances en taille croissante au lieu de prendre l’objectif historique de 200 000 segments pour un résultat démontré.

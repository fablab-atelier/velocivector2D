# Annexe — Branches et paramètres à préserver

Cette annexe complète les fiches par les détails du code qui changent la représentation ou le résultat. Les éléments ci-dessous ont été déduits des sources.

## Formes et relations de création

- **Rectangle**. `Formal.shapeConstraints` impose trois angles droits par paires successives. La quatrième perpendicularité découle de la fermeture. Dans `rectCorners` elle ajoute une horizontale sur le côté entre les sommets 0–1 ou 2–3, selon lequel est le plus haut dans le repère monde. Le rectangle par centre ne reçoit que les trois angles droits.
- **Polygone**. Chaque sommet reçoit une relation interne `cornerAngle`. Sa valeur signée vient de `atan2(cross(a,b),dot(a,b))` sur les vecteurs de côtés successifs. Les côtés 1 à n−1 sont égaux au côté 0. Ce n’est pas une liste de valeurs d’angles internes saisies dans l’interface.
- **Oblong**. Égalité des côtés droits, quatre tangences aux raccords et égalité des deux arcs. Les deux extrémités du nouveau segment de construction coïncident avec les centres théoriques. `protectedSlot` reconnaît un profil slot dont les relations de structure sont présentes. Le solveur peut modifier son repère et ses dimensions plutôt que déplacer séparément chaque pièce.
- **Aperçu logo**. `BrandPreview.onTextApplied` inspecte uniquement un texte qui vient d’être validé et qui diffère du texte précédent. Une chaîne entourée de deux étoiles de chaque côté et égale au nom de marque minuscule déclenche le dialogue. Clics de +0,15 d’échelle avec décroissance, victoire à 2, couronne de session et éclatement de 520 ms si le mouvement réduit n’est pas demandé. Échap ferme le dialogue. La réussite est en mémoire et la capture des événements protège les commandes derrière le dialogue. Voir `brand-preview.js`.

## Import, paramètres et rapports

| Réglage initial | Valeur |
| --- | --- |
| Reconnaissance droite / arc / Bézier | 0,1 / 0,15 / 0,15 mm |
| Poignées symétriques quand possibles | Activé |
| Assemblage et dédoublonnage de la reconnaissance | Activés |
| Contraintes sollicitées | Coïncidence, tangence, axes activés |
| Jonction automatique | Activée, 0,1 mm et méthode contact |
| Contrôle des chevauchements | 0,05 mm, activé par défaut hors gros import manuel |
| Suppression des chevauchements | Désactivée |
| Fusion des calques de destination | Désactivée |

`Importing.recognize` répartit les types et peut garder le tracé source si aucun candidat ne satisfait le contrôle. `fitLine` prend un ensemble de points et un écart autorisé, `fitCircle` demande au moins cinq points ou huit pour un contour fermé et une tolérance positive. `fitBezier` utilise les points et les directions de départ et d’arrivée. `reparameterize` cherche à améliorer la correspondance, `withinBezierTolerance` décide de l’acceptation, et `symmetricBezierHandles` ne garde une symétrisation que si le contrôle la valide. `propose` coordonne les étapes et le rapport. `scanOverlaps` reçoit le lot, la tolérance et le mode de retrait; il remonte des comparaisons par calque. Le lot ramené sur un calque unique n’autorise pas des jonctions inter-calques pendant la phase de calcul.

`toolDefaultCategories` inventorie les préférences globales actuelles. Sous Fichier, ateliers d’import et export rapide. Sous Modification, Transformer, Miroir, Fermer, Fermeture automatique, Congé et Ciseaux. Sous Grille et aimantation, accrochage, coïncidence automatiquement, grille, pas et unité, puis traits de construction. Sous Dessin, paramètres des outils qui en ont. Sous Calques, placement raster et opacités. L’impression conserve les contrôles du dialogue pendant la session. Elle n’est pas inscrite dans le catalogue des valeurs d’usine. Les valeurs d’un plugin relèvent de l’hôte et de son manifeste propre.

## Contrats de l’hôte

`registerAsync` lie l’identité au dossier chargé, charge les ressources locales attendues et enregistre un manifeste d’API version 1. `register` valide les entrées et installe les exporteurs dans les formats. `context` contracte l’accès au dessin, aux unités, à l’insertion, à la donnée documentaire et aux réglages de l’extension. Les données de projet des extensions sont séparées des préférences locales. Le dossier personnel peut être configuré par le lanceur. L’atelier généré vérifie l’identité et le fichier de métadonnées avant suppression. Le VCV associé fait l’objet d’un choix distinct. `openWorkshop` et `mountWorkshop` ouvrent et démontent le contenu modal; les préférences et la langue agissent au niveau de l’atelier.

- **Engrenage + poulie/courroie**. Les deux manifestes appellent le même `TransmissionWorkshop` avec une famille distincte et chacun son catalogue. `transmission-core.js` porte la génération, les gammes, les profils et le placement de systèmes. Le pré-paramétrage de courroie arrondit la longueur primitive à un nombre de pas avec préférence au plus petit à équidistance. La géométrie des composants est regroupée composant par composant lors de l’insertion. Le moteur et les relations d’insertion sont couverts par `transmissions.test.js`.
- **Avion**. `plugins/airfoils/plugin.js` associe des champs à la configuration et distribue l’aperçu en panneaux. `value`, `render` et `commit` permettent de suivre la validation et la remise à la dernière valeur cohérente. `paintAnnotations` et `drawPanel` gèrent annotations et panneaux. `geometry.js` porte familles, profils Bézier, nervures, longerons, gouvernes, plans et découpage en catégories. Une configuration générée type n’est pas une preuve d’une correspondance exacte avec un plan publié ni une validation en vol.
- **Drone**. `mount`, `field`, `group` et `render` lient paramètres et dessin. `geometry.js` porte le calcul du châssis, de ses zones et accessoires. Vérifier les combinaisons par nombre d’hélices, taille, motifs de perçage, platine et masse calculée avec `drone.test.js`. L’aperçu est distinct des tracés exportables.
- **Fabrique**. `model.js` compose la configuration à partir des cotes et calques du VCV et résout les dépendances. `plugin.js` collecte entrées et options. `runtime.js` charge les fichiers du paquet, propose des paramètres et fabrique le résultat à insérer. Distinguer une cote partagée directement d’une dépendance calculée, et un calque indépendant d’un choix de variante. Conserver les liens du VCV source séparément du code d’atelier.

## VelociFAO, modèle de données et bornes

Le brut par défaut est 100 × 100 × 10 mm, bois, une face, zéro Z à la surface, origine XY en position 0 et décalage nul. `stock` accepte bois/plastique/aluminium/acier, dimensions de 0,01 à 10 000, une ou deux faces et des décalages et coordonnées dans ±1 000 000. Avec une ancre 0 à 8, `frame` place X par colonnes et Y par rangées inversées. Le dos réfléchit autour du centre du brut suivant l’axe choisi. Z de surface vaut l’épaisseur lorsque le zéro est sur la table. Le moteur centralise ces repères après `configure`.

`tool` valide les sept familles `flat,radius,drill,custom,rounded,ball,chamfer`. Diamètre 0,01 à 200 mm, rayon de congé jusqu’à demi-diamètre, angles 1 à 179,9° pour foret et chanfrein. Passes d’ébauche et de finition positives et bornées par profondeur maxi. Le numéro est entier entre 1 et 9999. Vc est une table par matière. `mergeTools` dédoublonne par propriétés hors ID, attribue des IDs, borne la liste à cent et trie forme, diamètre, avance XY, numéro. Le mode remplacement crée la liste à partir de l’import. La méthode de calcul de broche est 1000 × Vc / (π × diamètre).

Le manifeste JSON du projet exige `type:velocifao`, version 1, ID, nom source .vcv, environnement, stock valide le cas échéant et données FAO avec opérations, outils, faces, posts et recettes. `showSave` sépare la destination du projet et le déplacement volontaire du VCV. `verifySource` et `writeSource` évitent d’écraser des changements externes pendant la session. Les modifications de dessin retiennent la structure du VCV source. Le profil de machine, la transformation de face, le post et le regroupement concernent le programme généré. `cam-engine.js` contient planification et encodage, et `operations.js` la sélection/applicabilité des opérations. Le système produit des fichiers à contrôler dans un environnement tiers avant utilisation.

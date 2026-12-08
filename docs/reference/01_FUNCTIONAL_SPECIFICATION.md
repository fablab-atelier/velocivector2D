# 01 — Spécification fonctionnelle et identifiants

Les identifiants `VV-` ciblent Velocivector et ses extensions. Les identifiants `VF-` ciblent VelociFAO. Ils sont des références de documentation, indépendantes du modèle de données Rust. **Opérationnel** signifie que le chemin existe et est accessible par l’interface actuelle. Son niveau de vérification est indiqué en [08](08_REGRESSION_TEST_SCENARIOS.md). **Partiel** indique une prise en charge volontairement limitée. **Réservé** indique une entrée sans parcours complet dans l’état courant. **Historique** désigne un comportement absent de l’interface actuelle.

| ID | Capacité | Statut | Ancre principale |
| --- | --- | --- | --- |
| VV-project | Nouveau, ouvrir, enregistrer, Enregistrer sous et récents | Opérationnel | `app.js:save/openProject/openProjectPicker`, `RecentProjects` |
| VV-history | Annuler/rétablir et annulations embarquées | Opérationnel | `history`, `ProjectHistory.pack/unpack` |
| VV-navigation | Zoom centré souris, panoramique et tout voir | Opérationnel | `screen/world/fit`, handlers Canvas |
| VV-clipboard | Copier/couper/coller sélections et relations remappables | Opérationnel | `copyGeometry/pasteGeometry` |
| VV-delete | Supprimer tracé, portion, groupe, cote, relation ou calque selon focus | Opérationnel | bloc de raccourcis et handlers |
| VV-pointRefs | Points théoriques, centres, extrémités, milieux et origines | Opérationnel | `G.theoreticalPoints`, `Formal.resolve` |
| VV-layers | Créer, activer, renommer, masquer, réordonner, supprimer, palette | Opérationnel | `drawLayers`, `editLayer`, `openLayerPalette` |
| VV-layerTransfer | Déplacer ou copier vers calque existant ou neuf | Opérationnel | `openTransferLayer` |
| VV-join | Raccord topologique pendant dessin ou édition | Opérationnel | `commit`, `Edit.joinContours` |
| VV-gesture | Appui bref, appui prolongé, geste local et clavier | Opérationnel | `pointerdown/move/up`, `pointDragDelay` |
| VV-theme | Clair/sombre et réglages persistants | Opérationnel | `applyTheme`, `localStorage` |
| VV-toolDefaults | Préférences par outil, réinitialisations | Opérationnel | `renderToolDefaults/applyToolDefaults` |
| VV-language | 15 langues locales dont persan RTL | Opérationnel | `I18n`, `refreshInterfaceLanguage` |
| VV-input | Calculs dans les champs, interception du focus | Opérationnel | `Numeric.install`, handlers clavier |
| VV-cursors | Profil flèche et indices, mode de curseur historique | Opérationnel | `CursorProfiles`, `SnapIndicators` |
| VV-guide | Aide par rubrique, raccourcis dynamiques, À propos et licence | Opérationnel | `helpSections/helpShortcuts`, `aboutDialog` |
| VV-brand | Aperçu et animation du logo | Opérationnel | `BrandPreview` |
| VV-dxf | Import et plusieurs profils DXF, dont 2000 natif/polylignes | Partiel par entité | `Formats.read/write/readSpline` |
| VV-svg | Lecture géométrique et écriture physique SVG | Partiel par élément | `Importing.readSVG`, `Formats.writeSVG` |
| VV-pluginHost | Détection, extensions, importeurs/exporteurs et ateliers | Opérationnel | `plugins/host.js` |
| VV-pulleys | Atelier poulie et courroie | Opérationnel | `plugins/pulleys/plugin.js` |
| VV-airfoils | Atelier profils d’aile et éléments d’avion | Opérationnel, géométrie paramétrée | `plugins/airfoils/` |
| VV-drone | Atelier châssis | Opérationnel, géométrie paramétrée | `plugins/drone/` |
| VV-install | Lanceurs et installateur Windows | Opérationnel pour compilation, validation système partielle | `packaging/`, `Lancer.ps1` |
| VF-project | Projet lié, import source, relecture et sauvegarde | Pré-alpha | `velocifao/workspace.js`, `project.js`, `files.js` |
| VF-layers | Calques, opacité, construction masquée, édition limitée | Pré-alpha | `workspace.js`, branches `faoMode` |
| VF-stock | Définition du brut, zéro, décalages et retournement | Pré-alpha | `project.js:stock/configure`, `workspace.js` |
| VF-library | Outils et échange de bibliothèque | Pré-alpha | `workspace.js:showLibrary` |
| VF-cut | Détourage, poche, perçage | Pré-alpha | `operations.js`, `cam-engine.js` |
| VF-post | Génération et regroupement des fichiers par opération, outil et face | Pré-alpha | `cam-engine.js:programs`, `workspace.js` |
| VF-planned | Environnements Laser et Autre dans le parcours de création | Réservé par l’interface, fonctions laser présentes dans le moteur | `workspace.js`, `cam-engine.js` |
| VV-legacy | Main levée, mesure dédiée, contraintes discrètes anciennes et FAO dans Extensions | Historique | Absence des entrées dans le catalogue actif et la barre. |

## Outils et commandes répertoriés individuellement

Les cartes de l’interface actuelle figurent dans ce tableau ou, pour les calques, dans le tableau précédent. Voir les séquences et nuances en [03](03_TOOLS_BEHAVIOR.md). L’état est opérationnel au sens de l’inventaire, avec les limites de codecs et versions ci-dessus.

| ID | Commande ou sous-fonction | Groupe | Source |
| --- | --- | --- | --- |
| VV-select | Sélection et déplacement | draw | [carte `select`](../../help-fr.js#L16) |
| VV-poly | Polyligne classique | draw | [carte `poly`](../../help-fr.js#L18) |
| VV-tangentPoly | Polyligne tangente | draw | [carte `tangentPoly`](../../help-fr.js#L22) |
| VV-rect | Rectangle par deux coins | draw | [carte `rect`](../../help-fr.js#L24) |
| VV-rectCenter | Rectangle par le centre | draw | [carte `rectCenter`](../../help-fr.js#L26) |
| VV-circle | Cercle | draw | [carte `circle`](../../help-fr.js#L28) |
| VV-arc | Arc par le centre | draw | [carte `arc`](../../help-fr.js#L30) |
| VV-arcThree | Arc par trois points | draw | [carte `arcThree`](../../help-fr.js#L32) |
| VV-polygon | Polygone régulier | draw | [carte `polygon`](../../help-fr.js#L34) |
| VV-ellipse | Ellipse | draw | [carte `ellipse`](../../help-fr.js#L36) |
| VV-slot | Oblong | draw | [carte `slot`](../../help-fr.js#L38) |
| VV-bezier | Plume Bézier | draw | [carte `bezier`](../../help-fr.js#L40) |
| VV-point | Point de construction | draw | [carte `point`](../../help-fr.js#L42) |
| VV-origin | Origine de travail | draw | [carte `origin`](../../help-fr.js#L44) |
| VV-offset | Décalage de tracé | draw | [carte `offset`](../../help-fr.js#L46) |
| VV-text | Texte | draw | [carte `text`](../../help-fr.js#L48) |
| VV-dimension | Cotation intelligente | draw | [carte `dimension`](../../help-fr.js#L50) |
| VV-dimensionTable | Cotes du dessin | draw | [carte `dimensionTable`](../../help-fr.js#L5) |
| VV-transmissions | Atelier de transmissions | draw | [carte `transmissions`](../../help-fr.js#L13) |
| VV-workshopBuilder | Fabrique d’ateliers | draw | [carte `workshopBuilder`](../../help-fr.js#L7) |
| VV-constraintWorkflow | Appliquer et retirer une contrainte | constraints | [carte `constraintWorkflow`](../../help-fr.js#L53) |
| VV-horizontal | Horizontale | constraints | [carte `horizontal`](../../help-fr.js#L55) |
| VV-vertical | Verticale | constraints | [carte `vertical`](../../help-fr.js#L57) |
| VV-coincident | Coïncidente | constraints | [carte `coincident`](../../help-fr.js#L59) |
| VV-midpoint | Point milieu | constraints | [carte `midpoint`](../../help-fr.js#L61) |
| VV-parallel | Parallèle | constraints | [carte `parallel`](../../help-fr.js#L63) |
| VV-collinear | Colinéaire | constraints | [carte `collinear`](../../help-fr.js#L65) |
| VV-radial | Radiale | constraints | [carte `radial`](../../help-fr.js#L9) |
| VV-perpendicular | Angle droit | constraints | [carte `perpendicular`](../../help-fr.js#L67) |
| VV-equal | Égale | constraints | [carte `equal`](../../help-fr.js#L69) |
| VV-tangent | Tangente | constraints | [carte `tangent`](../../help-fr.js#L71) |
| VV-symmetry | Symétrie | constraints | [carte `symmetry`](../../help-fr.js#L73) |
| VV-locked | Verrouillée | constraints | [carte `locked`](../../help-fr.js#L75) |
| VV-transform | Transformer | modify | [carte `transform`](../../help-fr.js#L78) |
| VV-move | Déplacer | modify | [carte `move`](../../help-fr.js#L80) |
| VV-scale | Mettre à l’échelle | modify | [carte `scale`](../../help-fr.js#L82) |
| VV-rotate | Tourner | modify | [carte `rotate`](../../help-fr.js#L84) |
| VV-mirror | Miroir | modify | [carte `mirror`](../../help-fr.js#L86) |
| VV-reverse | Inverser | modify | [carte `reverse`](../../help-fr.js#L88) |
| VV-explode | Éclater | modify | [carte `explode`](../../help-fr.js#L90) |
| VV-close | Fermer | modify | [carte `close`](../../help-fr.js#L92) |
| VV-autoClose | Fermeture automatique | modify | [carte `autoClose`](../../help-fr.js#L94) |
| VV-fillet | Congé | modify | [carte `fillet`](../../help-fr.js#L96) |
| VV-scissors | Ciseaux | modify | [carte `scissors`](../../help-fr.js#L98) |
| VV-shortcutPanel | Panneau des raccourcis | workspace | [carte `shortcutPanel`](../../help-fr.js#L20) |
| VV-groups | Grouper | workspace | [carte `groups`](../../help-fr.js#L11) |
| VV-construction | Traits de construction | workspace | [carte `construction`](../../help-fr.js#L103) |
| VV-precision | Grille et aimantation | workspace | [carte `precision`](../../help-fr.js#L105) |
| VV-rasterLayer | Calque matriciel | workspace | [carte `rasterLayer`](../../help-fr.js#L107) |
| VV-calibrateRaster | Calibrer | workspace | [carte `calibrateRaster`](../../help-fr.js#L109) |
| VV-rotateRaster | Tourner l’image | workspace | [carte `rotateRaster`](../../help-fr.js#L111) |
| VV-alignRasterOrigin | Caler sur le POA | workspace | [carte `alignRasterOrigin`](../../help-fr.js#L113) |
| VV-vectorPreview | Aperçu DXF et SVG | vector | [carte `vectorPreview`](../../help-fr.js#L116) |
| VV-recognition | Reconnaissance des tracés | vector | [carte `recognition`](../../help-fr.js#L118) |
| VV-autoConstraints | Contraintes automatiques à l’import | vector | [carte `autoConstraints`](../../help-fr.js#L120) |
| VV-junction | Jonction automatique des tracés | vector | [carte `junction`](../../help-fr.js#L122) |
| VV-overlaps | Chevauchements | vector | [carte `overlaps`](../../help-fr.js#L124) |
| VV-vectorApply | Calcul et import | vector | [carte `vectorApply`](../../help-fr.js#L126) |
| VV-imagePreview | Aperçu et import d’image | image | [carte `imagePreview`](../../help-fr.js#L129) |
| VV-brightness | Luminosité et contraste | image | [carte `brightness`](../../help-fr.js#L131) |
| VV-colors | Protection des couleurs | image | [carte `colors`](../../help-fr.js#L133) |
| VV-scan | Nettoyer un plan scanné | image | [carte `scan`](../../help-fr.js#L135) |
| VV-crop | Recadrer | image | [carte `crop`](../../help-fr.js#L137) |
| VV-perspective | Redresser la perspective | image | [carte `perspective`](../../help-fr.js#L139) |
| VV-straighten | Aligner une ligne | image | [carte `straighten`](../../help-fr.js#L141) |
| VV-native | Projet Velocivector | files | [carte `native`](../../help-fr.js#L144) |
| VV-print | Impression | files | [carte `print`](../../help-fr.js#L3) |
| VV-exportVector | Export vectoriel | files | [carte `exportVector`](../../help-fr.js#L146) |
| VV-exportRaster | Export PNG | files | [carte `exportRaster`](../../help-fr.js#L148) |
| VV-preferences | Préférences | files | [carte `preferences`](../../help-fr.js#L150) |

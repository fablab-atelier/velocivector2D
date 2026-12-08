# 07 — Architecture et cartographie

**Code**. Les scripts classiques sont chargés dans l’ordre HTML. Les modules purs utilisent une fermeture et certains exposent aussi CommonJS pour Node. Les modules navigateur conservent leurs dépendances dans la portée du document. La séparation Rust peut suivre les responsabilités et conserver les résultats observables, particulièrement les transactions, identités et unités.

| Module | Responsabilité et dépendances |
| --- | --- |
| `index.html`, `style.css` | Structure et styles. Les handlers et constructions dynamiques sont dans `app.js` ou l’hôte. |
| `geometry.js` | Représentation, vecteurs, courbes, trames d’échantillonnage, transformations, style de construction. |
| `editing.js` | Découpe, intersections, raccords, suppressions partielles et autres mutations topologiques. Utilise la géométrie. |
| `constraints.js` | Références, résidus, résolution locale/couplée, conservation des formes, remappages. Utilise la géométrie et les opérations d’édition. |
| `formats.js`, `importing.js` | Codecs, validation, conversion, reconnaissance, post-traitement, worker. Font appel aux modules géométriques et formels. |
| `numeric.js`, `dimension-table.js` | Évaluation bornée des champs, références, affectation des noms, validation et propagation, CSV. |
| `text-geometry.js`, `raster-editing.js` | Mise en page/glyphes et traitements d’image. Le navigateur fournit polices, décodeurs et Canvas. |
| `project-history.js`, `recent-projects.js` | Deltas d’annulation stockés dans le fichier, MFU des fichiers récents et poignées du navigateur. |
| `cursors.js`, `i18n.js`, `locale-en.js`, `locales/`, `help-*.js` | Profils de curseur/aimants, localisation dynamique et descriptions. |
| `brand-preview.js` | Aperçu et animation du logo. Gestion isolée de l’état du dialogue et des interactions. |
| `plugins/host.js` | Registre API versionné, chargement, permissions de dossier, contexte documentaire, dialogue et insertion. Contrats [humain](../../plugins/README.md) et [agent](../../plugins/API-AGENT.md). |
| `plugins/<id>/` | Ateliers stock, moteur, modèles, traduction selon l’extension. Le code se charge dans la même page et doit provenir d’une source de confiance. |
| `velocifao/` | Entrée séparée, mode de la même coque, contrôleur de projet, moteur FAO et son atelier interne. |
| `Lancer.ps1`, `packaging/` | Lancement, profil Edge, découverte des extensions, staging, compilateur C#, construction Inno Setup et signature optionnelle. |

## Flux

```mermaid
flowchart LR
  A[Entrées et menus] --> B[État de geste et brouillons]
  B --> C[Aperçu avec budget]
  B --> D[Mutation candidate]
  D --> E[Solveur et contrôle de contour]
  E --> F[Raccord et remappage]
  F --> G[Réconciliation des cotes]
  G --> H[Document et historique]
  H --> I[Rendu Canvas]
  H --> J[Écriture VCV ou export]
  K[Import et extensions] --> D
  H --> P[Aperçu papier SVG]
```

Le flux exact dépend des options de `commit`. Il calcule la différence d’identité, invalide les références perdues, réduit aux relations connexes, tente une solution, protège éventuellement les contours et les groupes, raccorde, remappe, ajoute les relations automatiques puis réconcilie le tableau. La validation précède la mutation visible. `update` réactualise propriétés/menus/rendu. Les manipulations avec aperçu gardent la géométrie initiale et une proposition distincte. Un échec ne doit pas faire avancer l’historique.

`doc` est l’état sauvegardable. `selection`, `segmentSelection`, `formalSelection`, `edgeFocus`, `knotFocus`, `tool`, `drag`, `modification`, `constraintMode`, `camera` et les brouillons définissent l’interaction. `undo`/`redo`, `dirty` et la poignée de sauvegarde délimitent la durée de vie du document. Le stockage utilisateur est distinct. En import, une révision et l’état du worker rendent obsolètes les réponses d’un calcul précédent.

## Annexes de navigation

Les annexes recensent les ancres textuelles du commit de référence. Une entrée est une localisation, pas une preuve de couverture fonctionnelle. Les fonctions anonymes et les objets dynamiques sont à suivre depuis les affectations et handlers recensés.

- [Symboles et handlers](annexe-symboles.md)
- [Contrôles du DOM](annexe-dom.md)
- [Raccourcis exécutés depuis les déclarations](04_INPUT_AND_SHORTCUTS.md#catalogue-des-valeurs-par-défaut)

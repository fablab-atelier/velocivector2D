# Passation Codex — Velocivector et VelociFAO

État vérifié le 30 novembre 2026. Ce document sert à reprendre le travail avec un autre compte Codex.

## Reprendre au bon endroit

1. Ouvrir le dossier `E:\GitHub\velocivector2D` dans Codex sur le même ordinateur. Si le dépôt est ailleurs, ouvrir son équivalent local et joindre ce document.
2. Lire [AGENTS.md](AGENTS.md), puis lancer `git status --short --branch` et examiner `git diff` avant toute modification.
3. Sur ce poste, `main` et la référence locale `origin/main` pointaient vers `bbcf171` (« Add VelociFAO »). Le dernier changement, l’impression, est **présent dans 19 fichiers locaux et n’a pas été commité**. Sur un clone neuf, il faut transférer ces fichiers ou appliquer le patch produit sur le poste d’origine avec `git diff --binary HEAD --output=velocivector-impression.patch`, puis, dans le clone au même commit, `git apply --check velocivector-impression.patch` et `git apply velocivector-impression.patch`. Transférer le patch à part du dépôt.
4. Depuis le dossier du projet, lancer `node --test`. Résultat vérifié le 30 novembre 2026, **184 tests réussis, aucun échec**.
5. Pour essayer les sources sous Windows, lancer [Lancer.cmd](Lancer.cmd) pour Velocivector ou [velocifao/Lancer.cmd](velocifao/Lancer.cmd) pour VelociFAO. L’application tourne dans un navigateur local. Node.js sert aux tests. Les fichiers de dessin d’essai et les préférences du navigateur sont propres au poste.

Ne pas rejouer les demandes anciennes de la conversation comme des tâches ouvertes. Reprendre avec la prochaine demande de Mathias et conserver les modifications locales déjà présentes.

## Versions et distribution

| Élément | État |
| --- | --- |
| Velocivector | **0.1.1 alpha**. Application de CAO 2D locale et hors ligne. |
| VelociFAO | **0.0.1 pré-alpha**, en développement. Application distincte dans `velocifao/` qui partage le noyau de dessin. L’ancien plugin FAO a été retiré du menu Extensions et de `plugins/`. |
| Installateur Windows | Le paquet **0.1.1 alpha** existant propose VelociFAO comme option **décochée par défaut**, avec son propre raccourci dans le menu Démarrer. Il est non signé. L’ouverture depuis les fichiers du paquet a été vérifiée. L’installation interactive et la mise à jour d’une installation existante restent à vérifier. |
| Impression | Présente dans les **sources locales**. L’installateur distribué précède ce changement. |

Consigne de Mathias pour la suite, modifier les sources par défaut et reconstruire les fichiers sous `releases/` uniquement sur demande explicite. La demande de rendre VelociFAO facultatif avait autorisé la dernière reconstruction. Le guide du paquet, les sommes SHA-256 et la procédure de signature sont sous [releases/](releases/README.md). Les scripts de génération et le lanceur compilé partent de `packaging/`.

## Dernière modification — Impression

- **Fichier → Imprimer…** et raccourci **Ctrl+P** par défaut, personnalisable dans les préférences et affiché dans l’aide. Fonction réservée à **Velocivector**.
- L’aperçu permet de glisser le dessin sur la page et de le recentrer. Format papier, orientation, taille réelle, ajustement à la page, échelle personnalisée, marges, sélection ou calques visibles, couleur ou noir et blanc, inclusion des textes, des cotes, des images et des traits de construction.
- En **1:1**, le passage d’unités du dessin aux millimètres physiques est indépendant du papier et des marges. Tout débordement est signalé et coupé à la limite de la page. Les capacités physiques de l’imprimante restent applicables. Dans la boîte native du navigateur, choisir le même papier et la même orientation, garder **100 %**, régler les marges à zéro et désactiver en-têtes et pieds de page si nécessaire. L’imprimante, le nombre de copies, le recto verso et la sortie PDF relèvent de cette boîte native.
- Dans `app.js`, chercher `openPrint`, `preparePrint`, `layoutPrint` et `clearPrintOutput`. Le dessin est assemblé en SVG pour l’aperçu et l’impression. Le formulaire est dans `index.html`, les styles d’impression dans `style.css`. La fiche figure dans **Aide → Fichiers et export**.
- Contrôles effectués sous Edge, ouverture au raccourci, déplacement dans l’aperçu, indépendance du papier et des marges en 1:1, centrage, changement de langue sans rechargement et interface persane RTL. Carré de 130 × 130 mm contrôlé dans un PDF A4. Un essai sur imprimante physique reste à faire.

## Repères techniques

| Sujet | Où regarder |
| --- | --- |
| Interface, outils, calques et interactions | `app.js`, `index.html`, `style.css`, `cursors.js` |
| Primitives, opérations et résolution des relations | `geometry.js`, `editing.js`, `constraints.js` |
| VCV, DXF, SVG et atelier d’import | `formats.js`, `importing.js`, orchestration dans `app.js` |
| Cotes, calculs et textes | `dimension-table.js`, `numeric.js`, `text-geometry.js` |
| Historique et fichiers récents | `project-history.js`, `recent-projects.js` |
| Images matricielles et retouches | `raster-editing.js`, ateliers et calques dans `app.js` |
| Traductions, aide et tests d’interface | `i18n.js`, `locale-en.js`, `locales/`, `help-fr.js`, `help-en.js`, `i18n.test.js` |
| Extensions et contrats de l’hôte | `plugins/host.js`, [guide humain](plugins/README.md), [guide agent](plugins/API-AGENT.md) |
| VelociFAO | `velocifao/workspace.js`, `project.js`, `files.js`, `operations.js`, `cam-engine.js` dans le même dossier |

## Décisions à conserver

- **Interface**. Les boutons d’outil utilisent un pictogramme et un texte au survol. Échap sort d’abord de la saisie d’un paramètre, puis de l’outil vers Sélection. Dans les outils de modification, appliquer conserve l’outil et la sélection quand c’est possible. L’aide affiche les raccourcis issus des réglages de l’utilisateur.
- **Sélection et contraintes**. Sélection protège les cotes et contraintes. Transformer et les autres modifications prévues à cet effet peuvent retirer les relations contradictoires avec alerte visuelle et annulation groupée. Le glissé ordinaire entraîne la sélection entière si le solveur le permet. Ctrl permet une édition locale. Les flèches déplacent de 1 mm, Ctrl de 0,1 mm et Maj de 10 mm. Un cadre de gauche à droite retient les tracés inscrits. De droite à gauche, il retient les portions touchées, avec traitement de contours entiers dans Fermeture automatique.
- **Dessin et échange**. Le POA reste l’origine des exports. Les POT sont des origines de travail par calque. Les points de construction restent dans le VCV. Les traits de construction sont exclus de l’export par défaut. Le DXF 2000 conserve les Bézier éditées en splines natives et propose un profil en polylignes pour les lecteurs qui ignorent les splines. R12 et R14 sont proposés. Au-delà de 1,5 Mo, l’export demande confirmation. Le décalage du SVG dans Vectric Aspire a été laissé de côté sur décision de Mathias, après un import correct dans Inkscape.
- **Import vectoriel**. L’atelier ajoute les calques au dessin actif, avec option de calque unique. Il peut reconnaître les tracés, appliquer des contraintes, joindre les contours et détecter ou retirer les chevauchements. Pour les fichiers de plus de 1,5 Mo, le calcul est déclenché manuellement et le traitement de l’atelier peut utiliser un worker. Suivre [AGENTS.md](AGENTS.md) pour l’ordre des couleurs des nouveaux calques. Premier calque noir, puis cinq rangées du rouge au violet, puis les gris du plus sombre au plus clair en sautant le noir déjà utilisé. Le cycle reprend au noir.
- **Langues**. Le français sert de référence. Pour tout changement visible, mettre à jour les 15 langues, y compris textes accessibles, infobulles et aide. Garder les paramètres de traduction et le chargement local à la demande. Vérifier le changement de langue en direct, la persistance et le rendu RTL.
- **Extensions**. Chaque plugin porte ses propres traductions, préférences et section À propos. La fenêtre est déplaçable et redimensionnable. Le rapport garde sa place et l’aperçu s’adapte à l’espace restant. Les documentations de l’API sont la référence pour les futurs ateliers.
- **VelociFAO**. Le fichier `.vcvfao` pointe vers le dessin source. À l’ouverture, l’application relit le VCV. Elle protège les changements externes en cours de session et répercute dans le VCV les modifications de dessin autorisées à l’enregistrement. L’environnement utilisable en pré-alpha est le **fraisage** avec brut, faces, bibliothèque d’outils, détourage, poche et perçage. Laser et Autre sont réservés dans le parcours de création de projet. Voir le [guide VelociFAO](velocifao/README.md).

## Message à donner au prochain Codex

> Lis ce document de passation et AGENTS.md. Vérifie le commit, les modifications locales et les tests avant d’éditer. Le dernier travail est l’impression de Velocivector, déjà implémentée dans les sources locales. VelociFAO est une application séparée, facultative dans l’installateur existant. Attends ma prochaine demande avant de modifier le dépôt ou de reconstruire la release.

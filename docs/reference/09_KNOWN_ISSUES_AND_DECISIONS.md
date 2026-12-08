# 09 — Limites, décisions et bilan de couverture

## Constat et arbitrage pour le portage

| ID | Nature | Constat et conséquence |
| --- | --- | --- |
| LIM-01 | Écart entre sources et paquet | Impression dans le commit référencé. Le binaire versionné a été produit avant ce changement. Comparer le portage aux sources, ou nommer explicitement le binaire comparé. |
| LIM-02 | Écart dans les anciens guides | `PASSATION-CODEX.md` décrit l’impression locale avant son commit. Le README contient des passages anciens, par exemple la cotation pilotante et les plugins tiers y sont encore présentés comme à développer. Le tour du dépôt et le catalogue actuel font foi. |
| LIM-03 | Compatibilité SVG rapportée | Décalage de l’origine à l’import dans Vectric Aspire sur un essai utilisateur historique. Inkscape avait donné le résultat attendu. Le défaut avait été laissé de côté à la demande de Mathias. Reproduction actuelle à faire. |
| LIM-04 | Compatibilité DXF | Le profil natif préserve les cubiques dans les tests. Des applications tierces peuvent ignorer les splines. Le profil en polylignes est la solution de compatibilité prévue. Une application externe donnée doit être effectivement testée avant de la déclarer compatible. |
| LIM-05 | Impression | La mise en page de taille réelle respecte les mesures internes au papier. Le navigateur, le pilote et les marges matérielles restent externes. Le document précédent rapportait une validation dans un PDF A4 et pas sur papier. La capture actuelle montre aussi des libellés de listes tronqués en mode sombre à taille standard, par exemple Taille réelle. Reproduire les options et leurs effets, pas la troncature. |
| LIM-06 | Calcul interactif | Le budget temps peut provoquer un maintien de l’ancien aperçu valide. L’objectif historique de 200 000 segments n’a pas été mesuré ici. Les délais de clic sont des règles d’interaction, les délais de solveur sont des caractéristiques de l’implémentation. |
| LIM-07 | Formats | DXF partiel, SVG interprété comme géométrie, polices locales et décodage raster selon navigateur. Exiger une exception ou une limitation explicite en non-conformité plutôt qu’une conversion silencieusement différente. |
| LIM-08 | VelociFAO | Pré-alpha. Le moteur comporte davantage de branches que le parcours utilisateur. Laser et Autre sont réservés dans la création. La validation ne couvre ni exécution machine, ni bridage, ni collision 3D. |
| LIM-09 | Installation | Paquet non signé. Les validations applicatives ne valent pas validation interactive d’installation, de mise à jour ou de compatibilité sur toute version de Windows. |
| LIM-10 | Plugins et extensions | Le moteur charge des scripts locaux dans la même page et l’API prévoit des contrats explicites. Le portage peut changer le mécanisme de chargement en préservant le périmètre des capacités et la frontière de confiance. |
| LIM-11 | Conventions de dessin | Sélection protège les relations. Transformer peut les retirer, les signale et inscrit leur suppression dans la même annulation. POA fait foi pour l’export. Le projet garde l’intention du dessin, les formats vectoriels prennent les géométries résultantes. |
| LIM-12 | Détails d’animation et navigation | Le rendu du navigateur, les libellés tronqués, les permissions ou raccourcis natifs et les structures DOM particulières sont des dépendances ou résultats observés. Conserver ce qui est une interaction volontaire, documenter séparément ce qui relève de la plateforme. |

## Seconde passe

- Recoupement des 71 cartes de `helpSections` avec les 71 titres français. Elles figurent toutes dans l’inventaire par identifiant. Les cartes seules ont été complétées avec les ateliers ou commandes hors aide, notamment historique, import, palette, origines, clipboard, préférences, extension hôte et VelociFAO.
- Extraction de `shortcutCatalog` et `gestureDefaults` à partir du code réellement évalué. Comparaison avec les branches d’entrée, seuils et priorités de focus dans [04](04_INPUT_AND_SHORTCUTS.md).
- Balayage des déclarations et des handlers directs, y compris les modules de périphérie et plugins. Les annexes orientent vers les callbacks, les dialogues et les contrôles qui ne figurent pas dans les cartes d’aide. Relire les chemins natifs de fichier et les états de construction indépendamment de l’aide.
- Confrontation des types acceptés par les codecs et des paliers de tolérance. Exemple de correction de périmètre durant la revue, le lecteur DXF ne dispose pas de branche POINT alors que le projet a une entité point.
- Suite Node exécutée au commit de référence. Voir [08](08_REGRESSION_TEST_SCENARIOS.md) pour le résultat et l’inventaire d’assertions. Les captures listées en [10](10_VISUAL_REFERENCE.md) ont une valeur de contrôle visuel limitée à l’état affiché.

## Niveau de couverture

| Domaine | Documenté | Vérification encore nécessaire |
| --- | --- | --- |
| Inventaire CAO, raccourcis et contrôles | Cartes, catalogues statiques et zones conditionnelles principales | Chaque permutation de focus, modificateur, densité et langue. |
| Outils et solveur | Séquences nominales, états transversaux, invariants et branches sensibles | Recette manuelle en [08](08_REGRESSION_TEST_SCENARIOS.md). Cas ambigus complexes, notamment glissé avec changement de modificateur et multi-contacts tangents. |
| Données et échanges | Structures, variantes, pipeline, limite de taille, sauvegarde et historique | Applications tierces, seuils réels sur gros fichiers, autorisations, round trip des anciens cas utilisateurs. |
| Extensions | Contrat, ateliers stock, carte source et principales interactions | Audit champ par champ des formulaires dynamiques, options conditionnelles et sorties. |
| VelociFAO | Séparation, projet, source/brut, opérations et propriétés par variante | Recette navigateur complète, validation des post-processeurs sur contrôleur et installation Windows. |
| Visuel | Captures annotées disponibles | Matrice complète des états, thèmes, ateliers et tailles. |

Le catalogue couvre les points d’entrée de la version de référence. Les tests existants et la documentation n’établissent pas une parité complète du portage. La recette distingue les comportements vérifiés de ceux qui restent à éprouver, en particulier pour les plugins, les dialogues natifs et les périphériques.

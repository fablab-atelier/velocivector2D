# 00 — Référence de portage Velocivector

Référence du 4 décembre 2026, commit `4427c4dd39d0f7e74a102883055fa882c31a6ebb` (**Bugs Fixes**), Velocivector **0.1.1 alpha** dans `index.html`. VelociFAO **0.0.1 pré-alpha**. La branche locale était propre au début de la mission. La version imprimable appartient à ce commit source. Le paquet Windows 0.1.1 versionné est antérieur à l’impression.

CAO 2D locale en JavaScript classique, HTML, CSS, Canvas 2D et SVG. Utilise Web Workers pour certaines opérations longues, IndexedDB et stockage local pour les réglages et accès aux fichiers. Lanceur Windows PowerShell ou C# selon la distribution, installateur Inno Setup. Node sert aux tests. Aucun fichier applicatif modifié pour cette référence.

## Lire dans cet ordre

1. [Inventaire et identifiants](01_FUNCTIONAL_SPECIFICATION.md)
2. [Interface](02_UI_UX_SPECIFICATION.md)
3. [Outils et gestes](03_TOOLS_BEHAVIOR.md)
4. [Clavier, souris et priorités](04_INPUT_AND_SHORTCUTS.md)
5. [Géométrie, solveur et rendu](05_GEOMETRY_AND_RENDERING.md)
6. [Formats et persistance](06_FILE_FORMATS_AND_DATA.md)
7. [Architecture et points d’entrée](07_ARCHITECTURE.md)
8. [Scénarios et tests](08_REGRESSION_TEST_SCENARIOS.md)
9. [Limites, arbitrages et couverture](09_KNOWN_ISSUES_AND_DECISIONS.md)
10. [Captures](10_VISUAL_REFERENCE.md)

**Code** désigne une lecture de la branche actuelle. **Test** désigne les résultats de la suite automatisée. **Visuel** désigne un état capturé sous Edge pendant la mission. **À vérifier** désigne les interactions, intégrations ou environnements non essayés. Une assertion automatisée du noyau ne valide pas à elle seule un geste complet dans le navigateur. Les guides historiques et le catalogue d’aide sont des repères éditoriaux. En cas d’écart, suivre le code et noter le comportement constaté.

## Glossaire

| Terme | Sens |
| --- | --- |
| POA | Point d’origine absolue, (0,0) du document et référence d’export. |
| POT | Origine de travail nommée, rattachée à un calque, de position absolue. |
| Point théorique | Référence dérivée d’une géométrie, par exemple un centre, sans entité point autonome. |
| Joint / groupé | Un joint est un contour à éléments successifs. Un groupe associe des entités sélectionnables ensemble. Une coïncidence est une relation entre références. |
| Cote pilotante / pilotée | Valeur qui impose une relation / mesure déduite de l’état géométrique. |
| Construction | Style sémantique d’un tracé ou d’une portion, avec visibilité et export particuliers. |
| Atelier | Environnement contextuel dans un dialogue. Un plugin peut ajouter un atelier ou d’autres points d’extension. |
| Proposition d’import | Géométrie candidate et rapport avant insertion dans le dessin. |
| Brut / face | Volume de départ et côté d’usinage dans VelociFAO. |

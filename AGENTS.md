# Velocivector 2D CAD

## Traduction des nouveautés

- Pour chaque nouvel outil ou changement visible, mettez à jour dans le même lot les libellés, options, infobulles, messages et textes d’accessibilité. Prévoyez aussi sa fiche d’aide dans les rubriques existantes quand elle s’applique.
- Le français est la langue de référence. Mettez à jour `locale-en.js`, `help-fr.js`, `help-en.js` et tous les catalogues concernés sous `locales/`. Vérifiez que les nouveaux libellés figurent dans chaque langue.
- Employez le vocabulaire de CAO courant de chaque langue. Gardez les identifiants de fiche et les paramètres entre accolades, et lisez les raccourcis depuis la configuration active.
- Chargez les fichiers de langue localement à la demande. L’ouverture du dessin et l’usage de l’interface restent possibles hors ligne.
- Vérifiez le changement de langue sans rechargement, la langue mémorisée et les mises en page de droite à gauche quand elles sont concernées. Lancez `node --test`.

## Couleurs des calques à l’import

- La palette affiche cinq rangées de couleurs du rouge au violet, progressivement plus foncées, puis six niveaux du noir au gris clair. Pour un import qui attribue automatiquement des couleurs, commencez chaque lot de nouveaux calques par le noir. Parcourez ensuite la palette de gauche à droite et de haut en bas, en sautant le noir déjà attribué. Reprenez le cycle au noir après le gris clair.
- Attribuez les couleurs dans l’ordre des calques source. Conservez la couleur des calques existants ou du calque cible unique. Utilisez les mêmes couleurs dans l’aperçu optimisé et dans le document, avec un contraste adapté au thème à l’affichage.

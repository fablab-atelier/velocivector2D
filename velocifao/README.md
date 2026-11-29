# VelociFAO 0.0.1 pré-alpha

Version en cours de développement. Sous Windows, cochez **Installer VelociFAO** dans l’installateur de Velocivector pour obtenir son propre raccourci dans le menu Démarrer.

Lancez [Lancer.cmd](Lancer.cmd) sous Windows ou ouvrez [index.html](index.html) dans Edge. VelociFAO utilise le même moteur de dessin, les mêmes calques et son propre moteur de parcours `cam-engine.js`. Son entrée et ses fichiers de projet sont séparés. Le lanceur de développement ouvre le même profil Edge que Velocivector, ce qui rend les fichiers récents communs.

## Préparer un travail

1. Ouvrez **Fichier → Nouveau**, choisissez **Fraisage** et sélectionnez votre VCV. **Ouvrir** accepte également DXF et SVG. Au premier enregistrement d’un projet issu d’un DXF ou SVG, un VCV de travail est créé. **Laser** et **Autre** sont réservés aux prochains environnements.
2. Définissez le brut dans le panneau de gauche. Pour X et Y, indiquez les dimensions et la position ou choisissez un calque vectoriel dont l’enveloppe les déterminera. Le zéro XY est l’une des neuf positions sur le brut, avec les décalages souhaités. Le zéro Z se règle à la surface du brut ou sur la table. La face B peut reprendre le dessin tel quel ou appliquer une réflexion X ou Y autour du centre du brut. Contrôlez le retournement réel et le zéro pièce avant l’usinage. Un brut se partage au format `.vcvstock`.
3. Sélectionnez les tracés, puis choisissez **Détourage**, **Poche** ou **Perçage** à gauche. Les réglages s’ouvrent dans l’atelier FAO. La face active se choisit à droite dans les projets à deux faces. Les boutons de téléchargement apparaissent à droite après validation du calcul. Le regroupement rassemble les opérations consécutives de même face et outil, avec un fichier par opération quand il est désactivé.
4. Les calques conservent les outils de Velocivector, y compris le transfert par clic droit. Le curseur d’opacité agit sur le calque actif. Les traits de construction et les cotes sont masqués au démarrage. Remontez l’opacité des cotes et double-cliquez sur une cote visible pour l’éditer. La sélection ne déplace pas la géométrie. Pour la préparer, utilisez **Inverser**, **Fermeture automatique** ou **Ciseaux**. Ces modifications se répercutent dans le VCV lors de l’enregistrement.

## Enregistrement et liaison

**Enregistrer sous** crée un sous-dossier au nom du projet. Le `.vcvfao` conserve la référence au VCV, le brut, les opérations et les outils. Pour déplacer le VCV existant, cochez l’option dédiée et choisissez son dossier actuel. VelociFAO vérifie la source et écrit les deux fichiers avant de retirer l’ancien VCV. Le fichier récent de Velocivector pointe alors vers la nouvelle copie.

À la réouverture, VelociFAO relit le VCV depuis le disque. Si le navigateur conserve les autorisations, le dernier projet est repris au lancement. Après copie du projet vers un autre poste ou perte d’autorisation, le sélecteur de source permet de rétablir le lien. Si le fichier sélectionné a changé pendant une reconnexion manuelle, les opérations doivent être reliées à nouveau à leurs tracés. En cours de session, une modification externe du VCV bloque l’écriture pour protéger son contenu.

## Outils et parcours

**Outils → Bibliothèque d’outils** gère les formes, diamètres, rayons, angles, limites de passe, avances et numéros. L’ordre est **forme**, **diamètre**, puis **avance XY**. En mode vitesse de coupe, indiquez une vitesse par matière. La vitesse de broche est calculée avec `1000 × Vc / (π × diamètre)`. Les forets usinent en Z, avec positionnement XY au dégagement.

Les bibliothèques `.vcvtools` s’importent par fusion. Le remplacement volontaire est bloqué si des opérations dépendent des outils concernés. Un profil d’outil personnalisé peut provenir d’un VCV à un seul calque vectoriel. Le profil est conservé avec la fiche. Cette première version calcule les parcours à partir du type et du diamètre. Le profil importé reste une définition d’outil et ne sert pas encore à simuler l’enveloppe de coupe.

## Parcours et post-processeurs

- **Fraisage**. Le détourage suit le tracé ou compense à l’intérieur ou à l’extérieur, avec attaches sur contour fermé, surépaisseur et finition. La poche utilise un balayage tenant compte du diamètre de la fraise et des îlots sur le même calque. Le perçage prend les points et centres de cercle du calque et effectue des retraits de débourrage. Les outils sont classés par forme. Les limites et vitesses de départ sont indicatives et doivent être adaptées au matériau, au bridage et à l’outil réel. Les programmes GRBL et PlanetCNC TNG utilisent des mouvements linéaires, sans cycle de perçage propriétaire ni changement automatique d’outil.
- **Laser vectoriel**. Découpe avec compensation de saignée, gravure de trait et hachures, avec avance et passes par calque. Les réglages nommés se réutilisent dans le projet. Pour une diode et une carte GRBL 1.1, sélectionnez **GRBL / LaserGRBL** et reportez la valeur maximale `$30`. Vérifiez le mode laser avant l’exécution. Pour un K40 M2 Nano, choisissez le post **K40 Whisperer G-code**, puis **G-Code Run**. La puissance est réglée sur la machine. L’autre post K40 produit un SVG par opération, rouge pour la coupe et bleu pour la gravure, avec les vitesse, puissance et passes à régler sur la machine ou dans K40 Whisperer. Vérifiez le placement qu’affiche le logiciel émetteur.
- **Fichiers et contrôle**. L’aperçu est en vue de dessus et les pointillés représentent les parcours de coupe. Le téléchargement propose les fichiers dans l’ordre de la liste, séparés par face et outil. Les courses saisies sont celles du centre de l’outil dans le repère pièce. Le contrôle ne simule ni bridage, ni porte-outil, ni matière enlevée en 3D. Réglez Z0 sur la surface du brut et vérifiez la hauteur de dégagement avant un essai à vide.

Pour ajouter une machine, déclarez son environnement et ses opérations dans `cam-engine.js`, puis reliez un planificateur et un encodeur à son post-processeur. Les planificateurs travaillent en millimètres et fournissent des parcours dans le repère de la face. Les post-processeurs produisent les fichiers à partir de ces données. L’atelier n’envoie aucune commande aux contrôleurs. Le laser traite des vecteurs et des hachures, sans gravure d’image matricielle.

# Au courant

Une appli pour apprendre l'électronique quand on débute, en français : leçons courtes, exercices qui reviennent régulièrement et atelier 3D pour essayer ses montages avant de les refaire en vrai.
Sans compte, sans publicité et sans limite d'énergie.

En français par défaut, et en anglais avec le bouton **English** en haut de l'écran.

*Learn electronics from scratch: short lessons, spaced review and a 3D workshop to try circuits before building them. Click **English** at the top of the app.*

**Installer l'appli : <https://mgc-34.github.io/au-courant/>**

## Installer l'appli

Au courant s'utilise uniquement installée : dans un onglet de navigateur, l'adresse n'affiche que la page d'installation. Une fois installée, elle s'ouvre dans sa propre fenêtre et fonctionne sans internet.

| Appareil | Comment faire |
|---|---|
| Ordinateur, Chrome | Icône d'installation à droite de la barre d'adresse |
| Ordinateur, Edge | Menu … → *Applications* → *Installer ce site en tant qu'application* |
| Mac, Safari | *Fichier* → *Ajouter au Dock* |
| Android, Chrome | Menu ⋮ → *Ajouter à l'écran d'accueil* → *Installer* |
| iPhone / iPad, Safari | *Partager* → *Sur l'écran d'accueil* |

La progression reste sur chaque appareil. Pour la transférer : *Suivi* → *Exporter*, puis *Importer* sur l'autre.

## Ce qu'il y a dedans

- **28 leçons et 170 exercices**, du courant électrique à l'Arduino, la soudure et le dépannage.
- **Révisions espacées** : une notion acquise revient après 8 heures, puis 1, 3, 7, 16 et 35 jours.
- **Atelier 3D** : 14 types de pièces sur une plaque d'essai, un vrai calcul de circuit et 8 montages modèles.
- **Guide réel** : liste de courses et montage pas à pas, trou par trou.

Le simulateur calcule des pièces idéales. Reste en basse tension : ne construis rien relié au 230 V.

## Cartes et modules

L'atelier simule aussi des cartes : Arduino Uno et Nano, ESP32, ESP32-S3, ESP32-C3, ESP8266 (NodeMCU, D1 mini), Raspberry Pi Pico et Raspberry Pi. Elles se programment par blocs, avec des capteurs, écrans, servo, relais et pilote de moteur. L'appli donne ensuite le code Arduino, MicroPython ou Python à copier sur la vraie carte.

## Compteur d'utilisation

Chaque appareil où l'appli est installée ajoute 1 à un compteur à la première ouverture, puis 1 par mois. Aucun identifiant ni aucune progression n'est envoyé. Le compte est tenu par [Abacus](https://github.com/JasonLovesDoggo/abacus). Il se désactive dans Suivi.

## Technique

Les leçons sont dans `lecons.js` (français) et `lecons.en.js` (anglais), dans le même ordre. Les textes de l'interface passent par `TR("français", "English")`.

HTML, CSS et JavaScript, sans serveur. La 3D utilise [Three.js](https://threejs.org) (licence MIT, voir `LICENCE-three.txt`).

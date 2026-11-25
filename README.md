# PMS-T — Simulateur Pédagogique de Management Touristique et des Loisirs

Application web pédagogique autonome (hébergée gratuitement sur **GitHub Pages**) conçue dans le cadre de la collaboration académique **HECh / Partenaires Bénin (Projet LabDra 2025–2026)** pour former les étudiants en Tourisme & Hôtellerie à l'utilisation d'un PMS (*Property & Tourism Management System*).

## Fonctionnalités principales

- **3 Profils** : **Étudiant** (apprentissage, progression, badges), **Enseignant** (suivi de classe, création de scénarios, injection d'incidents, export CSV/Excel/PDF), **Administrateur**.
- **3 Modes pédagogiques** : **Apprentissage** (infobulles et conseils), **Exercice** (consignes et validation), **Examen** (aide désactivée, notation verrouillée).
- **Horloge simulée & Saisonnalité** : Avancement du temps (`+1 Jour`, `Clôture Nuit`) et bascule Basse / Moyenne / Haute Saison.
- **Bilingue FR / EN & Double devise** : Affichage simultané ou séparé **FCFA (XOF) / EUR (€)** selon la parité officielle `1 € = 655,957 FCFA`.
- **7 Modules opérationnels** :
  1. Paramétrage & Catalogue (produits, capacités, tarifs par segment, codes promo)
  2. Réservations & Relation Client (devis, listes d'attente, paiement simulé, voucher QR, réclamations)
  3. Vente & Conception de Circuits (coûts fixes/variables, seuil de rentabilité, marge, contrat, dossier voyage)
  4. Office de Tourisme & Information Destination (fiches Bénin : Ouidah, Ganvié, Abomey, Pendjari + générateur de programmes)
  5. Billetterie, Contrôle d'Accès QR & Caisse (guichet/en ligne, Mobile Money/Espèces/Carte, clôture de caisse)
  6. Terminal GDS Pédagogique (style Amadeus) en double mode **Lignes de commande** (`AN`, `SS`, `NM`, `AP`, `TK`, `FXP`, `ET`, `TTP`, `QE`, `XE`, `XI`) et **Graphique**
  7. Comptabilité, Pilotage & Rapports (CA, commissions, rétrocessions, exports CSV/Excel/PDF, sauvegarde JSON)
- **Parcours en 6 Niveaux & 22+ Scénarios** : Objectifs, tutoriels, études de cas et quiz interactifs.

## Guide rapide Enseignant

1. Basculez sur **Enseignant** en haut de la barre latérale gauche.
2. Depuis le **Tableau de bord**, injectez des incidents en direct (*Surbooking VIP*, *Réclamation tarif*, *Écart de caisse*).
3. Dans **7. Pilotage & Rapports**, créez de nouveaux scénarios pour la classe, consultez le journal des erreurs fréquentes et exportez les notes en **CSV / Excel**.

## Développement local

```bash
npm install
npm run dev
```

Tests unitaires et build de production :

```bash
npx vitest run
npm run build
```

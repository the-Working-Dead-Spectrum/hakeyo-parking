---
name: "HAKEYO - Parking — Système de Design Opérationnel"
description: "Système de design sobre, structuré et haute lisibilité pour l'application de gestion de stationnement HAKEYO - Parking (Côte d'Ivoire)."
---

## Overview

HAKEYO - Parking est une application métier opérationnelle (PWA) conçue pour les agents de terrain, superviseurs et administrateurs d'un parc de stationnement en Côte d'Ivoire. L'interface privilégie la clarté immédiate, la rapidité de saisie, la fiabilité des montants en FCFA et la continuité hors connexion.

Le style suit une approche **Corporate / Modern** pragmatique : surfaces blanches nettes sur fond gris très clair (`#F5F6F8`), barre latérale marine foncée (`#172B3A`) sur desktop, bordures subtiles de `1px`, et hiérarchie typographique stricte sans effets décoratifs.

### Do's and Don'ts

- **À faire :** Utiliser des bordures `1px` (`#E1E5EA`), des espacements multiples de `8px`, des chiffres tabulaires (`tabular-nums`) pour les montants FCFA, plaques d'immatriculation et durées, et des états hors-ligne discrets mais explicites.
- **À éviter strictement :** Dégradés (surtout violet/bleu), effets de flou ou glassmorphism (`backdrop-blur`), lueurs (glow), ombres portées lourdes, formes flottantes décoratives, graphiques décoratifs, icônes emoji, boutons pilules excessifs, et titres surdimensionnés.

## Colors

La palette repose sur un bleu marine institutionnel pour l'identité et la navigation, un bleu pétrole sobre pour les actions principales, et des couleurs sémantiques strictement réservées aux statuts opérationnels (succès, avertissement, erreur). Aucun dégradé n'est autorisé.

```yaml
colors:
  primary: "#19364A"
  on-primary: "#FFFFFF"
  sidebar: "#172B3A"
  on-sidebar: "#FFFFFF"
  sidebar-hover: "#223D52"
  action: "#245B70"
  on-action: "#FFFFFF"
  action-hover: "#1B4859"
  background: "#F5F6F8"
  on-background: "#202A33"
  surface: "#FFFFFF"
  on-surface: "#202A33"
  surface-subtle: "#F1F0F2"
  on-surface-subtle: "#202A33"
  secondary-text: "#697586"
  border: "#E1E5EA"
  border-strong: "#C3C7CD"
  primary-tint: "#E6F2FF"
  on-primary-tint: "#19364A"
  success: "#23845B"
  on-success: "#FFFFFF"
  success-tint: "#E6F4EE"
  on-success-tint: "#145238"
  warning: "#B7791F"
  on-warning: "#192027"
  warning-tint: "#FEF6E7"
  on-warning-tint: "#7C4D0B"
  danger: "#B54747"
  on-danger: "#FFFFFF"
  danger-tint: "#FDECEC"
  on-danger-tint: "#7A2727"
```

## Typography

**Inter** est utilisé pour l'ensemble de l'interface (titres, corps de texte, libellés et montants) afin de garantir une lisibilité maximale à haute densité d'information. **Source Code Pro** est utilisé pour les codes de référence de session, les plaques d'immatriculation et les références de transaction Mobile Money.

```yaml
typography:
  amount-lg:
    fontFamily: "Inter"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  amount-md:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  section-title:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  caption:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.25px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.25px
```

## Layout & Spacing

L'application est conçue **Mobile First** avec des compositions dédiées :
- **Mobile (`360px–767px`)** : colonne unique, barre d'en-tête compacte, barre de navigation inférieure fixe à 5 entrées (`Accueil`, `Entrée`, `Présents`, `Sortie`, `Menu`), boutons pleine largeur et zones tactiles confortables (`>= 44px`).
- **Desktop (`1024px–1920px`)** : barre latérale fixe à gauche (`240px`, `#172B3A`), en-tête supérieur compact (`56px`), zone de contenu fluide avec grilles structurées et tableaux opérationnels denses mais aérés.

Tous les espacements suivent une grille stricte de **8px** (avec demi-pas de `4px` pour les micro-ajustements).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

L'interface utilise une hiérarchie plate structurée par le contraste des surfaces (`#F5F6F8` pour le fond de page, `#FFFFFF` pour les panneaux et cartes) et des bordures nettes de `1px` (`#E1E5EA`). Les ombres sont absentes au repos et réservées de manière très subtile aux menus déroulants ou fenêtres modales.

## Shapes

Les rayons d'angle restent contenus entre `6px` et `10px` pour conserver un aspect logiciel métier sérieux. Les badges de statut utilisent `6px` ou `8px` plutôt que des pilules excessives.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 8px
  lg: 10px
  full: 9999px
```

## Motion & Micro-interaction

Les transitions sont rapides, sèches et fonctionnelles (`100ms` à `200ms`). Aucune animation décorative ou en boucle n'est utilisée, hormis l'indicateur discret de synchronisation active.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Langue :** Français intégral sur toute l'interface, avec données réalistes de Côte d'Ivoire (plaques type `AB 1234 CI`, opérateurs `Orange Money`, `Wave`, `MTN Money`, `Moov Money`, montants en `FCFA`).
- **Ton :** Direct, factuel, professionnel et sans fioritures.
- **Formatage :** Séparateur de milliers par espace (`2 000 FCFA`, `148 000 FCFA`), dates au format `JJ/MM/AAAA`, heures sur 24h (`08:30`).
- **États hors connexion :** Libellés calmes et précis (`En ligne`, `Hors connexion`, `3 opérations en attente`, `Synchronisation en cours`, `Conflit à résoudre`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`

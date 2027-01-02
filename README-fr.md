# dsh-click

> Laissez le modèle voir l'écran et agir — chaque action modificatrice exige une approbation, et chaque observation ou action est auditée.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-click
```

## Présentation

`dsh-click` est un plugin natif de contrôle du bureau Windows pour DeepSeek Harness. Il expose l'arbre d'accessibilité Windows UI Automation (UIA) et les captures de fenêtres afin que le modèle observe l'état du bureau, puis exécute des clics, saisies, défilements, raccourcis clavier et lancements d'applications protégés par approbation et consignés dans le journal d'audit de session.

> Relation avec le Computer Use intégré (`ui-cua`) : depuis DSH `0.3.0-rc.3`, `ui-cua` est activé par défaut sous Windows et macOS. `dsh-click` ajoute trois garanties : rejet de fraîcheur `basedOn`, double vérification d'identité de processus (`PROCESS_CHANGED`) et politique non intrusive (`focusFallback: never`).

## Démarrage rapide

1. Installez le plugin dans le profil cible :

```sh
dsh plugin --profile web add dsh-click
```

2. Redémarrez le profil DSH afin d'enregistrer les 9 outils d'observation et d'action.
3. Commencez par un appel en lecture seule (`app_list`, `screen_read`) pour obtenir un `observationId`, puis déclenchez un clic ou une saisie référençant cet identifiant et validez la carte d'approbation.

## Capacités clés

- **Double observation Arbre UIA + Pixels** : `screen_read` extrait la hiérarchie des contrôles et leurs IDs, tandis que `screen_shot` capture la fenêtre ou l'écran.
- **Porte de fraîcheur `basedOn`** : toute action mutante exige un `observationId` récent ; toute dérive de pixels ou d'arbre entraîne un rejet et une nouvelle observation.
- **Double vérification de processus** : vérifie le PID et le chemin exécutable avant d'agir ; un changement de fenêtre renvoie immédiatement `PROCESS_CHANGED`.
- **Sans vol de focus et audit complet** : `focusFallback` vaut `never` par défaut ; `requireApproval` protège les écritures et enregistre `dsh-click/observed` et `dsh-click/action`.

## Fonctionnement

![Flux de dsh-click](docs/assets/dsh-click-flow-v5-light.svg)

Chaque interaction suit le cycle « Observer → Vérifier → Approuver → Exécuter → Auditer » : avant d'invoquer l'assistant Windows UIA, les outils d'écriture contrôlent `maxObservationAgeMs`, `staleCheckPixels`, `staleCheckTree`, l'identité du processus et la politique d'approbation.

## Commandes, outils et interface

| Outil | Type | Approbation | Rôle |
| --- | --- | --- | --- |
| `screen_shot` | Lecture | Non | Capture la fenêtre ou l'écran et génère un `observationId` |
| `screen_read` | Lecture | Non | Lit l'arbre d'accessibilité Windows UIA de la fenêtre cible |
| `screen_find` | Lecture | Non | Recherche des éléments par nom, type de contrôle ou attribut |
| `app_list` | Lecture | Non | Liste les fenêtres visibles, leurs titres et leurs processus |
| `click` | Écriture | Oui | Clique sur un contrôle ou des coordonnées via `basedOn` |
| `type` | Écriture | Oui | Saisit du texte dans le contrôle cible |
| `scroll` | Écriture | Oui | Fait défiler la fenêtre ou zone cible |
| `key` | Écriture | Oui | Envoie un raccourci ou une touche fonction |
| `app_launch` | Écriture | Oui | Lance une application locale |

## Configuration

Voici les 8 clés principales ; les 17 clés complètes sont détaillées dans [docs/configuration.md](docs/configuration.md).

| Clé | Type | Défaut | Description |
| --- | --- | --- | --- |
| `requireApproval` | `boolean` | `true` | Exige une approbation utilisateur pour toutes les actions d'écriture |
| `autoApproveWindows` | `string[]` | `[]` | Liste blanche de fenêtres ou processus dispensés d'approbation |
| `focusFallback` | `'never' \| 'restore' \| 'steal'` | `'never'` | Stratégie de focus lorsque la fenêtre cible n'est pas au premier plan |
| `imageMode` | `'auto' \| 'always' \| 'never'` | `'auto'` | Stratégie d'inclusion des captures d'écran dans les observations |
| `staleCheckPixels` | `boolean` | `true` | Vérifie avant exécution si les pixels de la zone cible ont changé |
| `staleCheckTree` | `boolean` | `true` | Vérifie avant exécution si l'arbre d'accessibilité a changé |
| `maxObservationAgeMs` | `number` | `15000` | Durée de validité maximale (ms) d'un `observationId` |
| `auditSessionEvents` | `boolean` | `true` | Enregistre les événements d'audit d'observation et d'action dans la session |

## Limites de sécurité, permissions et restrictions connues

- **Permissions déclarées** : `fs:read`, `subprocess:spawn` (helper Windows UIA uniquement), `session:append`, `network:none`, `native-code:none`.
- **Plateforme** : Windows uniquement (`platforms: ["win32"]`).
- **Isolation UIPI** : un processus DSH non élevé ne peut pas piloter une fenêtre lancée en administrateur.

## Compatibilité

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` (compatible `0.4.1-alpha.1` mode PTC par défaut) · Node `^24.22.3 || >=26.13.1` · Plateforme `win32` · Protocole `harness-profile` · Licence `Apache-2.0`

## Avancé et extensibilité

- **Liste blanche ciblée** : utilisez `autoApproveWindows` pour automatiser une fenêtre de test précise tout en gardant l'approbation ailleurs.
- **Relecture d'audit** : avec `auditSessionEvents`, tous les événements `dsh-click/observed` et `dsh-click/action` restent archivés dans la session.

## FAQ

**Q : Y a-t-il un conflit avec le `ui-cua` intégré ?**  
Non, mais les outils se chevauchent ; pour désactiver `ui-cua`, mettez son `config.enabled` à `false` dans le patch de profil.

**Q : Pourquoi obtenir `PROCESS_CHANGED` ou une observation expirée ?**  
Le processus cible a changé, l'écran a évolué ou `maxObservationAgeMs` est dépassé : relancez une observation avant d'agir.

## Écosystème et interopérabilité

`dsh-click` fait partie de la famille PerryLink DSH ; voir [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check
```

Distribué sous licence [Apache-2.0](LICENSE).

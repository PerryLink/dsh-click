# dsh-click

> Lässt das Modell den Bildschirm sehen und handeln — jeder verändernde Schritt erfordert eine Freigabe, jede Beobachtung und Aktion wird protokolliert.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-click
```

## Überblick

`dsh-click` ist ein natives Windows-Desktop-Steuerungsplugin für DeepSeek Harness. Über den Windows UI Automation (UIA)-Barrierefreiheitsbaum und Fenster-Screenshots erkennt das Modell den Desktop-Zustand und führt freigabepflichtige Klick-, Tipp-, Scroll-, Tasten- und App-Start-Aktionen mit lückenloser Sitzungs-Auditierung aus.

> Verhältnis zum integrierten Computer Use (`ui-cua`): Seit DSH `0.3.0-rc.3` ist `ui-cua` unter Windows/macOS standardmäßig aktiv. `dsh-click` bietet drei zusätzliche Schutzmechanismen: `basedOn`-Aktualitätsprüfung, doppelte Prozess-Identitätsprüfung (`PROCESS_CHANGED`) und `focusFallback: never`.

## Schnellstart

1. Plugin im Zielprofil installieren:

```sh
dsh plugin --profile web add dsh-click
```

2. DSH-Profil neu starten, damit alle 9 Beobachtungs- und Aktionswerkzeuge registriert werden.
3. Zunächst lesend (`app_list`, `screen_read`) eine `observationId` abrufen, anschließend Klick/Eingabe mit `basedOn` auslösen und in der Freigabekarte bestätigen.

## Kernfunktionen

- **UIA-Baum + Pixel-Beobachtung**: `screen_read` liest Steuerelemente und IDs aus, `screen_shot` liefert Fenster- oder Bildschirmfotos.
- **`basedOn`-Aktualitätsprüfung**: Mutierende Aktionen verlangen eine frische `observationId`; bei Pixel- oder Baum-Drift wird die Aktion abgelehnt.
- **Doppelte Prozess-Identitätsprüfung**: Prüft PID und ausführbaren Pfad vor der Ausführung und bricht bei Fensterwechsel mit `PROCESS_CHANGED` ab.
- **Kein Fokus-Klau & Freigabe-Audit**: `focusFallback` steht standardmäßig auf `never`; Schreibaktionen erfordern `requireApproval` und schreiben `dsh-click/observed` sowie `dsh-click/action`.

## Funktionsweise

![dsh-click Ablauf](docs/assets/dsh-click-flow-v5-light.svg)

Jede Interaktion folgt dem Zyklus „Beobachten → Prüfen → Freigeben → Ausführen → Auditieren“: Vor dem Aufruf des Windows-UIA-Helpers werden `maxObservationAgeMs`, `staleCheckPixels`, `staleCheckTree`, Prozessidentität und Freigaberegeln geprüft.

## Befehle, Werkzeuge & Oberfläche

| Werkzeug | Typ | Freigabe | Wirkung |
| --- | --- | --- | --- |
| `screen_shot` | Lesen | Nein | Erfasst Fenster- oder Bildschirmbild und erzeugt `observationId` |
| `screen_read` | Lesen | Nein | Liest den Windows-UIA-Steuerelementbaum des Zielfensters |
| `screen_find` | Lesen | Nein | Sucht Elemente nach Name, Typ oder Attributen |
| `app_list` | Lesen | Nein | Listet sichtbare Fenster samt Titel und Prozessdaten auf |
| `click` | Schreiben | Ja | Klickt anhand von `basedOn` auf Element oder Koordinate |
| `type` | Schreiben | Ja | Gibt Text in das Zielsteuerelement ein |
| `scroll` | Schreiben | Ja | Scrollt im Zielfenster oder Bereich |
| `key` | Schreiben | Ja | Sendet Tastenkombinationen oder Funktionstasten |
| `app_launch` | Schreiben | Ja | Startet eine lokale Desktop-Anwendung |

## Konfiguration

Die 8 wichtigsten Schlüssel; alle 17 Schlüssel sind in [docs/configuration.md](docs/configuration.md) dokumentiert.

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `requireApproval` | `boolean` | `true` | Erzwingt Benutzerfreigabe für alle Schreibaktionen |
| `autoApproveWindows` | `string[]` | `[]` | Whitelist von Fenstertiteln/Prozessen ohne Freigabe |
| `focusFallback` | `'never' \| 'restore' \| 'steal'` | `'never'` | Fokus-Strategie, wenn das Zielfenster im Hintergrund liegt |
| `imageMode` | `'auto' \| 'always' \| 'never'` | `'auto'` | Strategie zum Mitsenden von Screenshots bei Beobachtungen |
| `staleCheckPixels` | `boolean` | `true` | Prüft vor Ausführung auf Pixel-Abweichungen im Zielbereich |
| `staleCheckTree` | `boolean` | `true` | Prüft vor Ausführung auf Änderungen im UIA-Baum |
| `maxObservationAgeMs` | `number` | `15000` | Maximale Gültigkeitsdauer (ms) einer `observationId` |
| `auditSessionEvents` | `boolean` | `true` | Schreibt Beobachtungs- und Aktions-Audit-Events in die Sitzung |

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: `fs:read`, `subprocess:spawn` (nur Windows-UIA-Helper), `session:append`, `network:none`, `native-code:none`.
- **Plattform**: Nur Windows (`platforms: ["win32"]`).
- **UIPI-Isolation**: Ein nicht erhöhter DSH-Prozess kann keine Administrator-Fenster steuern.

## Kompatibilität

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` (kompatibel mit `0.4.1-alpha.1` Standard-PTC) · Node `^24.22.3 || >=26.13.1` · Plattform `win32` · Protokoll `harness-profile` · Lizenz `Apache-2.0`

## Erweitert & Erweiterbarkeit

- **Gezielte Fenster-Whitelist**: Über `autoApproveWindows` lassen sich einzelne Testfenster freischalten.
- **Audit-Nachvollziehbarkeit**: Mit `auditSessionEvents` bleiben alle `dsh-click/observed`- und `dsh-click/action`-Ereignisse dauerhaft gespeichert.

## FAQ

**F: Kollidiert `dsh-click` mit dem eingebauten `ui-cua`?**  
Es entsteht kein Absturz, aber doppelte Werkzeuge; bei Bedarf `ui-cua` im Profil-Patch per `config.enabled: false` deaktivieren.

**F: Warum erscheint `PROCESS_CHANGED` oder abgelaufene Beobachtung?**  
Zwischen Beobachtung und Ausführung wechselte der Prozess oder `maxObservationAgeMs` lief ab — einfach erneut beobachten.

## Ökosystem & Interoperabilität

`dsh-click` gehört zur PerryLink-DSH-Plugin-Familie; siehe [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run check
```

Veröffentlicht unter der [Apache-2.0](LICENSE)-Lizenz.

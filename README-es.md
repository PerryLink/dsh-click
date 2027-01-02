# dsh-click

> Permite que el modelo vea la pantalla y actúe: cada paso mutante requiere aprobación, y cada observación y acción queda auditada.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-click?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-click) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-click/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-click/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-click?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-click) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-click?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-click?ref=badge)

```sh
dsh plugin --profile web add dsh-click
```

> Plugin comunitario, no afiliado con DeepSeek. Repositorio canónico: [PerryLink/dsh-click](https://github.com/PerryLink/dsh-click) ([espejo en Gitee](https://gitee.com/perrylink/dsh-click)).

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **25,761** (2026-08-16 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-click); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Introducción

`dsh-click` es un plugin nativo de control de escritorio en Windows para DeepSeek Harness. Expone el árbol de accesibilidad de Windows UI Automation (UIA) junto con capturas de pantalla de ventanas para que los modelos inspeccionen el estado del escritorio, y ejecuta operaciones de clic, escritura, desplazamiento, atajos de teclado y lanzamiento de aplicaciones protegidas por aprobación mientras registra cada observación y acción en eventos de auditoría de sesión.

> Relación con Computer Use integrado oficial (`ui-cua`): desde DSH `0.3.0-rc.3`, `ui-cua` integrado viene habilitado por defecto en Windows y macOS. `dsh-click` se diferencia por tres garantías de seguridad: rechazo por obsolescencia `basedOn`, verificación doble de identidad de proceso (`PROCESS_CHANGED`) y manejo de foco no intrusivo (`focusFallback: never`). Omite este plugin si `ui-cua` integrado cubre tus necesidades; para desactivar `ui-cua` integrado, establece `config.enabled: false` para `ui-cua` en tu parche de perfil.

## Inicio rápido

1. Instala el plugin en tu perfil de destino:

```sh
dsh plugin --profile web add dsh-click
```

2. Reinicia el perfil de DSH para que se registren las 9 herramientas de observación y acción.
3. Pide al modelo que llame primero a `app_list` o `screen_read` para obtener un identificador de ventana y un `observationId`, y luego ejecute acciones mutantes referenciando ese `observationId` a través del aviso de aprobación.

## Capacidades principales

- **Observación dual (árbol de accesibilidad + píxeles)**: `screen_read` captura árboles estructurados de controles de Windows UIA con IDs de elementos (como `e12`, `e13`), mientras `screen_shot` captura imágenes de ventana o pantalla, utilizable tanto por modelos solo de texto como multimodales.
- **Compuerta de frescura `basedOn`**: cada acción mutante debe referenciar un `observationId` reciente; si los píxeles de la ventana o el árbol de accesibilidad han cambiado significativamente, la acción se rechaza hasta que el modelo vuelva a observar.
- **Verificación doble de identidad de proceso**: antes de ejecutar una acción, el asistente verifica tanto el PID del proceso como la ruta de la imagen ejecutable; cualquier discrepancia devuelve `PROCESS_CHANGED` de inmediato.
- **Foco sin robo y controles de aprobación**: `focusFallback` tiene el valor predeterminado `never` para que las tareas en segundo plano no roben el foco del teclado; todas las herramientas mutantes tienen por defecto `requireApproval: true` y emiten eventos de auditoría `dsh-click/observed` y `dsh-click/action`.

## Cómo funciona

![Flujo de trabajo de dsh-click: los elementos de accesibilidad de Windows se leen con screen_read generando un observationId; las acciones mutantes pasan con basedOn por las compuertas de frescura, aprobación e identidad de proceso antes de ejecutarse mediante el asistente de Windows UIA y registrar eventos de auditoría](docs/assets/dsh-click-flow-v5-light.svg)

Cada interacción sigue el ciclo observar → validar → aprobar → ejecutar → auditar. Las herramientas de solo lectura emiten un `observationId` con marca de tiempo y resumen de instantánea; las herramientas mutantes validan la antigüedad de la observación (`maxObservationAgeMs`), la deriva de píxeles/árbol (`staleCheckPixels` / `staleCheckTree`), la identidad del proceso y la aprobación del usuario antes de invocar al asistente de Windows UIA y añadir registros de auditoría al historial de la sesión.

## Comandos, herramientas e interfaz

| Herramienta | Tipo | Aprobación | Propósito |
|---|---|---|---|
| `screen_shot` | Solo lectura | No | Captura una imagen de ventana o pantalla y genera un `observationId` |
| `screen_read` | Solo lectura | No | Lee el árbol de controles de accesibilidad Windows UIA de una ventana destino |
| `screen_find` | Solo lectura | No | Busca controles dentro de una ventana por nombre, tipo de control o atributo |
| `app_list` | Solo lectura | No | Lista ventanas visibles del escritorio, títulos y metadatos de proceso |
| `click` | Mutante | Sí | Hace clic en un control o coordenada referenciando una observación `basedOn` |
| `type` | Mutante | Sí | Escribe texto en un control destino |
| `scroll` | Mutante | Sí | Desplaza dentro de una ventana o región de control destino |
| `key` | Mutante | Sí | Envía atajos de teclado o teclas especiales |
| `app_launch` | Mutante | Sí | Inicia una aplicación de escritorio local |

## Configuración

A continuación se muestran las 8 claves de configuración más comunes. Para las 17 claves, tipos y valores predeterminados, consulta [docs/configuration.md](docs/configuration.md).

| Clave | Tipo | Valor predeterminado | Descripción |
|---|---|---|---|
| `requireApproval` | `boolean` | `true` | Exige aprobación explícita del usuario para cada acción mutante |
| `autoApproveWindows` | `string[]` | `[]` | Lista blanca de títulos de ventana o procesos exentos de aprobación |
| `focusFallback` | `'never' \| 'restore' \| 'steal'` | `'never'` | Política de foco cuando la ventana destino no está en primer plano |
| `imageMode` | `'auto' \| 'always' \| 'never'` | `'auto'` | Política para adjuntar capturas de pantalla a las observaciones |
| `staleCheckPixels` | `boolean` | `true` | Verifica que los píxeles de la región destino no hayan cambiado antes de actuar |
| `staleCheckTree` | `boolean` | `true` | Verifica que el árbol de accesibilidad no haya cambiado antes de actuar |
| `maxObservationAgeMs` | `number` | `15000` | Tiempo máximo de vida (ms) para reutilizar un `observationId` |
| `auditSessionEvents` | `boolean` | `true` | Añade eventos de auditoría de observación y acción al registro de sesión |

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos declarados**: `fs:read`, `subprocess:spawn` (para el asistente de Windows UIA), `session:append`, `network:none`, `native-code:none`.
- **Alcance de plataforma**: solo Windows (`platforms: ["win32"]`), basado en Windows UI Automation; no se activa en macOS ni en Linux.
- **Aislamiento UIPI**: con privilegios estándar de Windows, DSH no puede inyectar clics ni pulsaciones de teclas en ventanas elevadas (Administrador/UAC).
- **Capturas de pantalla**: todavía no se incluyen capturas reales de escritorio; se añadirán tras recopilarse en un entorno controlado.

## Compatibilidad

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Plataforma `win32` · Protocolo `harness-profile` · Licencia `Apache-2.0`
<!-- automd:compat -->

## Extensiones y uso avanzado

- **Aprobación automática acotada**: configura `autoApproveWindows` para entornos de pruebas dedicados o formularios repetitivos mientras mantienes todas las demás ventanas bajo aprobación estricta.
- **Reproducción de auditoría de sesión**: con `auditSessionEvents` habilitado, los eventos `dsh-click/observed` y `dsh-click/action` permanecen en el registro de sesión para inspección posterior y revisión de cumplimiento.

## Preguntas frecuentes

**P: ¿Pueden ejecutarse juntos `dsh-click` y el `ui-cua` integrado oficial?**
No causarán fallos entre sí, pero sus herramientas se solapan. Si prefieres la compuerta de frescura `basedOn` y la verificación doble de proceso de `dsh-click`, desactiva `ui-cua` con `config.enabled: false` en tu parche de perfil.

**P: ¿Por qué se rechazó mi clic con `PROCESS_CHANGED` o un error de observación obsoleta?**
Entre `screen_read` / `screen_shot` y la llamada mutante, la ventana destino cambió de proceso, cambió visual o estructuralmente, o superó `maxObservationAgeMs`. Vuelve a observar e inténtalo de nuevo.

## Ecosistema e interoperabilidad

`dsh-click` forma parte de la familia de plugins PerryLink DSH y se integra limpiamente con plugins de memoria, prompts y flujos de trabajo. Consulta el catálogo completo de 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
```

Licenciado bajo [Apache-2.0](LICENSE).

<!-- automd:footer -->

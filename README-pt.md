# dsh-click

> Permite que o modelo veja a tela e aja: cada passo mutante exige aprovação, e cada observação e ação fica auditada.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-click?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-click) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-click/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-click/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-click?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-click) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-click?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-click?ref=badge)

```sh
dsh plugin --profile web add dsh-click
```

> Plugin comunitário, sem afiliação com a DeepSeek. Repositório canônico: [PerryLink/dsh-click](https://github.com/PerryLink/dsh-click) ([espelho Gitee](https://gitee.com/perrylink/dsh-click)).

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **25,761** (2026-08-16 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-click); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Introdução

`dsh-click` é um plugin nativo de controle de desktop para Windows no DeepSeek Harness. Ele expõe a árvore de acessibilidade do Windows UI Automation (UIA) junto com capturas de tela de janelas para que os modelos inspecionem o estado da área de trabalho e executa operações de clique, digitação, rolagem, atalhos de teclado e abertura de aplicativos protegidas por aprovação, registrando cada observação e ação em eventos de auditoria da sessão.

> Relação com o Computer Use integrado oficial (`ui-cua`): desde o DSH `0.3.0-rc.3`, o `ui-cua` integrado vem ativado por padrão no Windows e macOS. O `dsh-click` se diferencia por três garantias de segurança: rejeição por obsolescência `basedOn`, verificação dupla de identidade de processo (`PROCESS_CHANGED`) e tratamento de foco não intrusivo (`focusFallback: never`). Dispense este plugin se o `ui-cua` integrado atender às suas necessidades; para desativar o `ui-cua` integrado, defina `config.enabled: false` para `ui-cua` no patch do perfil.

## Início rápido

1. Instale o plugin no perfil desejado:

```sh
dsh plugin --profile web add dsh-click
```

2. Reinicie o perfil DSH para registrar as 9 ferramentas de observação e ação.
3. Peça ao modelo para chamar primeiro `app_list` ou `screen_read` para obter um identificador de janela e um `observationId`, e depois executar ações mutantes referenciando esse `observationId` mediante aprovação.

## Capacidades principais

- **Observação dupla (árvore de acessibilidade + pixels)**: `screen_read` captura árvores estruturadas de controles do Windows UIA com IDs de elementos (como `e12`, `e13`), enquanto `screen_shot` captura imagens de janela ou tela, utilizável por modelos somente texto e multimodais.
- **Barreira de atualidade `basedOn`**: cada ação mutante deve referenciar um `observationId` recente; se os pixels da janela ou a árvore de acessibilidade mudarem significativamente, a ação é rejeitada até que o modelo observe novamente.
- **Verificação dupla de identidade de processo**: antes de executar uma ação, o helper verifica o PID do processo e o caminho do executável; qualquer divergência retorna `PROCESS_CHANGED` imediatamente.
- **Foco sem roubo e guardrails de aprovação**: `focusFallback` tem padrão `never` para que tarefas em segundo plano não roubem o foco do teclado; todas as ferramentas mutantes têm padrão `requireApproval: true` e emitem eventos de auditoria `dsh-click/observed` e `dsh-click/action`.

## Como funciona

![Fluxo do dsh-click: elementos de acessibilidade do Windows são lidos via screen_read gerando um observationId; ações mutantes passam com basedOn pelas barreiras de atualidade, aprovação e identidade de processo antes de executar via helper Windows UIA e registrar eventos de auditoria](docs/assets/dsh-click-flow-v5-light.svg)

Cada interação segue o ciclo observar → validar → aprovar → executar → auditar. Ferramentas somente leitura emitem um `observationId` com carimbo de data/hora e resumo de snapshot; ferramentas mutantes validam a idade da observação (`maxObservationAgeMs`), deriva de pixels/árvore (`staleCheckPixels` / `staleCheckTree`), identidade do processo e aprovação do usuário antes de invocar o helper Windows UIA e anexar registros de auditoria ao log da sessão.

## Comandos, ferramentas e interface

| Ferramenta | Tipo | Aprovação | Finalidade |
|---|---|---|---|
| `screen_shot` | Somente leitura | Não | Captura uma imagem de janela ou tela e gera um `observationId` |
| `screen_read` | Somente leitura | Não | Lê a árvore de controles de acessibilidade Windows UIA de uma janela alvo |
| `screen_find` | Somente leitura | Não | Pesquisa controles em uma janela por nome, tipo de controle ou atributo |
| `app_list` | Somente leitura | Não | Lista janelas visíveis da área de trabalho, títulos e metadados de processo |
| `click` | Mutante | Sim | Clica em um controle ou coordenada referenciando uma observação `basedOn` |
| `type` | Mutante | Sim | Digita texto em um controle alvo |
| `scroll` | Mutante | Sim | Rola dentro de uma janela ou região de controle alvo |
| `key` | Mutante | Sim | Envia atalhos de teclado ou teclas especiais |
| `app_launch` | Mutante | Sim | Inicia um aplicativo de desktop local |

## Configuração

Abaixo estão listadas as 8 chaves de configuração mais comuns. Para todas as 17 chaves, tipos e padrões, consulte [docs/configuration.md](docs/configuration.md).

| Chave | Tipo | Padrão | Descrição |
|---|---|---|---|
| `requireApproval` | `boolean` | `true` | Exige aprovação explícita do usuário para cada ação mutante |
| `autoApproveWindows` | `string[]` | `[]` | Lista de permissões de títulos de janela ou processos isentos de aprovação |
| `focusFallback` | `'never' \| 'restore' \| 'steal'` | `'never'` | Política de foco quando a janela alvo não está em primeiro plano |
| `imageMode` | `'auto' \| 'always' \| 'never'` | `'auto'` | Política para anexar capturas de tela às observações |
| `staleCheckPixels` | `boolean` | `true` | Verifica se os pixels da região alvo não mudaram antes de agir |
| `staleCheckTree` | `boolean` | `true` | Verifica se a árvore de acessibilidade não mudou antes de agir |
| `maxObservationAgeMs` | `number` | `15000` | Tempo máximo de vida (ms) para reutilizar um `observationId` |
| `auditSessionEvents` | `boolean` | `true` | Anexa eventos de auditoria de observação e ação ao log da sessão |

## Limites de segurança, permissões e limitações conhecidas

- **Permissões declaradas**: `fs:read`, `subprocess:spawn` (para o helper Windows UIA), `session:append`, `network:none`, `native-code:none`.
- **Escopo de plataforma**: somente Windows (`platforms: ["win32"]`), baseado em Windows UI Automation; inativo no macOS e Linux.
- **Isolamento UIPI**: com privilégios padrão do Windows, o DSH não pode injetar cliques ou teclas em janelas elevadas (Administrador/UAC).
- **Capturas de tela**: nenhuma captura real de desktop está incluída ainda; capturas reais serão adicionadas após coleta em ambiente controlado.

## Compatibilidade

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Plataforma `win32` · Protocolo `harness-profile` · Licença `Apache-2.0`
<!-- automd:compat -->

## Extensões e uso avançado

- **Aprovação automática por escopo**: configure `autoApproveWindows` para ambientes de teste dedicados ou janelas de formulários repetitivos, mantendo todas as outras janelas sob aprovação rigorosa.
- **Reprodução de auditoria da sessão**: com `auditSessionEvents` ativado, os eventos `dsh-click/observed` e `dsh-click/action` permanecem no log da sessão para inspeção posterior e revisão de conformidade.

## Perguntas frequentes

**P: O `dsh-click` e o `ui-cua` integrado oficial podem rodar lado a lado?**
Eles não causam falhas entre si, mas suas ferramentas se sobrepõem. Se preferir a barreira de atualidade `basedOn` e a verificação dupla de processo do `dsh-click`, desative o `ui-cua` via `config.enabled: false` no patch do perfil.

**P: Por que meu clique foi rejeitado com `PROCESS_CHANGED` ou erro de observação obsoleta?**
Entre `screen_read` / `screen_shot` e a chamada mutante, a janela alvo trocou de processo, mudou visual/estruturalmente ou excedeu `maxObservationAgeMs`. Observe novamente e tente de novo.

## Ecossistema e interoperabilidade

O `dsh-click` faz parte da família de plugins PerryLink DSH e se integra perfeitamente com plugins de memória, prompts e fluxos de trabalho. Veja o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->

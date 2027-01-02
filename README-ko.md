# dsh-click

> 모델이 화면을 보고 직접 조작하게 하세요 — 모든 변경 작업은 승인을 거치고, 모든 관찰과 동작은 감사 기록으로 남습니다.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-click
```

## 소개

`dsh-click`은 DeepSeek Harness용 Windows 네이티브 데스크톱 제어 플러그인입니다. Windows UI Automation(UIA) 접근성 트리와 창 스크린샷으로 화면 상태를 파악하고, 승인으로 보호되는 클릭·입력·스크롤·단축키·앱 실행 도구를 통해 창 단위 상호작용을 수행하며 모든 관찰과 작업을 세션 감사 이벤트로 기록합니다.

> 공식 내장 Computer Use(`ui-cua`)와의 관계: DSH `0.3.0-rc.3`부터 내장 `ui-cua`가 Windows와 macOS에서 기본 활성화됩니다. `dsh-click`은 `basedOn` 신선도 거부, 프로세스 신원 이중 검증(`PROCESS_CHANGED`), 포커스 비강탈(`focusFallback: never`)의 세 가지 안전 제약으로 차별화됩니다.

## 빠른 시작

1. 대상 프로필에 플러그인을 설치합니다:

```sh
dsh plugin --profile web add dsh-click
```

2. 해당 DSH 프로필을 재시작하여 9개 데스크톱 관찰/제어 도구를 활성화합니다.
3. 먼저 읽기 전용 도구(`app_list`, `screen_read`)로 `observationId`를 얻은 뒤, 해당 ID를 참조해 클릭이나 입력을 실행하고 승인 카드에서 확인합니다.

## 핵심 기능

- **접근성 트리 + 픽셀 이중 관찰**: `screen_read`로 UIA 컨트롤 트리와 요소 ID를 추출하고 `screen_shot`으로 창 이미지를 캡처합니다.
- **`basedOn` 신선도 게이트**: 변경 동작은 최신 `observationId`를 참조해야 하며, 픽셀이나 트리가 변경되면 즉시 거부하고 재관찰을 요구합니다.
- **프로세스 신원 이중 검증**: 실행 전 PID와 실행 파일 경로를 확인해 창 핸들이 바뀌면 `PROCESS_CHANGED`를 반환합니다.
- **포커스 비강탈 및 승인 감사**: `focusFallback` 기본값은 `never`이며 모든 쓰기 동작은 `requireApproval` 승인과 `dsh-click/observed`, `dsh-click/action` 감사를 거칩니다.

## 동작 방식

![dsh-click 워크플로](docs/assets/dsh-click-flow-v5-light.svg)

모든 상호작용은 「관찰 → 검증 → 승인 → 실행 → 감사」 루프를 따릅니다. 쓰기 도구는 Windows UIA 헬퍼 실행 전 유효 시간(`maxObservationAgeMs`), 픽셀/트리 드리프트(`staleCheckPixels` / `staleCheckTree`), 프로세스 신원 및 승인 정책을 순차 검증합니다.

## 명령어, 도구 및 UI

| 도구 이름 | 유형 | 승인 | 설명 |
| --- | --- | --- | --- |
| `screen_shot` | 읽기 | 아니오 | 지정 창 또는 화면을 캡처하고 `observationId` 생성 |
| `screen_read` | 읽기 | 아니오 | 대상 창의 Windows UIA 접근성 컨트롤 트리 읽기 |
| `screen_find` | 읽기 | 아니오 | 이름·컨트롤 유형·속성으로 창 내부 요소 검색 |
| `app_list` | 읽기 | 아니오 | 현재 표시 중인 데스크톱 창 목록과 프로세스 정보 조회 |
| `click` | 쓰기 | 예 | `basedOn` 관찰 기반으로 지정 요소나 좌표 클릭 |
| `type` | 쓰기 | 예 | 대상 컨트롤에 텍스트 입력 |
| `scroll` | 쓰기 | 예 | 대상 창 또는 영역 스크롤 |
| `key` | 쓰기 | 예 | 단축키 또는 기능 키 전송 |
| `app_launch` | 쓰기 | 예 | 지정한 로컬 데스크톱 애플리케이션 실행 |

## 설정

가장 자주 쓰는 핵심 설정 키 8개입니다. 전체 17개 키는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

| 설정 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `requireApproval` | `boolean` | `true` | 모든 쓰기 동작에 사용자 승인을 강제할지 여부 |
| `autoApproveWindows` | `string[]` | `[]` | 승인 없이 조작할 수 있는 창 제목/프로세스 화이트리스트 |
| `focusFallback` | `'never' \| 'restore' \| 'steal'` | `'never'` | 대상 창이 전면에 없을 때의 포커스 처리 정책 |
| `imageMode` | `'auto' \| 'always' \| 'never'` | `'auto'` | 관찰 응답에 스크린샷 이미지를 첨부하는 정책 |
| `staleCheckPixels` | `boolean` | `true` | 실행 전 대상 영역의 픽셀 변화 여부 검증 |
| `staleCheckTree` | `boolean` | `true` | 실행 전 UIA 컨트롤 트리 구조 변화 여부 검증 |
| `maxObservationAgeMs` | `number` | `15000` | `observationId` 재사용 최대 유효 시간(밀리초) |
| `auditSessionEvents` | `boolean` | `true` | 관찰 및 동작 감사 이벤트를 세션에 기록할지 여부 |

## 보안 경계, 권한 및 알려진 제한 사항

- **선언된 권한**: `fs:read`, `subprocess:spawn`(Windows UIA 헬퍼 전용), `session:append`, `network:none`, `native-code:none`.
- **플랫폼 제한**: Windows 전용(`platforms: ["win32"]`).
- **권한 격리**: Windows UIPI 제한으로 일반 권한 DSH는 관리자 권한 창에 입력을 보낼 수 없습니다.

## 호환성

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`(`0.4.1-alpha.1` 기본 PTC 모드 호환) · Node `^24.22.3 || >=26.13.1` · 플랫폼 `win32` · 프로토콜 `harness-profile` · 라이선스 `Apache-2.0`

## 확장 및 고급 활용

- **창 화이트리스트 세밀 제어**: 자동화 테스트 창만 `autoApproveWindows`에 허용하고 나머지 창은 엄격한 승인을 유지할 수 있습니다.
- **감사 로그 복기**: `auditSessionEvents`를 켜면 `dsh-click/observed`와 `dsh-click/action` 이벤트가 세션과 함께 보존됩니다.

## FAQ

**Q: 공식 `ui-cua`와 함께 켜도 충돌하나요?**  
충돌하지는 않지만 기능이 겹칩니다. `dsh-click`을 우선 사용하려면 프로필 패치에서 `ui-cua`의 `config.enabled`를 `false`로 설정하세요.

**Q: `PROCESS_CHANGED`나 관찰 만료 오류가 나는 이유는 무엇인가요?**  
관찰 후 실행 전 사이에 프로세스가 바뀌었거나 `maxObservationAgeMs`가 지났기 때문입니다. 다시 관찰한 뒤 실행하면 됩니다.

## 생태계 및 상호운용성

`dsh-click`은 PerryLink DSH 플러그인 패밀리의 일원입니다. 전체 목록은 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.

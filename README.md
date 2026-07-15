# module-federation-monorepo

마이크로 프론트엔드 모노레포. **host(shell)** 가 독립 배포되는 **product a/b/c** 를
런타임에 합성합니다. (Module Federation · Vite · React · pnpm workspace · Turborepo)

## 구조

```
.
├─ apps/
│  ├─ host/        # 부모 shell (:3000) — a/b/c remote 를 런타임 로드
│  ├─ product-a/   # remote (:3001) — ./App 노출
│  ├─ product-b/   # remote (:3002) — ./App 노출
│  └─ product-c/   # remote (:3003) — ./App 노출
├─ packages/
│  └─ ui/          # 공유 디자인 시스템 (@mf/ui) — host/remote 모두 사용
├─ pnpm-workspace.yaml
├─ turbo.json
└─ tsconfig.base.json
```

## 핵심 개념

- **독립 배포**: 각 product 는 자기 origin 에서 `remoteEntry.js` 를 서빙합니다.
  product 가 재배포돼도 host 를 다시 빌드할 필요가 없습니다.
- **shared singleton**: `react` / `react-dom` 은 singleton 으로 공유돼 중복 로드와
  hook 충돌을 막습니다 (`apps/*/vite.config.ts` 의 `shared`).
- **공유 코드**: `@mf/ui` 같은 공통 패키지는 워크스페이스로 빌드타임 공유합니다.
- **장애 격리**: host 의 `RemoteSlot` 이 remote 마다 ErrorBoundary + Suspense 로 감싸,
  한 product 로딩 실패가 전체 shell 을 무너뜨리지 않습니다.
- **다국어(i18n) 동기화**: 언어 상태를 `@mf/ui` 의 i18n 스토어(`globalThis` 싱글톤)에
  두어, host 헤더의 언어 스위처가 바뀌면 런타임 경계 너머의 모든 remote 도 함께
  다시 렌더됩니다. `useT(dict)` 로 각 앱이 자기 사전을 붙여 씁니다. (ko/en/ja)

## 아키텍처 (런타임 로딩 흐름)

브라우저는 host(:3000) 만 직접 열고, host 가 각 product 의 `remoteEntry.js` 를
런타임에 fetch 해 컴포넌트를 합성합니다. `react` / `react-dom` 은 공유 스코프에서
한 번만 로드됩니다.

```mermaid
flowchart TD
    Browser["🌐 Browser → http://localhost:3000"]
    Browser --> Host

    subgraph HostApp["host (shell) :3000"]
        Host["App.tsx<br/>lazy(import 'product_x/App')"]
        Slot["RemoteSlot<br/>ErrorBoundary + Suspense"]
        Host --> Slot
    end

    Slot -- "fetch remoteEntry.js" --> A["product-a :3001<br/>exposes ./App"]
    Slot -- "fetch remoteEntry.js" --> B["product-b :3002<br/>exposes ./App"]
    Slot -- "fetch remoteEntry.js" --> C["product-c :3003<br/>exposes ./App"]

    Shared(["shared scope<br/>react · react-dom (singleton)"])
    Host -. provides .-> Shared
    A -. consumes .-> Shared
    B -. consumes .-> Shared
    C -. consumes .-> Shared

    UI["@mf/ui (빌드타임 공유)"]
    A --- UI
    B --- UI
    C --- UI
    Host --- UI
```

- **실선** = 런타임에 HTTP 로 가져오는 federation 경계 (독립 배포 지점)
- **점선** = 공유 의존성 싱글톤 (중복 로드·hook 충돌 방지)
- **`@mf/ui`** = 워크스페이스로 빌드 시점에 번들되는 공통 코드

## 실행

```bash
pnpm install

# 전부 동시에 dev 서버로 띄우기 (host + a/b/c)
pnpm dev
# host:    http://localhost:3000
# product: http://localhost:3001 / 3002 / 3003 (단독 실행도 됨)

# 프로덕션 빌드 / 프리뷰
pnpm build
pnpm preview

pnpm typecheck
```

> dev 모드에서 host 를 열기 전에 a/b/c dev 서버가 떠 있어야 remote 가 로드됩니다.
> `pnpm dev` 는 turbo 로 네 앱을 한 번에 띄웁니다.

## 새 product 추가하기

1. `apps/product-d` 를 기존 remote 복사해 생성 (포트/이름만 변경: `product_d`, `:3004`).
2. host `vite.config.ts` 의 `remotes` 에 `product_d` 엔트리 추가.
3. `apps/host/src/remotes.d.ts` 에 타입 선언 추가 후 host `App.tsx` 에서 `lazy(() => import("product_d/App"))`.

## 환경별 remote 주소

host `vite.config.ts` 의 `remotes[].entry` URL 만 staging/prod 로 바꾸면 됩니다
(환경변수로 주입 권장). host 코드는 그대로입니다.

## 트러블슈팅

| 증상 | 원인 | 해결 |
|------|------|------|
| host 에서 product 가 안 뜨고 `RemoteSlot` 에 빨간 에러 박스 | 해당 remote dev/preview 서버가 안 떠 있음 | 그 product 디렉터리에서 `pnpm dev` (또는 루트에서 `pnpm dev` 로 전부 기동) |
| 콘솔에 `Failed to fetch dynamically imported module .../remoteEntry.js` | remote 주소·포트 불일치 또는 미기동 | host `vite.config.ts` 의 `remotes[].entry` URL 과 실제 포트 확인 |
| CORS 에러 (`No 'Access-Control-Allow-Origin'`) | remote 서버 CORS 비활성 | remote `vite.config.ts` 의 `server.cors`/`preview.cors` 가 `true` 인지 확인 |
| `Port 3001 is already in use` 로 기동 실패 | 포트 점유 (이전 프로세스 잔존 등) | `strictPort: true` 라 자동 변경 안 함 — `lsof -i :3001` 로 찾아 종료하거나 config 의 포트 변경 |
| `Invalid hook call` / React 가 두 번 로드됨 | `react`/`react-dom` 싱글톤 공유 실패 (버전 불일치) | 모든 앱의 react 버전을 동일하게(루트에서 정렬), `shared` 에 `singleton: true` 유지 |
| host 빌드 시 `Cannot find module 'product_x/App'` 타입 에러 | remote 타입 계약 누락 | `apps/host/src/remotes.d.ts` 에 `declare module "product_x/App"` 추가 |
| dev 콘솔에 `ERR_IPC_CHANNEL_CLOSED` 노이즈 | MF dts 타입 생성 워커 | 이 리포는 `dts: false` 로 비활성화함 (타입은 `remotes.d.ts` 로 수기 관리) |
| remote 코드를 고쳐도 host 에 반영 안 됨 | host 가 캐시된 remoteEntry 사용 | remote 가 dev 모드면 자동 반영, preview(빌드본)면 해당 remote `pnpm build` 재실행 |

> 디버깅 팁: 먼저 각 remote 를 단독으로 `http://localhost:3001` 처럼 열어 정상 동작하는지
> 확인한 뒤 host 를 보면, 문제가 remote 자체인지 federation 연결인지 빠르게 가려집니다.

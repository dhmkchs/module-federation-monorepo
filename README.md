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

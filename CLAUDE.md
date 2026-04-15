# STIX Trainer — STIX 2.1 Training Workbench

CTI 분석가 교육용 STIX 2.1 데이터 입력 도구. 외부 리포트를 참고하면서 SDO/SRO/SCO를 직접 생성하고 관계를 맺으며 그래프로 시각화. 케이스별로 객체/릴레이션/그래프를 분리 관리.

## Tech Stack
- **Web**: Next.js 16 (App Router), React 19, TypeScript 5.8, Tailwind CSS 4
- **Graph**: Cytoscape.js
- **State**: React useReducer + Context, localStorage persistence
- **Docker**: Multi-stage build, standalone output, port 3322

## Architecture
```
src/
  app/
    globals.css           # CSS variables + reusable classes (Argus pattern)
    layout.tsx            # Root layout
    page.tsx              # Single-page SPA with view switching
  components/
    app-shell.tsx         # Sidebar: case switcher + nav + stats
    object-creator.tsx    # SDO/SCO forms + Quick Indicator builder
    object-list.tsx       # Object table with filter/search/edit/delete/quick-link
    relationship-builder.tsx  # Relationship + Sighting with smart suggestions
    graph-view.tsx        # Graph controls + legend + detail panel
    graph-canvas.tsx      # Cytoscape.js wrapper
    bundle-export.tsx     # JSON preview, validation, download, import (per-case)
    stix-form.tsx         # Schema-driven dynamic form renderer
  hooks/
    use-stix-store.ts     # Central state with Case management
  lib/
    stix-schemas.ts       # 31 STIX type schemas (fields, types, vocabs)
    stix-constants.ts     # Open vocabularies, relationship types, colors
    stix-id.ts            # STIX ID generation ({type}--{uuidv4})
    stix-validation.ts    # Bundle validation
    bundle.ts             # STIX 2.1 Bundle serialization + parsing
```

## Key Patterns
- **Case management**: Objects tagged with `_caseId`, filtered by `activeCaseId`. All views (list, graph, export) are case-scoped. `_caseId` stripped on export.
- **Schema-driven forms**: `stix-schemas.ts` defines fields per type → `stix-form.tsx` renders dynamically
- **Quick Indicator**: 9 templates (IPv4, IPv6, domain, URL, email, SHA-256, SHA-1, MD5, filename) auto-generate STIX patterns + optional SCO
- **Smart relationship suggestions**: `suggestRelTypes(sourceType, targetType)` returns contextual relationship types
- **Quick-link flow**: Object list → GitBranch button → pre-fills source in relationship builder
- **Single page**: No routing, view switching via React state
- **Client-only**: All data in localStorage (`stix-trainer-v2` key), v1 migration supported
- **Graph**: Argus-style Cytoscape pattern (destroy/recreate on data change)

## Local Dev
```bash
npm install
npm run dev    # http://localhost:3322

# Docker
docker compose up -d
```

## STIX 2.1 Coverage
- **SDO**: 19 types (attack-pattern through vulnerability)
- **SRO**: relationship, sighting
- **SCO**: 10 types (artifact, autonomous-system, domain-name, email-addr, file, ipv4-addr, ipv6-addr, network-traffic, process, url)
- **Relationship types**: 30 predefined types

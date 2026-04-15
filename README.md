# STIX Trainer

CTI 분석가 교육용 STIX 2.1 데이터 입력 도구. 외부 리포트를 참고하면서 SDO/SRO/SCO를 직접 생성하고, 관계를 맺으며, 그래프로 시각화하는 훈련용 워크벤치.

## Features

- **31 STIX 타입 지원** — 19 SDO, 2 SRO, 10 SCO를 스키마 기반 동적 폼으로 생성
- **Quick Indicator** — IPv4, Domain, SHA-256 등 9개 템플릿으로 Indicator + SCO 즉시 생성
- **Relationship Builder** — source/target 타입 기반 관계 추천, 원클릭 연결
- **Graph Visualization** — Cytoscape.js 기반 그래프, 4가지 레이아웃, 타입별 색상/모양
- **Case Management** — 케이스별 객체/릴레이션/그래프 분리 관리
- **Bundle Export/Import** — STIX 2.1 Bundle JSON 다운로드, 클립보드 복사, 유효성 검증

## Tech Stack

Next.js 16 | React 19 | TypeScript | Cytoscape.js | localStorage

## Getting Started

### Local

```bash
npm install
npm run dev
```

http://localhost:3322 에서 접속.

### Docker

```bash
docker compose up -d
```

http://localhost:3322 에서 접속.

이미지만 빌드하려면:

```bash
docker build -t stix-trainer .
docker run -p 3322:3322 stix-trainer
```

## STIX 2.1 Coverage

| Category | Types |
|----------|-------|
| **SDO** | attack-pattern, campaign, course-of-action, grouping, identity, incident, indicator, infrastructure, intrusion-set, location, malware, malware-analysis, note, observed-data, opinion, report, threat-actor, tool, vulnerability |
| **SRO** | relationship, sighting |
| **SCO** | artifact, autonomous-system, domain-name, email-addr, file, ipv4-addr, ipv6-addr, network-traffic, process, url |
| **Relationship Types** | uses, targets, attributed-to, indicates, mitigates, delivers, drops, has, hosts, owns, based-on, beacons-to, communicates-with, compromises, controls, consists-of, exploits, investigates, located-at, originates-from, characterizes, variant-of, related-to, derived-from, duplicate-of, remediates + 4 more |

# ATS Account Intelligence Agent System Architecture

## Scope and Constraints

본 문서는 승인된 PRD를 기반으로 ATS Account Intelligence Agent의 전체 시스템 아키텍처를 정의한다.

기술 제약:
- Frontend: Next.js + TypeScript
- Backend: Azure Functions
- Data: Azure Cosmos DB
- AI: Azure OpenAI
- Authentication: Microsoft Entra ID

비기능 목표:
- p95 분석 응답 30초 이내
- 월 가용성 99.9%
- 추론 결과의 출처 추적 가능성

## 1. Component Diagram

```mermaid
flowchart TB
    U[User: ATS / Sales Specialist / AE]
    EID[Microsoft Entra ID]

    subgraph FE[Frontend Layer]
      WEB[Next.js Web App TypeScript]
      BFF[Next.js API Routes BFF]
    end

    subgraph BE[Backend Layer Azure Functions]
      APIM[Azure API Management]
      ORCH[Intelligence Orchestrator Function]
      NEWS[News Ingestion Function]
      SUMM[AI Initiative Summarizer Function]
      TALK[Executive Talking Points Function]
      OPP[MS Opportunity Recommender Function]
      EXP[PowerPoint Outline Export Function]
      JOB[Durable Functions Orchestration]
    end

    subgraph AI[AI Layer]
      AOAI[Azure OpenAI GPT Model]
      EMB[Azure OpenAI Embeddings]
    end

    subgraph DATA[Data Layer]
      COSMOS[(Azure Cosmos DB)]
      BLOB[(Azure Blob Storage Optional Cache/Artifacts)]
      KV[Azure Key Vault]
    end

    subgraph OBS[Observability]
      APPINS[Application Insights]
      LOG[Azure Monitor / Log Analytics]
    end

    U --> WEB
    WEB --> EID
    WEB --> BFF
    BFF --> APIM

    APIM --> ORCH
    ORCH --> JOB
    JOB --> NEWS
    JOB --> SUMM
    JOB --> TALK
    JOB --> OPP
    JOB --> EXP

    NEWS --> COSMOS
    SUMM --> AOAI
    TALK --> AOAI
    OPP --> AOAI
    OPP --> EMB

    ORCH --> COSMOS
    EXP --> COSMOS
    EXP --> BLOB

    ORCH --> KV
    SUMM --> KV
    TALK --> KV
    OPP --> KV

    APIM --> APPINS
    ORCH --> APPINS
    NEWS --> APPINS
    SUMM --> APPINS
    TALK --> APPINS
    OPP --> APPINS
    EXP --> APPINS
    APPINS --> LOG
```

### Component Responsibilities
- Next.js Web App: 사용자 인터랙션, 대시보드, 결과 검토/편집, Export 트리거
- Next.js BFF: 프론트엔드 친화 API 집계, 토큰 전달 최소화, 응답 shape 표준화
- API Management: 라우팅, 인증 검증, 스로틀링, API 버전 관리
- Intelligence Orchestrator Function: 계정 분석 트랜잭션 제어, 단계별 파이프라인 실행
- News Ingestion Function: 뉴스 소스 수집, 중복 제거, 신뢰도 점수화
- Summarizer/TalkingPoints/Recommender Functions: Azure OpenAI 기반 인사이트 생성
- Export Function: PowerPoint Outline 스키마 생성, 다운로드 가능한 아티팩트 생성
- Cosmos DB: 계정 프로파일, 원문, 요약, 추천, 실행 이력 저장

## 2. API Design

기본 원칙:
- REST + 비동기 작업 패턴
- 모든 엔드포인트는 Entra ID Bearer 토큰 필요
- 장시간 처리 API는 Job 리소스로 분리

### 2.1 API Surface

Base Path: /api/v1

1) Account and Analysis
- POST /accounts/resolve
  - 목적: 회사명/도메인 입력을 canonical account로 정규화
  - Request: companyName, domain, ticker(optional)
  - Response: accountId, normalizedName, confidence

- POST /accounts/{accountId}/analyses
  - 목적: 계정 분석 작업 생성
  - Request: personaTargets[], refreshMode, includeExportPreview
  - Response: analysisId, jobId, statusUrl

- GET /analyses/{analysisId}
  - 목적: 통합 분석 결과 조회
  - Response: news[], aiInitiatives[], talkingPoints{}, opportunities[], exportPreview

- GET /jobs/{jobId}
  - 목적: 비동기 작업 상태 조회
  - Response: status, progress, startedAt, completedAt, error(optional)

2) News
- GET /accounts/{accountId}/news?since=ISO8601&limit=20
  - Response: 기사 목록(제목, 요약, 출처, 게시일, 영향도, dedupeClusterId)

3) AI Initiatives
- GET /analyses/{analysisId}/initiatives
  - Response: initiativeId, category, summary, evidenceLinks[], confidence

4) Talking Points
- GET /analyses/{analysisId}/talking-points?persona=CIO
  - Response: opening, strategicQuestions[], valueHypotheses[], riskQuestions[]

- PATCH /analyses/{analysisId}/talking-points?persona=CIO
  - 목적: 사용자 편집본 저장
  - Request: edited fields
  - Response: updatedAt, editor

5) Opportunities
- GET /analyses/{analysisId}/opportunities
  - Response: opportunityId, msSolution, priorityScore, rationale, nextAction

6) Export
- POST /analyses/{analysisId}/exports/ppt-outline
  - 목적: PPT outline 생성
  - Request: format(json|markdown), includeReferences(true|false)
  - Response: exportId, downloadUrl, checksum

- GET /exports/{exportId}
  - 목적: export 결과 조회

### 2.2 Error Model
- 표준 에러 객체: code, message, correlationId, details
- 주요 코드:
  - AUTH_UNAUTHORIZED
  - AUTH_FORBIDDEN
  - INPUT_VALIDATION_FAILED
  - AOAI_RATE_LIMITED
  - NEWS_SOURCE_UNAVAILABLE
  - ANALYSIS_TIMEOUT

### 2.3 Versioning and Compatibility
- URI 버저닝: /v1
- breaking change는 v2에서만 허용
- 분석 결과 스키마는 schemaVersion 필드로 함께 반환

## 3. Database Schema (Azure Cosmos DB)

DB Name: ats-account-intelligence

Container 전략:
- 읽기/쓰기 패턴과 TTL 정책에 따라 분리
- hot partition 회피를 위해 복합 파티션 키 사용

### 3.1 Containers

1) accounts
- Partition Key: /tenantId
- id: accountId
- 필드:
  - tenantId
  - accountId
  - name
  - domain
  - ticker
  - industry
  - createdAt
  - updatedAt

2) newsItems
- Partition Key: /accountKey (tenantId#accountId)
- id: newsId
- 필드:
  - tenantId
  - accountId
  - accountKey
  - title
  - url
  - sourceName
  - publishedAt
  - ingestedAt
  - impactScore
  - qualityScore
  - dedupeClusterId
  - rawSnippet
  - tags[]

3) analyses
- Partition Key: /analysisKey (tenantId#analysisId)
- id: analysisId
- 필드:
  - tenantId
  - accountId
  - analysisId
  - status
  - startedAt
  - completedAt
  - requestedBy
  - schemaVersion
  - summary

4) initiatives
- Partition Key: /analysisKey
- id: initiativeId
- 필드:
  - tenantId
  - analysisId
  - category
  - title
  - summary
  - evidenceLinks[]
  - confidence

5) talkingPoints
- Partition Key: /analysisPersonaKey (tenantId#analysisId#persona)
- id: talkingPointId
- 필드:
  - tenantId
  - analysisId
  - persona
  - opening
  - strategicQuestions[]
  - valueHypotheses[]
  - riskQuestions[]
  - editedBy
  - editedAt

6) opportunities
- Partition Key: /analysisKey
- id: opportunityId
- 필드:
  - tenantId
  - analysisId
  - msSolution
  - priorityScore
  - fitScore
  - urgencyScore
  - impactScore
  - rationale
  - nextAction

7) exports
- Partition Key: /tenantId
- id: exportId
- 필드:
  - tenantId
  - analysisId
  - format
  - downloadUrl
  - checksum
  - createdAt
  - expiresAt

8) auditLogs
- Partition Key: /tenantId
- id: auditId
- 필드:
  - tenantId
  - actorId
  - action
  - resourceType
  - resourceId
  - timestamp
  - correlationId

### 3.2 Indexing and Retention
- newsItems: publishedAt, sourceName, impactScore 복합 인덱스
- opportunities: priorityScore 내림차순 쿼리 인덱스
- exports: TTL 30일
- auditLogs: 최소 1년 보관 정책

## 4. Security Design

### 4.1 Identity and Access
- IdP: Microsoft Entra ID
- 인증 흐름: OIDC Authorization Code + PKCE
- 토큰 검증: API Management에서 audience, issuer, signature 검사
- 권한 모델: RBAC + 테넌트 스코프
  - ATS: 전체 분석 실행/편집/내보내기
  - Sales Specialist: 분석 조회/기회 편집
  - Account Executive: 조회 중심 + talking points 편집

### 4.2 Data Protection
- 저장 데이터 암호화: Cosmos DB 기본 암호화 + 고객관리키 선택 가능
- 전송 데이터 암호화: TLS 1.2+
- 비밀관리: Azure Key Vault, Managed Identity로 함수에서 참조
- PII 최소화: 계정 인텔리전스에 불필요한 개인식별정보 미저장

### 4.3 Application Security Controls
- APIM rate limit, quota, JWT validate 정책 적용
- 입력 검증 및 프롬프트 인젝션 방어 규칙
- LLM 출력 가드레일:
  - 출처 없는 주장 필터링
  - 금지 주제/민감 정보 마스킹
  - confidence threshold 미달시 인간 검토 플래그
- 감사추적:
  - 누가 어떤 분석/내보내기를 실행했는지 auditLogs 저장
  - correlationId로 end-to-end 추적

### 4.4 Network Security
- Azure Functions, Cosmos DB, OpenAI에 Private Endpoint 적용
- Function App VNet Integration
- egress 제한 + 허용된 뉴스 소스 도메인만 outbound 허용
- DDoS Standard 및 WAF(Front Door/Application Gateway) 적용 가능

### 4.5 Threat Model Summary
- 주요 위협:
  - 토큰 탈취
  - 프롬프트 인젝션
  - 데이터 유출
  - 과도한 API 호출
- 완화:
  - 짧은 토큰 수명, 조건부 접근
  - 입력 정규화 + 출력 가드레일
  - Private Link + RBAC 최소권한
  - APIM 스로틀링/쿼터

## 5. Deployment Architecture

```mermaid
flowchart TB
    subgraph INTERNET[Internet]
      USER[Enterprise Users]
    end

    subgraph EDGE[Edge]
      FD[Azure Front Door + WAF]
    end

    subgraph APP[Application Subscription]
      NEXT[Next.js App on Azure Static Web Apps or App Service]
      APIM[Azure API Management]
      FUNC[Azure Functions Premium Plan]
      DUR[Durable Functions Task Hub]
    end

    subgraph DATA[Data Subscription]
      COSMOS[Azure Cosmos DB Multi-Region]
      BLOB[Azure Blob Storage]
      KV[Azure Key Vault]
    end

    subgraph AI[AI Subscription]
      AOAI[Azure OpenAI Regional Deployment]
    end

    subgraph OPS[Operations]
      APPINS[Application Insights]
      MON[Azure Monitor + Alerts]
      SIEM[Microsoft Sentinel Optional]
    end

    USER --> FD --> NEXT
    NEXT --> APIM --> FUNC
    FUNC --> DUR
    FUNC --> COSMOS
    FUNC --> BLOB
    FUNC --> AOAI
    FUNC --> KV

    NEXT --> APPINS
    APIM --> APPINS
    FUNC --> APPINS
    APPINS --> MON
    MON --> SIEM
```

### 5.1 Environment Topology
- 환경 분리: dev / test / prod 구독 또는 리소스 그룹 분리
- 배포 단위:
  - Frontend: Next.js 빌드 아티팩트
  - Backend: Function App 패키지
  - Infra: Bicep 또는 Terraform
- 배포 전략:
  - Functions: 슬롯 배포 + 점진 트래픽 전환
  - Frontend: Blue-Green 또는 Preview 환경 검증 후 프로덕션 반영

### 5.2 High Availability and DR
- Cosmos DB 다중 리전 복제, 자동 failover
- Function App 다중 가용영역 배포
- Front Door 헬스체크 기반 라우팅
- RTO/RPO 목표:
  - RTO 1시간 이내
  - RPO 15분 이내

### 5.3 CI/CD and Governance
- 파이프라인 단계:
  1. 정적 분석 및 취약점 스캔
  2. 인프라 정책 검사(보안 기준)
  3. 배포 전 통합 테스트
  4. 단계적 배포 및 모니터링 게이트
- 정책:
  - 리소스 태깅 강제
  - 진단 로그 강제
  - Public Network Access 제한 정책

## Appendix: Operational SLOs
- API 성공률: 99.9%/월
- 분석 완료 p95: 30초 이내
- Export 생성 p95: 10초 이내
- AOAI 실패 시 재시도: 지수 백오프 최대 3회

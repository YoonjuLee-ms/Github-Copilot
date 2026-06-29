# ATS Account Intelligence Agent PRD

## 1. Product Vision

### 1.1 Vision Statement
ATS Account Intelligence Agent는 Microsoft ATS 및 영업 조직이 고객 계정에 대한 최신 인사이트를 빠르게 확보하고, 경영진 대화에 바로 활용 가능한 메시지를 생성하며, Microsoft 솔루션 기회를 체계적으로 발굴하도록 돕는 AI 기반 계정 준비 어시스턴트이다.

### 1.2 Problem Statement
현재 영업 담당자는 고객 미팅 준비를 위해 다수의 뉴스/리포트를 수작업으로 조사하고, AI 전략과 연결된 비즈니스 기회를 정리하며, 발표 자료 초안을 별도로 작성해야 한다. 이 과정은 시간이 많이 들고 결과 품질 편차가 크다.

### 1.3 Target Users
- Microsoft ATS
- Sales Specialist
- Account Executive

### 1.4 Product Goals
1. 미팅 준비 시간 60% 단축
2. 고객 AI 이니셔티브 파악 정확도 향상
3. 경영진 레벨 미팅 메시지 일관성 향상
4. Microsoft 솔루션 매핑 기회 발굴률 향상
5. PowerPoint 초안 생성까지의 리드타임 최소화

### 1.5 Non-Goals (v1)
- 완전 자동 제안서 디자인 생성
- CRM 전체 워크플로우 대체
- 법률/컴플라이언스 검토 자동 승인

### 1.6 Success Metrics
- Time to Brief (평균 계정 브리핑 준비 시간)
- Export-to-PPT 활용률
- 제안된 Opportunity 중 영업 수용률
- 사용자 만족도 (CSAT)
- 주간 활성 사용자 비율

## 2. Scope and Core Capabilities

### 2.1 In Scope (Requested Features)
1. Search latest customer news
2. Summarize AI initiatives
3. Generate executive talking points
4. Suggest Microsoft opportunities
5. Export to PowerPoint outline

### 2.2 Capability Details

#### A. Search Latest Customer News
- 입력: 회사명, 도메인, 티커, 산업군
- 처리: 신뢰 소스 기반 최근 뉴스/공시/보도자료 수집
- 출력: 최근성, 영향도 기준 정렬된 뉴스 카드
- 품질 가드레일: 출처 링크 필수, 발행일 표시, 중복 제거

#### B. Summarize AI Initiatives
- 뉴스/리포트에서 AI 관련 투자, 파트너십, 제품 발표, 조직 변화 추출
- 이니셔티브 유형 분류: 생성형 AI, 데이터 플랫폼, 자동화, 보안/거버넌스
- 요약 형식: 핵심 포인트 3~7개 + 근거 링크

#### C. Generate Executive Talking Points
- 대상 페르소나별 메시지 생성: CIO, CTO, CDO, 사업부 리더
- 산출물: 오프닝, 전략 질문, 가치 가설, 리스크 확인 질문
- 톤: Executive-ready, 짧고 명확한 문장

#### D. Suggest Microsoft Opportunities
- 추출된 AI 이니셔티브를 Microsoft 솔루션 맵에 매핑
- 예시 매핑: Azure OpenAI, Fabric, Copilot, Dynamics 365, Security
- 출력: 기회 우선순위, 예상 비즈니스 가치, 다음 액션

#### E. Export to PowerPoint Outline
- PPT 본문 생성이 아닌 슬라이드 아웃라인 생성
- 기본 섹션:
  1. Account Snapshot
  2. Latest News Highlights
  3. AI Initiative Summary
  4. Executive Talking Points
  5. Microsoft Opportunities
  6. Next Steps
- 출력 포맷: 제목/핵심 불릿/근거 링크

## 3. User Stories

### 3.1 Microsoft ATS
- As a Microsoft ATS, I want to pull latest account news in one click so that I can prepare for meetings faster.
- As a Microsoft ATS, I want AI initiative summaries with sources so that I can trust and reuse them in internal prep.
- As a Microsoft ATS, I want PowerPoint-ready outlines so that I can reduce manual slide drafting.

### 3.2 Sales Specialist
- As a Sales Specialist, I want initiative-to-solution mapping so that I can identify relevant Microsoft offerings quickly.
- As a Sales Specialist, I want prioritized opportunities with rationale so that I can focus on high-impact plays.
- As a Sales Specialist, I want persona-specific talking points so that I can engage technical and business stakeholders effectively.

### 3.3 Account Executive
- As an Account Executive, I want executive-level talking points so that I can run strategic customer conversations.
- As an Account Executive, I want concise account briefs before QBR/customer calls so that I can align internal teams.
- As an Account Executive, I want clear next actions from the analysis so that I can move opportunities to pipeline.

## 4. UX and UI Wireframe

### 4.1 Primary User Flow
1. 사용자 로그인
2. 계정 검색 또는 신규 계정 입력
3. Analyze 실행
4. News / AI Summary / Talking Points / Opportunities 탭 확인
5. Export to PowerPoint Outline 클릭

### 4.2 Information Architecture
- Global Navigation
  - Home
  - Accounts
  - Insights History
  - Settings
- Account Workspace
  - Header: Account Name, Industry, Last Updated
  - Main Tabs: News, AI Initiatives, Talking Points, Opportunities, Export

### 4.3 Low-Fidelity Wireframe (Text)

```text
+--------------------------------------------------------------------------------+
| ATS Account Intelligence Agent                                 [User] [Settings]|
+--------------------------------------------------------------------------------+
| Search Account: [ Contoso Ltd.________________ ] [Analyze] [Recent Accounts v] |
+--------------------------------------------------------------------------------+
| Account: Contoso Ltd.    Industry: Retail    Last Updated: 2026-06-29 10:20    |
+--------------------------------------------------------------------------------+
| Tabs: [News] [AI Initiatives] [Talking Points] [Opportunities] [Export]        |
+--------------------------------------------------------------------------------+
| NEWS TAB                                                                        |
| - Headline 1 (Source, Date, Impact)                                             |
| - Headline 2 (Source, Date, Impact)                                             |
| - Headline 3 (Source, Date, Impact)                                             |
+--------------------------------------------------------------------------------+
| AI INITIATIVES TAB                                                               |
| - Initiative: GenAI Customer Service Rollout                                    |
|   Summary: ...                                                                   |
|   Evidence: link1, link2                                                         |
+--------------------------------------------------------------------------------+
| TALKING POINTS TAB                                                               |
| Persona: [CIO v]                                                                 |
| - Opening statement                                                              |
| - Strategic question                                                             |
| - Value hypothesis                                                               |
+--------------------------------------------------------------------------------+
| OPPORTUNITIES TAB                                                                |
| 1) Azure OpenAI + Fabric | Priority: High | Next Step: Workshop                 |
| 2) Security Copilot      | Priority: Med  | Next Step: Security Assessment       |
+--------------------------------------------------------------------------------+
| EXPORT TAB                                                                       |
| [Generate PPT Outline]  [Copy to Clipboard]  [Download .pptx-outline.json]      |
+--------------------------------------------------------------------------------+
```

### 4.4 UX Requirements
- 첫 결과 표시 시간 목표: 20초 이내
- 모든 요약/제안 항목에 출처 링크 제공
- 편집 가능한 결과 카드(수정 후 Export)
- 내보내기 전 미리보기 제공

## 5. Functional Requirements

### FR-1 Account Input and Validation
- 회사명/도메인 입력 검증
- 중복 계정 매칭

### FR-2 News Retrieval Engine
- 최근성 기반 뉴스 수집
- 소스 품질 점수 기반 필터링
- 중복 기사 클러스터링

### FR-3 AI Initiative Extraction and Summarization
- AI 키워드/개체 인식
- 이니셔티브 분류 및 요약 생성
- 근거 문장과 링크 연결

### FR-4 Talking Point Generator
- 페르소나 선택형 메시지 생성
- 질문/가설/콜투액션 형식 보장

### FR-5 Opportunity Recommender
- 이니셔티브-솔루션 매핑 규칙 + LLM 제안
- 우선순위 점수 계산 (적합도, 긴급도, 파급도)

### FR-6 PowerPoint Outline Export
- 표준 아웃라인 스키마 생성
- .json/.md/클립보드 복사 지원

## 6. Non-Functional Requirements

- Security: Entra ID 기반 인증, 역할 기반 접근 제어
- Compliance: 데이터 출처 및 생성 근거 추적 가능
- Performance: 계정 분석 응답 p95 30초 이내
- Availability: 월간 99.9% 목표
- Observability: 검색 실패율, 요약 오류율, 추천 수용률 모니터링

## 7. Technical Architecture

### 7.1 High-Level Architecture

```mermaid
flowchart LR
    U[User: ATS / Sales Specialist / AE] --> FE[Web App UI]
    FE --> API[API Gateway]

    API --> ORCH[Intelligence Orchestrator]

    ORCH --> NEWS[News Connector Service]
    ORCH --> SUMM[AI Initiative Summarizer]
    ORCH --> TALK[Talking Points Generator]
    ORCH --> OPP[Microsoft Opportunity Recommender]
    ORCH --> EXP[Export Service]

    NEWS --> EXT[External News Sources]

    SUMM --> LLM[Azure OpenAI]
    TALK --> LLM
    OPP --> LLM

    ORCH --> DB[(Account Intelligence Store)]
    ORCH --> CACHE[(Cache)]

    EXP --> OUT[PPT Outline JSON/Markdown]
```

### 7.2 Component Responsibilities
- Web App UI: 계정 입력, 결과 확인, 편집, Export
- API Gateway: 인증/권한, 요청 라우팅, 레이트 리밋
- Intelligence Orchestrator: 파이프라인 실행 및 결과 결합
- News Connector Service: 외부 뉴스 수집 및 정규화
- Summarizer/Generator/Recommender: LLM 기반 인사이트 생성
- Export Service: 슬라이드 아웃라인 스키마 생성
- Account Intelligence Store: 분석 결과, 히스토리, 피드백 저장

### 7.3 Data Flow
1. 사용자 계정 입력
2. 뉴스 수집 및 전처리
3. AI 이니셔티브 추출 및 요약
4. 페르소나별 토킹 포인트 생성
5. Microsoft 기회 추천
6. 통합 결과 렌더링 및 Export

### 7.4 Suggested Technology Stack
- Frontend: React + TypeScript
- Backend: Python FastAPI 또는 Node.js
- AI: Azure OpenAI (요약/생성/추천)
- Storage: Azure SQL 또는 Cosmos DB
- Search/Index: Azure AI Search (선택)
- Auth: Microsoft Entra ID
- Monitoring: Application Insights

## 8. Risks and Mitigations

- 리스크: 환각 또는 부정확한 요약
  - 대응: 출처 강제 표기, 근거 없는 문장 차단 규칙
- 리스크: 뉴스 소스 품질 편차
  - 대응: 허용 소스 화이트리스트 + 품질 점수
- 리스크: 제안 편향 또는 과도한 솔루션 푸시
  - 대응: 추천 근거 노출 및 사용자 승인 중심 UX

## 9. Release Plan

### Phase 1 (MVP)
- 뉴스 검색
- AI 이니셔티브 요약
- 기본 토킹 포인트
- PPT 아웃라인 내보내기

### Phase 2
- Opportunity 추천 고도화
- 사용자 피드백 기반 개인화
- CRM 연동

## 10. Open Questions

- 고객 데이터 소스 정책(허용/금지 사이트) 확정 필요
- Opportunity 점수 계산식의 비즈니스 가중치 확정 필요
- Export 결과를 실제 .pptx 생성까지 확장할지 여부 결정 필요

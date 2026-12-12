import Link from "next/link";
import { RouteIcon } from "lucide-react";
import { ReferencePage } from "@/components/reference-page";
import { getStudyMetadata, getStudyPage } from "@/lib/study-pages";

export const metadata = getStudyMetadata("/genai-roadmap");

const stages = [
  ["Python과 백엔드", "/backend/fastapi",
    "질문을 받고 응답을 순차적으로 보내는 API부터 만듭니다. 입력 검증과 사용자별 접근 범위를 모델 호출 전에 결정합니다.",
    "같은 요청이 두 번 왔을 때 비용이 두 번 발생하지 않도록 멱등 키를 어디서 확인할지 설명해 보세요.",
    "Python 기초|uv와 가상환경|async·await 비동기 처리|Pydantic 입력 검증|SQL 조회|PostgreSQL 저장소|REST API와 JSON|FastAPI 라우팅|SSE 응답 스트리밍|Git과 GitHub|Docker 실행 환경|Linux와 터미널|행 수준 보안(RLS)|인증·할당량·호출 제한|멱등 키"],
  ["LLM의 작동 원리", "/llm-handbook",
    "문장을 토큰으로 나눈 뒤 문맥을 반영해 다음 토큰의 점수를 계산합니다. 온도는 이 점수를 확률로 바꿀 때 분포의 뾰족한 정도를 조절합니다.",
    "위 실습에서 온도만 바꾸고 가장 높은 점수의 후보가 받는 확률을 비교하세요.",
    "다음 토큰 예측|토큰화|인도계 언어의 토큰 비용|임베딩 벡터|코사인 유사도|독립 인코딩과 쌍 인코딩|셀프 어텐션|트랜스포머|키·값 캐시(KV cache)|전문가 혼합 모델(MoE)|온도(temperature)|Top-p와 Top-k 표본 추출|SFT·RLHF·DPO 학습|환각과 사실 오류|정밀도와 재현율"],
  ["모델 API와 컨텍스트", "/llm-app-structure",
    "한 번의 호출에 지시문, 검색 자료, 대화 이력과 출력 형식을 넣습니다. 입력이 길어지면 필요한 근거가 잘리지 않도록 예산을 나눕니다.",
    "이전 대화와 검색 결과가 모두 길 때 무엇을 요약하고 무엇을 그대로 남길지 정해 보세요.",
    "OpenAI SDK|Claude SDK|응답 스트리밍|구조화된 출력|도구 호출|재시도와 대기 시간 증가|프롬프트 캐시|토큰 단가 계산|LiteLLM 대체 경로|Ollama 로컬 실행|프롬프트와 소수 예시|컨텍스트 설계|토큰 예산|긴 입력 중간의 정보 누락|대화 메모리"],
  ["RAG · 문서 검색과 생성", "/rag/project-structure",
    "문서를 검색 가능한 조각으로 저장하고 질문과 가까운 자료를 찾아 답변에 넣습니다. 오답이 나오면 필요한 문서가 후보에 있었는지부터 봅니다.",
    "사내 규정 질문에서 근거가 검색되지 않은 경우와 검색됐지만 답변이 틀린 경우를 따로 기록해 보세요.",
    "PyMuPDF로 PDF 읽기|스캔 문서 OCR|청크 분할|문맥을 더한 검색|임베딩 모델|pgvector와 HNSW 색인|색인 최신성|BM25 키워드 검색|혼합 검색과 RRF 순위 결합|교차 인코더 재정렬|사용자별 접근 필터|힌디어·힌글리시 검색|질문 재작성과 HyDE|근거 기반 답변과 거절|LangChain·LlamaIndex"],
  ["AI 에이전트", "/ai-agent-lab",
    "다음 행동을 선택하고 도구 결과를 관찰하는 반복 구조입니다. 종료 조건과 재개 지점을 정해야 실패한 작업을 안전하게 이어갈 수 있습니다.",
    "외부 작업은 성공했지만 응답만 사라졌다면 재시도 전에 어떤 기록을 확인해야 할까요?",
    "에이전트와 고정 워크플로|판단·실행 반복|도구 계약 설계|필요한 도구만 로딩|병렬 도구 호출|단계·비용 한도|실패 유형|오류 누적|신뢰성 제어|단계별 로그|체크포인트와 재개|사람의 개입|에이전트 분리 기준|LangGraph|PostgreSQL 체크포인트 저장"],
  ["계획과 다중 에이전트", "/ai-agent-patterns",
    "작업을 나눌 때는 결과를 합치는 책임자와 전달할 상태를 정합니다. 독립 작업은 병렬로 진행하고 선행 결과가 필요한 작업은 기다립니다.",
    "동일한 과제를 여러 번 실행한 뒤 한 번이라도 성공한 비율과 모든 시도에서 성공한 비율을 구분하세요.",
    "자율성 수준|행동별 승인|게이트·라우터·투표|구조화된 계획|방향성 비순환 그래프(DAG) 실행|재계획|자기 검토|평가자와 개선자|장시간 작업|진행 파일과 메모리|관리자 방식과 인계 방식|병렬 결과 병합|인계 시 권한 유지|재개 시 중복 방지|반복 모두 성공하는 pass^k"],
  ["MCP · 도구 연결", "/agent-rag-mcp",
    "호스트 안의 클라이언트가 서버와 연결해 제공 기능을 확인합니다. 도구의 입력 규격과 실제 사용자의 권한은 각각 확인해야 합니다.",
    "두 조직에서 같은 검색 도구를 쓸 때 서버가 접근 가능한 문서 범위를 어떻게 결정할지 적어 보세요.",
    "N×M 연결 문제|호스트·클라이언트·서버|실행 도구(Tools)|읽기 자료(Resources)|프롬프트 템플릿|표준 입출력 전송|Streamable HTTP|OAuth와 토큰 검증|MCP 서버 구현|에이전트의 MCP 클라이언트|조직별 범위 제한|사용 목적별 도구 설계|원격 서버|버전 관리와 배포|도구 설명 오염 위험"],
  ["평가와 관측", "/observability",
    "기준 질문과 기대 근거를 먼저 정하고 같은 조건에서 변경 전후를 비교합니다. 요청 추적 기록을 따라 검색과 생성 중 어느 단계가 느린지도 확인합니다.",
    "정답 문서가 검색됐는지와 답변이 그 문서에 충실한지를 별도 항목으로 채점해 보세요.",
    "기준 평가 데이터셋|규칙 기반 채점|LLM 평가자|평가 편향|평가 기준 보정|사람의 정답 표기|통계적 유의성 검정|근거 충실도와 재현율|CI 자동 평가|OpenTelemetry 추적|Arize Phoenix|Ragas|DeepEval|promptfoo|실험 이력 관리"],
  ["보안과 가드레일", "/agent-rag-mcp",
    "검색 문서 안의 지시문은 외부 데이터로 취급합니다. 모델이 행동을 제안하더라도 실행 권한은 서버에서 검증하고 추적 기록의 개인정보도 제한합니다.",
    "문서를 읽는 도구와 외부로 전송하는 도구에 각각 필요한 권한과 승인 단계를 적어 보세요.",
    "OWASP LLM 주요 위험|프롬프트 주입|문서 경유 간접 주입|민감정보·외부 입력·외부 전송의 결합 위험|도구 조합 위험|과도한 실행 권한|최소 권한|격리와 외부 통신 제한|사람의 승인 단계|두 모델의 역할 분리|추적 기록의 개인정보|Presidio 정보 탐지|레드팀 평가|공격 성공률 지표|인도 개인정보보호법(DPDP Act 2023)"],
  ["미세 조정·서빙·클라우드", "/genai-project-structure",
    "모델을 더 학습시키기 전에 현재 방식의 품질과 비용을 측정합니다. 최신 사실이 빠진 문제인지, 출력 형식이 일관되지 않은 문제인지에 따라 개선 방법이 달라집니다.",
    "같은 질문 집합으로 품질, 첫 토큰 대기 시간, 전체 지연, 요청당 비용을 비교하는 표를 설계해 보세요.",
    "미세 조정 판단 기준|LoRA와 QLoRA|효율적 매개변수 학습(PEFT)|TRL 학습 도구|DPO와 GRPO|기준 모델과 비교|입력 처리와 토큰 생성|양자화|KV 캐시 페이징|vLLM 서빙|p95와 부하 시험|자체 호스팅과 외부 API|의미 기반 캐시의 오답 위험|Azure AI Foundry|Azure AI Search"],
];

export default function Page() {
  return <ReferencePage pageHref="/genai-roadmap" label="GenAI · 10단계 학습 지도" icon={RouteIcon}
    colorClass="bg-sky-50/70 dark:bg-sky-950/20"
    description="사내 문서에 답하는 앱을 만든다고 가정하고, API 기초부터 검색·에이전트·평가·운영까지 150개 개념을 10단계로 살펴봅니다. 각 단계를 펼치면 연습 과제와 관련 실습이 있습니다.">
    <section className="rounded-lg border bg-card p-5 text-sm leading-7">
      <h2 className="text-lg font-semibold">2단계 미리 해 보기 · 온도가 확률에 미치는 영향</h2>
      <p className="mt-2">위 패널의 logits는 다음 토큰 후보 세 개의 점수입니다. [2, 1, 0]을 유지하고 temperature를 0.5 → 1 → 2로 바꾸면 probabilities의 첫 값이 약 87% → 67% → 51%로 낮아집니다. 순서는 그대로이고 후보별 확률의 차이가 줄어듭니다.</p>
      <p className="mt-2">0을 넣으면 HTTP 400입니다. 이 실습은 확률 변환까지만 수행합니다. 아래 과제는 학습 제안이며 각 링크에서 실행할 수 있는 범위는 해당 페이지에 표시합니다.</p>
    </section>
    {stages.map(([title, href, summary, task, concepts], index) =>
      <details key={title} open={index === 0} className="min-w-0 rounded-lg border bg-card p-4 [overflow-wrap:anywhere]">
        <summary className="cursor-pointer font-semibold">{String(index + 1).padStart(2, "0")} · {title}</summary>
        <p className="mt-3 text-sm leading-7">{summary}</p>
        <ol className="mt-4 grid list-inside list-decimal gap-2 text-sm md:grid-cols-2 xl:grid-cols-3">
          {concepts.split("|").map(item => <li className="rounded-md bg-muted p-3" key={item}>{item}</li>)}
        </ol>
        <p className="my-3 text-sm leading-7"><strong>연습 과제 </strong>{task}</p>
        <Link className="text-sm underline underline-offset-4" href={href}>{getStudyPage(href).title}에서 이어 보기</Link>
      </details>)}
    <p className="text-sm leading-6 text-muted-foreground"><a className="underline" href="https://www.instagram.com/reels/Dgod8qqP0VQ/">datasciencebrain의 2027년 학습 순서 제안</a>에서 영상에 표시된 항목을 한국어로 정리했습니다. 단계별 사례와 실습 연결은 Lumos Lab에서 보완했습니다.</p>
  </ReferencePage>;
}

import Link from "next/link";
import { FolderTreeIcon } from "lucide-react";
import { ReferencePage, ComparisonTable } from "@/components/reference-page";
import { getStudyMetadata } from "@/lib/study-pages";

export const metadata = getStudyMetadata("/genai-repository");

const tree = `generative_ai_project/
├─ config/
│  ├─ model_config.yaml
│  └─ logging_config.yaml
├─ data/
│  ├─ cache/
│  ├─ embeddings/
│  └─ vectordb/
├─ src/
│  ├─ core/
│  │  ├─ base_llm.py
│  │  ├─ gpt_client.py
│  │  ├─ claude_client.py
│  │  ├─ local_llm.py
│  │  └─ model_factory.py
│  ├─ prompts/
│  │  ├─ templates.py
│  │  └─ chain.py
│  ├─ rag/
│  │  ├─ embedder.py
│  │  ├─ retriever.py
│  │  ├─ vector_store.py
│  │  └─ indexer.py
│  ├─ processing/
│  │  ├─ chunking.py
│  │  ├─ tokenizer.py
│  │  └─ preprocessor.py
│  └─ inference/
│     ├─ inference_engine.py
│     └─ response_parser.py
├─ docs/
│  ├─ README.md
│  └─ SETUP.md
├─ scripts/
│  ├─ setup_env.sh
│  ├─ run_tests.sh
│  ├─ build_embeddings.py
│  └─ cleanup.py
├─ .gitignore
├─ Dockerfile
├─ docker-compose.yml
└─ requirements.txt`;

const roles = [
  ["루트와 docs · 실행 환경", "requirements.txt로 Python 의존성을 관리하고 Dockerfile로 실행 이미지를 만듭니다. Compose는 여러 서비스를 함께 띄울 때 사용합니다. README에는 사용법을, SETUP에는 설치 순서를 남깁니다."],
  ["config · 바뀌는 설정", "모델 이름과 생성 옵션은 model_config.yaml에, 로그 수준과 출력 방식은 logging_config.yaml에 둡니다. API 키는 저장소 밖에서 주입합니다."],
  ["data · 다시 만들 수 있는 결과", "cache는 이전 응답이나 중간값, embeddings는 문서 조각의 숫자 표현, vectordb는 검색용 색인입니다. .gitignore로 로컬 산출물을 제외하고 원문과 버전은 따로 관리합니다."],
  ["core · 모델 선택", "base_llm이 공통 호출 규격을 정의합니다. model_factory는 설정에 따라 GPT·Claude·로컬 구현을 고릅니다. 공급자별 응답 차이는 각 클라이언트가 처리합니다."],
  ["prompts와 inference · 답변 만들기", "templates는 지시문을, chain은 여러 단계의 연결을 담당합니다. inference_engine이 검색과 생성을 조율하고 response_parser가 응답 형식을 검사합니다."],
  ["processing과 rag · 자료 찾기", "전처리기가 문서를 정리하고 토크나이저와 청크 분할기가 조각을 만듭니다. embedder가 벡터로 변환하면 indexer가 저장하고 retriever는 vector_store를 통해 질문에 맞는 조각을 읽습니다."],
  ["scripts · 반복 작업", "환경 준비와 테스트는 setup_env.sh와 run_tests.sh로 실행합니다. build_embeddings.py는 색인 준비를 시작하고 cleanup.py는 정해진 보관 기준에 따라 오래된 산출물을 정리합니다."],
];

export default function Page() {
  return <ReferencePage pageHref="/genai-repository" label="Python · 생성형 AI" icon={FolderTreeIcon}
    colorClass="bg-emerald-50/70 dark:bg-emerald-950/20"
    description="답변 모델을 교체할 때와 검색할 문서가 바뀔 때, 손대야 할 파일은 다릅니다. 사내 규정 검색 앱을 예로 두 작업의 경계를 살펴봅니다.">
    <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="min-w-0 rounded-lg border bg-card p-4">
        <h2 className="text-lg font-semibold">릴스의 Python 폴더 구성</h2>
        <pre className="mt-3 overflow-auto rounded-md bg-muted p-3 text-xs leading-5" tabIndex={0} aria-label="GenAI 폴더 트리">{tree}</pre>
      </div>
      <div className="grid gap-3">{roles.map(([title, body]) => <article className="rounded-lg border bg-card p-4 [overflow-wrap:anywhere]" key={title}>
        <h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-6">{body}</p>
      </article>)}</div>
    </section>
    <ComparisonTable columns={["먼저 확인할 곳", "다시 만들거나 검증할 것"]} rows={[
      {topic:"휴가 규정 개정",values:["processing → rag/indexer.py", "바뀐 문서 조각을 다시 색인하고 이전 규정이 검색·캐시에 남지 않는지 확인합니다."]},
      {topic:"답변 모델 교체",values:["config → core → inference", "같은 질문으로 형식과 근거를 비교합니다. 검색용 임베딩이 그대로면 보통 문서 벡터를 다시 만들 필요가 없습니다."]},
      {topic:"임베딩 모델 교체",values:["rag/embedder.py → scripts/build_embeddings.py", "질문과 문서가 같은 벡터 공간을 쓰도록 새 색인을 만들고 검색 품질을 비교한 뒤 전환합니다."]},
    ]} />
    <section className="rounded-lg border bg-card p-5 text-sm leading-7">
      <h2 className="text-lg font-semibold">실습에서 검색과 답변을 구분하는 법</h2>
      <p className="mt-2">위 패널에서 같은 질문으로 topK를 1과 3으로 바꿔 보세요. retrieval.hits는 검색된 문서 조각, citations는 답변에 붙인 출처, answer는 조립된 문장입니다. topK는 상한이라 일치하는 조각이 적으면 개수가 그대로입니다.</p>
      <p className="mt-2">topK를 9로 보내면 입력 검증에서 HTTP 400을 반환합니다. 유효한 질문에 검색 결과가 없는 경우와 비교하세요. 화면의 Python 구조는 설계 예시이며 실습은 Java의 키워드 검색과 답변 조립만 실행합니다.</p>
      <p className="mt-3"><Link className="underline" href="/genai-project-structure">13개 영역으로 나눈 확장 예시</Link> · <Link className="underline" href="/rag/project-structure">RAG 색인과 질문 처리</Link></p>
      <p className="mt-3 text-muted-foreground"><a className="underline" href="https://www.instagram.com/reels/DgxU_NqT2Eo/">shiva.bytes 릴스의 도표와 캡션</a>을 바탕으로 구성했습니다. 규정 검색과 모델 전환 사례는 학습용으로 덧붙였습니다.</p>
    </section>
  </ReferencePage>;
}

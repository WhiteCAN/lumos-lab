import { FilesIcon } from "lucide-react";
import { ReferencePage, ComparisonTable, CodeBlock } from "@/components/reference-page";
import { getStudyMetadata } from "@/lib/study-pages";

export const metadata = getStudyMetadata("/ai-project-docs");

const rows = [
  { topic: "CONSTRAINTS.md", values: ["변경 금지 범위","이번 작업에서는 주문 테이블과 결제 코드를 변경하지 않는다."] },
  { topic: "ARCHITECTURE.md", values: ["모듈과 데이터 소유권","OrderController → OrderService → OrderRepository 순으로 조회한다."] },
  { topic: "DECISIONS.md", values: ["선택 이유와 대안","새 주문이 들어와도 다음 목록의 기준을 유지하려고 커서 방식을 선택했다."] },
  { topic: "FLOW.md", values: ["요청과 상태 변화","로그인 사용자 확인 → 본인 주문 조회 → 응답 변환 → 목록 갱신."] },
  { topic: "AGENTS.md / CLAUDE.md", values: ["도구별 작업 지침","기존 응답 타입을 재사용하고 변경한 모듈의 테스트를 실행한다."] },
  { topic: "HANDOVER.md", values: ["현재 상태와 다음 작업","목록 조회가 끝났다. 다음 작업은 마지막 페이지 표시다."] },
  { topic: "CHECKLIST.md", values: ["완료를 판단할 검증 항목","주문이 없을 때 빈 목록이 나오고 다른 회원의 주문이 섞이지 않는지 확인한다."] },
  { topic: "BUGS.md", values: ["재현 조건과 수정 결과","같은 시각의 주문이 누락됐다. 주문 ID를 보조 정렬 키로 추가하고 회귀 테스트를 남겼다."] },
  { topic: "ROADMAP.md", values: ["독립적으로 검증할 작업 순서","조회 계약 확정 → 페이지 처리 → 빈 화면 처리 순으로 나눈다."] },
  { topic: "ROLLBACK.md", values: ["복구 순서와 성공 기준","목록 변경 커밋을 되돌린 뒤 기존 응답 형식과 조회 테스트를 확인한다."] },
  { topic: "DEPENDENCIES.md", values: ["허용 의존성과 추가 근거","날짜 변환에는 java.time을 사용한다. 새 라이브러리는 필요성을 먼저 기록한다."] },
  { topic: "DIFFS.md", values: ["검토한 변경 근거","주문 조회 변경의 커밋과 검토 기록에 링크를 건다."] },
  { topic: "ENV.template.md", values: ["환경변수 이름과 용도","ORDER_API_URL은 주문 서비스 주소다. 실제 키나 비밀번호는 기록하지 않는다."] },
  { topic: "MODELS.md", values: ["모델별 작업과 검토 이력","사용한 모델명, 생성한 테스트 범위, 사람이 검토한 결과를 남긴다."] },
  { topic: "MENTAL-MODEL.md", values: ["팀이 공유할 핵심 동작","다음 페이지는 마지막으로 본 주문보다 오래된 주문부터 보여 준다."] },
];

export default function Page() {
  return (
    <ReferencePage
      pageHref="/ai-project-docs"
      label="프로젝트 구조"
      icon={FilesIcon}
      colorClass="bg-emerald-50/70 dark:bg-emerald-950/20"
      description="요구사항, 설계 결정, 검증 근거와 인수인계를 어디에 기록할지 주문 조회 기능으로 알아봅니다."
    >
      <section className="rounded-lg border bg-card p-4 shadow-sm">
        <h2 className="text-lg font-semibold">작게 시작하는 방법</h2>
        <p className="mt-2 text-sm leading-7">먼저 작업 지침, 구조 설명, 검증 목록을 정합니다. 결정 배경은 기존 설계 문서에, 오류 재현은 이슈에 남겨도 됩니다. 원문의 도구별 지침은 AGENTS.md와 CLAUDE.md를 예로 들었습니다. 15개 역할을 모두 별도 파일로 만들 필요는 없습니다.</p>
      </section>
      <ComparisonTable columns={["기록할 내용","주문 조회 기능의 작성 예시"]} rows={rows} />
      <CodeBlock title="CHECKLIST.md 예시" code={`# 주문 목록 검증
- 입력  회원 A의 주문 2건, 회원 B의 주문 1건
- 실행  회원 A로 목록 조회
- 기대  회원 A의 주문 2건만 최신순으로 표시
- 근거  실행한 테스트 이름과 결과 링크`} />
      <section className="rounded-lg border bg-card p-4 text-sm leading-7 shadow-sm">
        <h2 className="text-lg font-semibold">문서 이름을 확인한 다음에는</h2>
        <p className="mt-2">present에 CHECKLIST.md를 추가하면 missing이 빈 배열로 바뀝니다. complete가 true여도 내용이 최신인지, 실제 검증을 통과했는지는 알 수 없습니다. 아래 예시처럼 재현할 입력과 예상 결과를 함께 남기세요.</p>
        <p className="mt-3 text-muted-foreground">
          <a className="underline" href="https://www.instagram.com/p/DgCrY2KNPag/">@anurag.builds 원문</a>의 분류를 바탕으로 예시와 실습을 구성했습니다.
        </p>
      </section>
    </ReferencePage>
  );
}

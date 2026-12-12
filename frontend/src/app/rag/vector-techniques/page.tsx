import { SearchIcon } from "lucide-react";
import { ReferencePage, ComparisonTable } from "@/components/reference-page";
import { getStudyMetadata } from "@/lib/study-pages";

export const metadata = getStudyMetadata("/rag/vector-techniques");

const rows = [
  { topic: "전수 검색 · Exact", values: ["모든 벡터와 거리를 계산해 가장 가까운 K개를 고른다.","작은 데이터나 정확도 평가의 기준으로 쓴다. N개 d차원 벡터의 거리 계산은 O(Nd)다."] },
  { topic: "근사 최근접 탐색 · ANN", values: ["후보를 좁히거나 거리를 근사하는 기법의 총칭이다.","응답 시간과 정답 누락을 함께 측정한다. HNSW와 IVF가 대표적이다."] },
  { topic: "계층형 그래프 · HNSW", values: ["상층에서 크게 이동하고 하층에서 이웃을 촘촘히 살핀다.","탐색 폭 efSearch를 늘리면 더 많은 후보를 본다. 이웃 링크를 보관할 메모리가 필요하다."] },
  { topic: "역파일 색인 · IVF", values: ["가까운 중심에 배정한 벡터 목록을 만들고 질의와 가까운 군집부터 읽는다.","nprobe를 늘리면 경계 부근 누락을 줄일 수 있고 거리 계산량도 늘어난다."] },
  { topic: "IVF-PQ", values: ["IVF로 고른 목록 안에서 압축 코드로 거리를 추정한다.","군집 누락과 압축 오차가 모두 생길 수 있다. 원본이 있으면 상위 후보를 다시 정렬한다."] },
  { topic: "곱 양자화 · PQ", values: ["벡터를 여러 조각으로 나누고 각 조각을 대표 벡터의 번호로 저장한다.","코드북 학습이 필요하다. 짧은 코드로 저장 공간을 줄이는 대신 거리 오차를 감수한다."] },
  { topic: "이진 양자화 · Binary", values: ["예를 들어 양수는 1, 나머지는 0으로 바꾼 뒤 서로 다른 비트 수를 센다.","101과 111의 해밍 거리는 1이다. 값의 크기 차이는 사라진다."] },
  { topic: "하이브리드 검색", values: ["의미 검색과 BM25 키워드 검색을 따로 실행하고 순위를 결합한다.","제품 코드처럼 철자가 중요한 질의에 유용하다. RRF는 각 목록의 1/(k+순위)를 더한다."] },
  { topic: "필터 검색 · Filtered", values: ["분류나 날짜 같은 메타데이터 조건으로 대상을 제한한다.","상위 K개를 뽑은 뒤 조건을 적용하면 결과가 부족할 수 있다. 같은 조건의 전수 검색과 비교한다."] },
];

export default function Page() {
  return (
    <ReferencePage
      pageHref="/rag/vector-techniques"
      label="AI·RAG"
      icon={SearchIcon}
      colorClass="bg-emerald-50/70 dark:bg-emerald-950/20"
      description="후보 탐색, 벡터 압축, 결과 결합과 필터링이 정확도와 비용에 미치는 영향을 비교합니다."
    >
      <section className="rounded-lg border bg-card p-4 shadow-sm">
        <h2 className="text-lg font-semibold">49에 가장 가까운 점을 찾아보세요</h2>
        <p className="mt-2 text-sm leading-7">중심 20의 군집은 [0, 20, 40], 중심 80의 군집은 [51, 80, 109]입니다. 49는 중심 20에 더 가까워 한 군집만 보면 40이 선택됩니다. 두 군집을 보면 거리 2인 51이 이깁니다. probes를 1에서 2로 바꾸고 candidates와 hit를 비교하세요.</p>
      </section>
      <ComparisonTable columns={["검색 방식","선택 기준과 비용"]} rows={rows} />
      <section className="rounded-lg border bg-card p-4 text-sm leading-7 shadow-sm">
        <h2 className="text-lg font-semibold">검색 품질을 비교하는 기준</h2>
        <p className="mt-2">전수 검색 상위 5개 중 근사 결과에 4개가 있으면 Recall@5는 80%입니다. 여러 질의에서 평균 재현율과 응답 시간의 95번째 백분위수, 색인 메모리를 함께 기록하세요. 아래 실습의 hit는 한 질의의 1위 일치 여부만 나타냅니다.</p>
        <p className="mt-3 text-muted-foreground">
          <a className="underline" href="https://www.instagram.com/reels/DgXzSfvz6et/">@gauravgoyalai 원문</a>의 분류를 바탕으로 예시와 실습을 구성했습니다.
        </p>
      </section>
    </ReferencePage>
  );
}

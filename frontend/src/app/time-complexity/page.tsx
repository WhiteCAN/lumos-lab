import { TimerIcon } from "lucide-react";
import { ReferencePage, ComparisonTable, CodeBlock } from "@/components/reference-page";
import { getStudyMetadata } from "@/lib/study-pages";

export const metadata = getStudyMetadata("/time-complexity");

const rows = [
  { topic: "한 번 순회", values: ["i = 0; i < n; i++","본문을 n번 실행한다.","O(n)"] },
  { topic: "이중 순회", values: ["i < n 안에서 매번 j = 0부터 j < n","n번마다 n개를 확인한다.","O(n²)"] },
  { topic: "삼각형 순회", values: ["i = 0부터 n 미만, j = 0부터 i 미만","0 + 1 + … + (n−1) = n(n−1)/2다.","O(n²)"] },
  { topic: "두 배 증가", values: ["i = 1; i < n; i *= 2","1, 2, 4, … 순서로 커진다. 0에서 시작하면 진행되지 않는다.","O(log n)"] },
  { topic: "절반 감소", values: ["i = n; i > 0; i /= 2","양의 정수를 0까지 줄인다. n=8이면 8, 4, 2, 1이다.","O(log n)"] },
  { topic: "절반만 순회", values: ["i = 0; i < n/2; i++","정수 나눗셈으로 절반만 돌아도 입력이 두 배면 횟수도 대략 두 배다.","O(n)"] },
  { topic: "연속 반복문", values: ["n번 순회한 뒤 다시 n번 순회","두 구간을 더해 2n이다. 중첩할 때와 다르다.","O(n)"] },
  { topic: "while 반복", values: ["while (n > 0) n /= 2","반복문 문법보다 한 번에 얼마나 줄이는지가 중요하다.","O(log n)"] },
  { topic: "한 단계씩 재귀", values: ["T(n) = T(n−1) + Θ(1)","기저 조건까지 한 경로로 내려간다. 호출 스택도 선형으로 늘어난다.","O(n)"] },
  { topic: "분할 정복", values: ["T(n) = 2T(n/2) + Θ(n)","병합 정렬은 단계마다 합계 n에 비례하는 일을 약 log₂n단계 반복한다.","O(n log n)"] },
  { topic: "중복 재귀", values: ["T(n) = T(n−1) + T(n−2) + Θ(1)","저장 없이 피보나치를 구하면 같은 부분 문제를 반복한다. φ는 약 1.618이다.","O(φⁿ)"] },
];

export default function Page() {
  return (
    <ReferencePage
      pageHref="/time-complexity"
      label="알고리즘·자료구조"
      icon={TimerIcon}
      colorClass="bg-emerald-50/70 dark:bg-emerald-950/20"
      description="반복문과 재귀식에서 입력 크기에 따라 연산 횟수가 늘어나는 규칙을 찾습니다."
    >
      <section className="rounded-lg border bg-card p-4 shadow-sm">
        <h2 className="text-lg font-semibold">입력 크기를 8에서 16으로 바꾸면</h2>
        <p className="mt-2 text-sm leading-7">linear는 8에서 16, square는 64에서 256, triangle은 28에서 120으로 늘어납니다. doublings는 3에서 4로 한 번만 늘어납니다. linearTimesDoublings는 각 원소마다 두 배 증가 루프를 돌 때의 24와 64입니다.</p>
      </section>
      <ComparisonTable columns={["반복 조건 또는 점화식","연산을 세는 방법","성장률"]} rows={rows} />
      <CodeBlock title="두 배 증가 횟수 세기" language="java" code={`long count = 0;
for (long i = 1; i < n; i *= 2) {
    count++;
}
// n = 8 → i는 1, 2, 4 → 3회`} />
      <section className="rounded-lg border bg-card p-4 text-sm leading-7 shadow-sm">
        <h2 className="text-lg font-semibold">반복 횟수와 한 번의 비용을 나눠 보세요</h2>
        <p className="mt-2">표의 반복문은 본문 한 번의 비용이 일정하다고 가정합니다. n번 도는 루프 안에서 매번 길이 n인 리스트를 끝까지 찾으면 총비용은 O(n²)입니다. Big O는 증가율의 상한이라 실제 소요 시간은 별도로 측정해야 합니다.</p>
        <p className="mt-3 text-muted-foreground">
          <a className="underline" href="https://www.instagram.com/reels/Df-WyztR8nf/">@masterdev360 원문</a>의 분류를 바탕으로 예시와 실습을 구성했습니다.
        </p>
      </section>
    </ReferencePage>
  );
}

import { LinkIcon } from "lucide-react";
import { ReferencePage, ComparisonTable, CodeBlock } from "@/components/reference-page";
import { getStudyMetadata } from "@/lib/study-pages";

export const metadata = getStudyMetadata("/datastructures/linked-list");

const rows = [
  { topic: "더미 헤드 · Sentinel", values: ["첫 노드도 삭제할 수 있다","가짜 노드의 next에 head를 연결한다. 1 → 2에서 1을 지우면 dummy.next가 2다.","선행 노드를 알면 O(1)"] },
  { topic: "전체 뒤집기 · Reverse", values: ["연결 방향을 바꾼다","다음 노드를 저장한 뒤 현재 링크를 이전 노드로 돌린다. 마지막 previous가 새 머리다.","O(n)"] },
  { topic: "빠른 포인터와 느린 포인터", values: ["중간 위치를 찾는다","둘 다 머리에서 출발해 한 칸과 두 칸씩 간다. fast와 fast.next가 존재할 동안 반복하면 짝수 길이에서 뒤쪽 중앙을 얻는다.","O(n)"] },
  { topic: "순환 탐지 · Floyd", values: ["끝에 도달하지 못할 수 있다","이동 후 같은 노드에서 만나면 순환이다. 한 포인터를 머리로 돌려 둘 다 한 칸씩 가면 진입점에서 만난다.","O(n)"] },
  { topic: "뒤에서 N번째 삭제", values: ["길이를 따로 세지 않는다","더미에서 fast만 N칸 보낸 뒤 fast.next가 없을 때까지 함께 간다. slow.next를 건너뛴다. N은 1~길이다.","O(n)"] },
  { topic: "정렬 리스트 병합", values: ["두 입력이 오름차순이다","두 머리 중 작은 노드를 꼬리에 붙이고 그쪽만 전진한다. 한쪽이 끝나면 나머지를 통째로 잇는다.","O(m+n)"] },
  { topic: "회문 · Palindrome", values: ["앞뒤 값이 같은지 본다","중앙을 찾고 뒤 절반만 뒤집어 비교한다. 홀수면 중앙을 제외하고 원본이 필요하면 링크를 복구한다.","O(n)"] },
  { topic: "교차점 · Intersection", values: ["두 리스트가 꼬리를 공유한다","끝에서 서로의 머리로 갈아타 길이 차를 없앤다. 순환이 없는 입력에서 같은 참조 또는 null로 만난다.","O(m+n)"] },
  { topic: "K개씩 뒤집기", values: ["완전한 묶음만 바꾼다","먼저 K개가 남았는지 확인한다. K=2라면 1·2·3·4·5가 2·1·4·3·5가 된다.","O(n)"] },
  { topic: "LRU 캐시", values: ["가장 오래 쓰지 않은 키를 내보낸다","해시 맵으로 노드를 찾아 이중 연결 리스트 맨 앞으로 옮긴다. 용량을 넘기면 꼬리와 대응 키를 함께 제거한다.","평균 O(1) / 요청"] },
];

export default function Page() {
  return (
    <ReferencePage
      pageHref="/datastructures/linked-list"
      label="알고리즘·자료구조"
      icon={LinkIcon}
      colorClass="bg-emerald-50/70 dark:bg-emerald-950/20"
      description="노드를 삽입하거나 뒤집을 때 어떤 참조를 먼저 저장해야 하는지 살펴봅니다."
    >
      <section className="rounded-lg border bg-card p-4 shadow-sm">
        <h2 className="text-lg font-semibold">10 → 20 → 30에서 20을 처리할 때</h2>
        <p className="mt-2 text-sm leading-7">30을 savedNext에 보관하고 20의 next를 10으로 바꿉니다. 저장을 생략하면 30으로 갈 길이 사라집니다. 뒤집기 자체는 추가 공간 O(1)이지만 실습은 과정을 보여 주기 위해 O(n) 기록을 남깁니다.</p>
      </section>
      <ComparisonTable columns={["문제에서 보이는 단서","포인터 이동과 주의점","시간"]} rows={rows} />
      <CodeBlock title="단일 연결 리스트의 링크 변경" language="java" code={`Node previous = null;
while (current != null) {
    Node next = current.next;
    current.next = previous;
    previous = current;
    current = next;
}
return previous;`} />
      <section className="rounded-lg border bg-card p-4 text-sm leading-7 shadow-sm">
        <h2 className="text-lg font-semibold">같은 값과 같은 노드</h2>
        <p className="mt-2">서로 다른 두 노드에 20이 들어 있어도 교차점은 아닙니다. Java에서는 노드 참조를 ==로 비교합니다. 실습에서 [7, 7, 9]를 넣어 값만으로는 두 7을 구분하기 어렵다는 점도 확인해 보세요.</p>
        <p className="mt-3 text-muted-foreground">
          <a className="underline" href="https://www.instagram.com/p/DgY7qd3vgWK/">@codingtutort 원문</a>의 분류를 바탕으로 예시와 실습을 구성했습니다.
        </p>
      </section>
    </ReferencePage>
  );
}

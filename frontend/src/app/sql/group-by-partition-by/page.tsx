import { DatabaseIcon } from "lucide-react";
import { CodeBlock, ComparisonTable, ReferencePage } from "@/components/reference-page";
import { getStudyMetadata } from "@/lib/study-pages";

export const metadata = getStudyMetadata("/sql/group-by-partition-by");

export default function SqlGroupWindowPage() {
  return <ReferencePage pageHref="/sql/group-by-partition-by" label="SQL · 집계와 윈도 함수"
    description="부서별 총급여만 필요하면 GROUP BY, 사원별 급여 옆에 부서 총급여도 표시하려면 SUM(...) OVER (PARTITION BY ...)를 사용합니다. 핵심은 결과 행을 합치는지, 유지하는지입니다."
    icon={DatabaseIcon} colorClass="bg-emerald-50/70 dark:bg-emerald-950/20">
    <ComparisonTable columns={["GROUP BY · 그룹 바이", "PARTITION BY · 파티션 바이"]} rows={[
      { topic: "역할", values: ["같은 키의 행을 하나의 그룹으로 집계", "OVER 안에서 윈도 함수가 계산할 행의 범위를 나눔"] },
      { topic: "결과 행 수", values: ["이 예제: 사원 5행 → 부서 2행", "이 예제: 사원 5행 → 사원 5행"] },
      { topic: "개별 행 정보", values: ["부서별 결과에는 사원 이름·개별 급여를 그대로 표시할 수 없음", "이름·급여를 유지하면서 부서 합계·순위를 추가"] },
      { topic: "구문", values: ["GROUP BY department", "SUM(salary) OVER (PARTITION BY department)"] },
      { topic: "사용 사례", values: ["부서별 인원·매출 요약 보고서", "상세 행 + 그룹 합계, 부서 내 순위, 누적 합계"] },
    ]} />
    <CodeBlock title="공통 입력 · 같은 5행으로 비교" language="sql" code={`CREATE TABLE employees (
  id INT PRIMARY KEY, name VARCHAR(20), department VARCHAR(20), salary INT
);
INSERT INTO employees VALUES
  (1, '민수', '개발', 300), (2, '지수', '개발', 400),
  (3, '수진', '영업', 200), (4, '영호', '영업', 200),
  (5, '하나', '영업', 100);`} />
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <CodeBlock title="GROUP BY · 부서별 2행" language="sql" code={`SELECT department, SUM(salary) AS total_salary,
       COUNT(*) AS employee_count
FROM employees
GROUP BY department
ORDER BY department;
-- 개발 | 700 | 2
-- 영업 | 500 | 3`} />
      <CodeBlock title="PARTITION BY · 사원별 5행" language="sql" code={`SELECT id, name, department, salary,
       SUM(salary) OVER (PARTITION BY department) AS total_salary
FROM employees ORDER BY id;
-- 1 | 민수 | 개발 | 300 | 700
-- 2 | 지수 | 개발 | 400 | 700
-- 3 | 수진 | 영업 | 200 | 500
-- 4 | 영호 | 영업 | 200 | 500
-- 5 | 하나 | 영업 | 100 | 500`} />
    </div>
    <section className="rounded-lg border bg-card p-5 text-sm leading-7">
      <h2 className="text-xl font-semibold">실습에서 바꿔 볼 것</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5">
        <li>위 API 패널을 실행하면 groupBy는 2행, partitionBy는 5행입니다. totalSalary는 부서 합계, employeeCount는 부서 인원입니다.</li>
        <li>민수의 salary를 500으로 바꾸세요. 개발 부서 합계는 900이 되고, 개발 사원 두 행의 totalSalary가 모두 900으로 바뀝니다.</li>
        <li>한 사원의 department를 새 부서로 바꾸면 그룹 행 수만 증가합니다. 사원을 추가하면 상세 행 수도 증가합니다.</li>
        <li>salaryRank는 부서 내 급여 내림차순 RANK입니다. 영업의 200·200·100은 1·1·3위입니다. runningSalary는 입력 순서로 부서별 누적 합계입니다.</li>
        <li>employees를 빈 배열로 보내거나 salary를 -1로 바꿔 400 오류를 확인하세요. 실습 입력은 급여가 있는 사원만 허용하며 NULL 집계는 실행 범위에 포함하지 않습니다.</li>
      </ol>
    </section>
    <CodeBlock title="순위와 누적 합계 · API가 함께 실행하는 SQL" language="sql" code={`SELECT id, name, department, salary,
  SUM(salary) OVER (PARTITION BY department) AS total_salary,
  COUNT(*) OVER (PARTITION BY department) AS employee_count,
  SUM(salary) OVER (
    PARTITION BY department ORDER BY id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_salary,
  RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS salary_rank
FROM employees ORDER BY id;
-- running_salary: 300, 700, 200, 400, 500
-- salary_rank:       2,   1,   1,   1,   3`} />
    <section className="rounded-lg border bg-card p-5 text-sm leading-7">
      <h2 className="text-xl font-semibold">자주 헷갈리는 경계</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li>여기서 PARTITION BY는 윈도 함수의 논리적 구분입니다. 테이블을 디스크에 나누는 물리 파티셔닝과 다릅니다. 단독 집계 절이 아니라 OVER 안에서 사용합니다.</li>
        <li>GROUP BY에서 일반 열은 그룹 키 또는 집계 결과여야 합니다. DB가 인정하는 함수 종속성 예외도 있지만, 부서별로 묶고 여러 사원 중 임의 이름을 뽑는 쿼리에 의존하지 마세요.</li>
        <li>윈도 함수는 FROM·WHERE·GROUP BY·HAVING 처리 후의 행을 봅니다. GROUP BY와 함께 쓰면 원본 사원 행이 아니라 집계된 그룹 행이 입력입니다.</li>
        <li>OVER 안의 ORDER BY는 계산 순서입니다. 최종 출력 순서는 바깥 ORDER BY로 지정합니다. 부서 전체 합계는 OVER 안의 ORDER BY를 생략하고, 누적 합계는 위처럼 ROWS 프레임을 명시하세요.</li>
        <li>ORDER BY를 넣고 프레임을 생략하면 기본 프레임 때문에 같은 정렬 값의 행들이 함께 합산될 수 있습니다. ROWS 누적 합계에는 id처럼 동률을 해소하는 키가 필요합니다.</li>
        <li>RANK는 동점 다음 순위를 건너뛰고, DENSE_RANK는 건너뛰지 않습니다. ROW_NUMBER는 각 행에 다른 번호를 주므로 재현 가능한 동점 순서를 원하면 정렬 키를 추가하세요.</li>
        <li>GROUP BY의 집계 조건은 HAVING에 둡니다. 윈도 함수 결과는 같은 SELECT의 WHERE에서 바로 필터링하지 않고 아래처럼 서브쿼리에서 계산한 뒤 필터링합니다.</li>
      </ul>
    </section>
    <CodeBlock title="응용 · 부서별 최고 급여 사원 (동점 포함)" language="sql" code={`SELECT name, department, salary
FROM (
  SELECT name, department, salary,
    RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS salary_rank
  FROM employees
) ranked
WHERE salary_rank = 1
ORDER BY department, name;
-- 지수(개발), 수진·영호(영업)
-- 설명용 응용 쿼리: API는 필터 전 전체 순위까지만 실행합니다.`} />
    <p className="text-sm leading-7 text-muted-foreground">근거: <a className="underline" href="https://www.postgresql.org/docs/18/tutorial-window.html">PostgreSQL 공식 윈도 함수 안내</a>. 화면 SQL은 고정 예제이며 API는 H2에서 실행합니다. DB별 문법·실행 계획·성능 차이와 외부 DB 연결은 이 실습에서 검증하지 않습니다.</p>
  </ReferencePage>;
}

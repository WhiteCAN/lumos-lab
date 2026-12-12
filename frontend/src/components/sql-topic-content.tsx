import Link from "next/link";
import { CodeBlock } from "@/components/reference-page";
import { getSqlTopic, sqlTopics } from "@/lib/sql-topics";

export function SqlTopicContent({ topic }: { topic: ReturnType<typeof getSqlTopic> }) {
  return <>
    <section className="rounded-lg border bg-card p-5">
      <h2 className="text-xl font-semibold">핵심 개념</h2>
      <ul className="mt-3 list-disc space-y-3 pl-5 text-sm leading-7">{topic.points.map(point => <li key={point}>{point}</li>)}</ul>
    </section>
    <CodeBlock title="대표 SQL · 기본 입력 기준" code={topic.sql} language="sql" />
    <section className="rounded-lg border bg-card p-5 text-sm leading-7">
      <h2 className="text-xl font-semibold">결과를 읽는 방법</h2>
      <p className="mt-3">{topic.expected}</p>
      <h3 className="mt-4 font-semibold">입력을 바꿔 확인하기</h3>
      <ol className="mt-2 list-decimal space-y-2 pl-5">{topic.experiments.map(item => <li key={item}>{item}</li>)}</ol>
      <p className="mt-3 text-muted-foreground">위 실습에서 API 실행을 누르면 실제 결과가 표시됩니다. 여기에 적힌 예상값은 기본 입력 기준이며, 입력을 바꾸면 달라집니다.</p>
    </section>
    <section className="rounded-lg border bg-card p-5 text-sm leading-7">
      <h2 className="text-xl font-semibold">주의점과 실행 범위</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">{topic.caveats.map(item => <li key={item}>{item}</li>)}</ul>
      <p className="mt-3">모든 쿼리는 요청별 H2 메모리 DB에서 실행합니다. 부서 기준표는 A·B·C이며 입력 표의 NULL·미등록 부서도 허용합니다. 일반 사원 표에는 부서 FK를 걸지 않아 미매칭을 관찰할 수 있습니다. DML 실습의 별도 edits 표에는 FK를 적용합니다.</p>
    </section>
    <section className="rounded-lg border bg-card p-5 text-sm leading-7">
      <h2 className="text-xl font-semibold">면접에서 설명한다면</h2>
      <blockquote className="mt-3 border-l-4 pl-4">{topic.answer}</blockquote>
      <p className="mt-4"><Link href={topic.related} className="underline">관련 기존 학습 페이지 보기</Link></p>
    </section>
    <details className="rounded-lg border bg-card p-5 text-sm leading-7">
      <summary className="cursor-pointer font-semibold">SQL 학습 순서와 공식 근거</summary>
      <nav aria-label="SQL 학습 주제" className="mt-3 flex flex-wrap gap-x-4 gap-y-2">{sqlTopics.map(item => <Link key={item.slug} className="underline" href={`/sql/${item.slug}`} aria-current={topic.slug === item.slug ? "page" : undefined}>{item.title}</Link>)}</nav>
      <p className="mt-4">SQL 의미: <a className="underline" href="https://www.postgresql.org/docs/18/queries.html">PostgreSQL 조회 안내</a> · <a className="underline" href="https://www.postgresql.org/docs/18/functions-comparison.html">NULL 비교</a> · <a className="underline" href="https://www.postgresql.org/docs/18/functions-window.html">윈도 함수</a></p>
      <p>실행 DB 문법: <a className="underline" href="https://www.h2database.com/html/commands.html">H2 명령어</a> · <a className="underline" href="https://mybatis.org/mybatis-3/dynamic-sql.html">MyBatis 동적 SQL</a> · <a className="underline" href="https://mybatis.org/mybatis-3/sqlmap-xml.html">MyBatis XML 매핑</a></p>
    </details>
  </>;
}

"use client";

import { useState } from "react";
import type { Lab } from "@/lib/debug-lab-catalog";
import { API_BASE_URL } from "@/constants/api";
import { Button } from "@/components/ui/button";
import { SyntaxCode } from "@/components/syntax-code";

type QueryResult = { title: string; sql: string; parameters: unknown[]; columns: string[]; rows: unknown[][] };
type Result = { engine: string; scope: string; results: QueryResult[] };

export function SqlTopicLab({ lab }: { lab: Lab }) {
  const [input, setInput] = useState(JSON.stringify(lab.initial, null, 2));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [status, setStatus] = useState<number | null>(null);
  const [sent, setSent] = useState("");
  async function execute() {
    setBusy(true); setError(""); setResult(null); setStatus(null); setSent("");
    try {
      const body = JSON.parse(input);
      if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("JSON 객체를 입력하세요.");
      const request = JSON.stringify(body);
      setSent(JSON.stringify(body, null, 2));
      const response = await fetch(`${API_BASE_URL}${lab.endpoint}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: request });
      setStatus(response.status);
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message ?? `HTTP ${response.status}: 입력 형식과 범위를 확인하세요.`);
      setResult(data.data as Result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    } finally { setBusy(false); }
  }
  return <section aria-label="SQL 실행 실습" className="min-w-0 [overflow-wrap:anywhere] rounded-xl border border-emerald-300 bg-card p-5 dark:border-emerald-800">
    <h2 className="text-xl font-semibold">{lab.title}</h2>
    <p className="mt-3 text-sm leading-7">{lab.note}</p>
    <p className="mt-2 text-sm leading-7 text-muted-foreground">rows는 0~20개. id는 중복 없는 정수 1~10000, name은 공백만 아닌 1~20자, department는 null 또는 최대 20자, salary는 null 또는 정수 0~1000000입니다. joinedAt은 시간대 없는 ISO 날짜시간입니다. 부서표 A·B·C는 고정입니다. SQL 문장은 편집하지 않고 데이터·조회 조건을 바꿉니다.</p>
    <label className="mt-4 block text-sm font-medium">요청 JSON
      <textarea aria-label="SQL 요청 JSON" disabled={busy} spellCheck={false} rows={12} value={input} onChange={event => setInput(event.target.value)} className="mt-2 w-full rounded-md border bg-background p-3 font-mono text-sm" />
    </label>
    <div className="mt-3 flex flex-wrap gap-2">
      <Button onClick={execute} disabled={busy}>{busy ? "SQL 실행 중…" : "SQL API 실행"}</Button>
      <Button variant="outline" disabled={busy} onClick={() => { setInput(JSON.stringify(lab.initial, null, 2)); setResult(null); setError(""); setStatus(null); setSent(""); }}>기본 입력 복원</Button>
    </div>
    <p role="status" aria-live="polite" className="mt-3 text-sm">{busy ? "서버에서 SQL 결과를 기다립니다." : result ? `실행 완료 · HTTP ${status} · ${result.engine}` : status ? `HTTP ${status}` : "입력을 바꾸고 실행하세요."}</p>
    {error && <p role="alert" className="mt-3 break-words text-sm text-destructive">{error}</p>}
    {result && <div className="mt-5 grid min-w-0 gap-5">
      <p className="text-sm leading-7">{result.scope}</p>
      {result.results.map((query, index) => <article key={`${index}-${query.title}`} className="min-w-0 rounded-lg border p-4">
        <h3 className="font-semibold">{query.title} · {query.rows.length}행</h3>
        <SyntaxCode className="mt-3" code={query.sql} language="sql" label={`${query.title} 실행 SQL`} />
        {query.parameters.length > 0 && <p className="mt-2 break-all font-mono text-xs">바인딩 순서: {JSON.stringify(query.parameters)}</p>}
        <div className="mt-3 max-h-96 overflow-auto rounded-md border" tabIndex={0} role="region" aria-label={`${query.title} 결과 표`}>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{query.title} 실행 결과</caption>
            <thead className="bg-muted"><tr>{query.columns.map((column, i) => <th scope="col" key={`${column}-${i}`} className="whitespace-nowrap border-b px-3 py-2">{column}</th>)}</tr></thead>
            <tbody>{query.rows.length === 0 ? <tr><td colSpan={query.columns.length} className="p-3 text-muted-foreground">결과 없음 · 0행</td></tr> : query.rows.map((row, r) => <tr key={r}>{row.map((value, c) => <td key={c} className="max-w-xl whitespace-pre-wrap break-words border-b px-3 py-2 align-top">{value === null ? <span className="font-mono text-muted-foreground">NULL</span> : String(value)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </article>)}
    </div>}
    <details className="mt-4 text-sm leading-7">
      <summary className="cursor-pointer font-semibold">실제 요청·응답과 디버깅 위치</summary>
      <p className="mt-2 break-all">POST {API_BASE_URL}{lab.endpoint}</p>
      <p className="mt-2 break-words">{lab.breakpoint}</p>
      <p className="mt-2">IntelliJ에서 BackendApplication을 Debug로 실행하고 위 메서드에 브레이크포인트를 설정하세요. 소스 기준은 backend/src/main/java/com/lumos/lab/입니다. MyBatis XML은 backend/src/main/resources/com/lumos/lab/learning/sql/SqlEmployeeMapper.xml입니다.</p>
      {sent && <SyntaxCode className="mt-3" code={sent} language="json" label="실제로 보낸 요청" />}
      {result && <SyntaxCode className="mt-3" code={JSON.stringify(result, null, 2)} language="json" label="API 결과 데이터" />}
    </details>
  </section>;
}

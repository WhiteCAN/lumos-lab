import test from 'node:test';
import assert from 'node:assert/strict';
import { runEventLoop, runPromisePair } from '../src/lib/browser-debug-labs.ts';
import { debugLabs } from '../src/lib/debug-lab-catalog.ts';
import { studyPages } from '../src/lib/study-pages.ts';
import { readFileSync } from 'node:fs';
import { sqlTopics } from '../src/lib/sql-topics.ts';

test('SQL 14개 주제는 메뉴·전용 실행기·서버 분기와 빠짐없이 연결된다', () => {
  assert.equal(sqlTopics.length, 14);
  assert.equal(new Set(sqlTopics.map(topic => topic.slug)).size, 14);
  const service = readFileSync(new URL('../../backend/src/main/java/com/lumos/lab/learning/sql/SqlTopicService.java', import.meta.url), 'utf8');
  const runner = readFileSync(new URL('../src/components/sql-topic-lab.tsx', import.meta.url), 'utf8');
  assert.ok(runner.includes('await fetch(') && runner.includes('lab.endpoint'));
  for (const topic of sqlTopics) {
    const href = `/sql/${topic.slug}`;
    assert.equal(studyPages.find(page => page.href === href)?.category, 'SQL');
    assert.equal(debugLabs[href].interactive, 'sql');
    assert.equal(debugLabs[href].endpoint, `/api/labs/sql/${topic.slug}`);
    assert.ok(service.includes(`case "${topic.slug}"`), topic.slug);
    assert.ok(topic.experiments.length >= 2 && topic.caveats.length >= 2 && topic.expected, topic.slug);
    assert.ok(studyPages.some(page => page.href === topic.related), topic.related);
  }
});

test('SQL 비교 페이지는 실제 SQL API와 연결되고 5개 사원 입력을 제공한다', () => {
  const page = studyPages.find(page => page.href === '/sql/group-by-partition-by');
  assert.equal(page.category, 'SQL');
  const lab = debugLabs[page.href];
  assert.equal(lab.endpoint, '/api/labs/sql-group-window');
  assert.equal(lab.initial.employees.length, 5);
  assert.equal(new Set(lab.initial.employees.map(row => row.department)).size, 2);
});

test('패턴 학습 4개 페이지에 대표 실습과 서버 경로가 연결된다', () => {
  const controller = readFileSync(new URL('../../backend/src/main/java/com/lumos/lab/learning/StudyPatternController.java', import.meta.url), 'utf8');
  for (const [href, endpoint] of [
    ['/datastructures/linked-list', 'reverse-list'],
    ['/rag/vector-techniques', 'vector-probes'],
    ['/time-complexity', 'loop-counts'],
    ['/ai-project-docs', 'document-check'],
  ]) {
    assert.equal(debugLabs[href].endpoint, '/api/labs/' + endpoint);
    assert.ok(controller.includes(`@PostMapping("${debugLabs[href].endpoint}")`));
  }
});

test('GenAI 폴더 구조와 학습 지도에 각 주제의 실행 API가 연결된다', () => {
  const repository = debugLabs['/genai-project-structure'];
  const roadmap = debugLabs['/genai-roadmap'];
  assert.equal(repository.endpoint, '/api/rag/ask');
  assert.ok(repository.initial.question.trim() && repository.initial.topK >= 1 && repository.initial.topK <= 8);
  assert.equal(roadmap.endpoint, '/api/labs/token-probabilities');
  assert.ok(roadmap.initial.logits.length > 1 && roadmap.initial.temperature > 0);
});

test('이벤트 루프 실습은 실제 콜백에서 기록한 순서를 반환한다', async () => {
  assert.deepEqual(await runEventLoop(), ['동기 A', '동기 B', 'Promise C', 'microtask D', 'microtask E', 'timer T']);
});

test('Promise.all은 즉시 실패를 알리지만 실습은 나머지 요청의 종료도 기다린다', async () => {
  let finish;
  let rejected;
  let completed = false;
  const observed = new Promise(resolve => { rejected = resolve; });
  const second = new Promise(resolve => { finish = resolve; });
  const run = runPromisePair('parallel', () => Promise.reject(new Error('실패')), () => second, rejected)
    .catch(error => { completed = true; return error.message; });
  await observed;
  assert.equal(completed, false);
  finish('나중 응답');
  assert.equal(await run, '실패');
});

test('모든 학습 페이지에 기존 API 실행 또는 새 실습 연결이 있다', () => {
  for (const page of studyPages) {
    const file = new URL(`../src/app${page.href === '/' ? '' : page.href}/page.tsx`, import.meta.url);
    const source = readFileSync(file, 'utf8');
    assert.ok(debugLabs[page.href] || source.includes('import { requestJson }') || /await fetch\s*\(/.test(source), `${page.href}: 실행 연결 누락`);
    if (debugLabs[page.href]) assert.ok(source.includes('<ReferencePage') || source.includes('<PageDebugLab') || source.includes('<BookPatternPage'), page.href);
    if (debugLabs[page.href]?.interactive === 'waiting-room') {
      const lab = readFileSync(new URL('../src/components/waiting-room-lab.tsx', import.meta.url), 'utf8');
      assert.ok(lab.includes('requestJson<Result>') && lab.includes(debugLabs[page.href].endpoint), `${page.href}: 전용 실습의 API 연결 누락`);
    }
  }
});

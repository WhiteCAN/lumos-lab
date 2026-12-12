# SQL 학습 메뉴와 실행 계약

## 범위

SQL 메뉴에 기존 GROUP BY·PARTITION BY, iBATIS·MyBatis 비교와 함께 14개 상세 주제를 제공합니다. 모든 신규 페이지는 실제 H2 SQL 결과를 표·SQL·바인딩 값으로 표시합니다. MyBatis 페이지는 MyBatis 3.5.19 core의 XML Mapper를 실제 실행합니다. 이전 iBATIS 비교 페이지의 실습은 JDBC이며 iBATIS를 실행하지 않습니다.

| 순서 | URL | 실행 비교 |
| --- | --- | --- |
| 1 | `/sql/joins` | INNER, LEFT의 ON·WHERE 조건 |
| 2 | `/sql/where-having` | 집계 이전과 이후 필터 |
| 3 | `/sql/null` | NULL 비교·대체값·COUNT·AVG |
| 4 | `/sql/exists-in` | IN·NOT IN·EXISTS·NOT EXISTS |
| 5 | `/sql/subquery-cte` | 상관 서브쿼리와 비재귀 CTE |
| 6 | `/sql/case` | CASE 분류와 조건부 집계 |
| 7 | `/sql/union` | UNION과 UNION ALL |
| 8 | `/sql/ranking` | ROW_NUMBER·RANK·DENSE_RANK·상위 2등 |
| 9 | `/sql/window` | LAG·LEAD·누적 합계·ROWS/RANGE |
| 10 | `/sql/pagination` | id 기준 OFFSET·Keyset |
| 11 | `/sql/explain` | H2 인덱스 전후 EXPLAIN ANALYZE |
| 12 | `/sql/dates` | 이상·미만과 BETWEEN 날짜 경계 |
| 13 | `/sql/dml` | 변경 행 수·제약 위반·H2 MERGE |
| 14 | `/sql/mybatis` | if·where·foreach·resultMap·실제 BoundSql |

## 요청과 입력 제한

`POST /api/labs/sql/{topic}`의 topic은 위 URL 마지막 부분과 같습니다. 임의 SQL을 받지 않습니다. 응답은 기존 `ApiResponse`를 사용합니다.

`rows`는 필수 배열이며 0~20개입니다. 원소는 null일 수 없고 아래 필드를 가집니다.

| 필드 | 계약 |
| --- | --- |
| id | 필수 JSON 정수 1~10000, 요청 내부 중복 불가 |
| name | 공백만 아닌 1~20자 |
| department | null 또는 최대 20자. 미등록 값도 허용 |
| salary | null 또는 JSON 정수 0~1000000 |
| joinedAt | 필수 최대 29자 ISO 로컬 날짜시간. 예: `2026-01-31T23:59:59.999999999`. 오프셋·시간대 없음 |

salary·department 누락은 null과 동일합니다. 숫자 문자열·소수의 정수 자동 변환은 허용하지 않습니다. 날짜는 달력상 유효해야 합니다. 요청에 넣은 선택 옵션도 범위 검증을 거치지만, 실행은 아래 해당 주제만 사용합니다.

| 선택 옵션 | 기본값·범위 | 사용하는 주제 |
| --- | --- | --- |
| threshold | 300, JSON 정수 0~1000000 | joins, where-having, case, explain; dml에서는 변경 급여 |
| offset | 2, 정수 0~20 | pagination |
| pageSize | 2, 정수 1~10 | pagination |
| afterId | 20, 정수 0~10000 | pagination |
| from | `2026-01-01T00:00:00`, joinedAt과 같은 형식 | dates |
| until | `2026-02-01T00:00:00`, from보다 이후 | dates |
| targetId | 10, 정수 1~10000 | dml |
| department | null 또는 빈 문자열이면 조건 생략, 최대 20자 | mybatis |
| ids | null이면 조건 없음, 빈 목록이면 0행. 최대 20개, 각 정수 1~10000·null 불가 | mybatis |

선택 옵션의 누락·null은 위 기본값을 사용합니다. 공백 부서명은 빈 문자열과 다르며 그대로 값 비교합니다. 사원 표의 NULL 부서도 그대로 저장합니다.

정상 계산은 200이며 `data.engine`, `data.scope`, `data.results[]`를 반환합니다. 각 결과는 `title`, 실제 `sql`, 순서대로 바인딩한 `parameters`, `columns`, 2차원 배열 `rows`입니다. NULL은 JSON null로 유지합니다. 첫 결과는 입력 사원 표입니다. 날짜는 시간대 없는 문자열로 표시합니다.

누락·null 원소·범위·중복 id·잘못된 날짜·미지원 주제는 400입니다. JSON 역직렬화 오류는 프레임워크의 400 형식일 수 있습니다. DML의 의도적인 PK·UNIQUE·FK·CHECK 위반은 실습 결과이므로 HTTP 200 안에 상태와 SQLState를 표시합니다. 예상하지 않은 SQL 오류는 성공 결과로 숨기지 않습니다.

## 실제 실행과 생략한 기능

- 요청마다 이름 없는 H2 메모리 DB를 생성하고 연결 종료 시 폐기합니다. 운영 프로필의 DataSource·테이블은 사용하지 않습니다. 부서 기준표는 A·B·C입니다.
- 일반 employees는 미매칭·NULL 실습을 위해 department FK가 없습니다. id PK와 salary CHECK는 있습니다. 입력값은 PreparedStatement로 바인딩합니다.
- DML은 별도 edits 표에 고정 id=10을 삽입한 뒤 변경·제약 위반·MERGE·삭제를 실행합니다. 입력 rows를 edits로 복사하지 않습니다. MERGE는 기존 키 갱신 경로를 실행하고 신규 키 삽입은 설명 범위입니다. 트랜잭션 롤백은 기존 `/transactional`에서 학습합니다.
- EXPLAIN ANALYZE는 고정 SELECT만 실제 실행합니다. 최대 20행의 H2 실습이며 운영 DB 성능·MariaDB 계획·성능 개선 수치를 검증하지 않습니다.
- 페이징은 고유 id 한 개의 커서입니다. 행 입력을 바꿔 삽입 전후를 비교하지만 실제 동시 요청·스냅샷·복합 커서는 실행하지 않습니다.
- 날짜는 TIMESTAMP(9)이며 UTC·시간대·DST 변환은 하지 않습니다. 다른 DB의 날짜·UPSERT·실행 계획 문법은 같다고 가정하지 않습니다.
- MyBatis는 서비스 생성 시 Mapper를 한 번 등록합니다. 요청 전용 JDBC 연결로 세션을 열고 서비스에서 닫습니다. Spring 관리 세션이나 `@Transactional` 연동이 아닙니다. XML은 constructor resultMap으로 record를 매핑하며 값은 `#{}`만 사용합니다. ids=[]에는 `AND 1=0`을 생성해 전체 조회를 방지합니다. 캐시·배치·N+1은 실행하지 않습니다.

## 구현과 디버깅 위치

- 콘텐츠·기본 입력: `frontend/src/lib/sql-topics.json`, 조회 함수 `sql-topics.ts`
- 페이지: `frontend/src/app/sql/<topic>/page.tsx`, 공통 본문 `components/sql-topic-content.tsx`
- 등록: `study-pages.ts`, `debug-lab-catalog.ts`의 `interactive: sql`
- 실습: `components/sql-topic-lab.tsx`; JSON 수정·상태·오류·실제 SQL·표·원시 요청/결과
- Java: `learning/sql/SqlTopicController.run` → `SqlTopicService.run`, `seed`, `query`, `mutations`, `mapped`
- MyBatis: `SqlEmployeeMapper.search`, `backend/src/main/resources/com/lumos/lab/learning/sql/SqlEmployeeMapper.xml`
- 결과 검증: `SqlTopicServiceTest`, HTTP 계약: `DebugLabHttpTest`, 누락 검사: `frontend/scripts/debug-labs.test.mjs`

프론트는 `test:study`, `test:labs`, `lint`, `build`, 백엔드는 `gradlew.bat test`를 실행합니다. 브라우저에서는 기본값·빈 결과·검증 오류, 모바일 표 스크롤, 테마, 메뉴 이동을 확인합니다.

## 공식 근거

- [PostgreSQL 조회](https://www.postgresql.org/docs/18/queries.html)
- [NULL 비교](https://www.postgresql.org/docs/18/functions-comparison.html)
- [윈도 함수](https://www.postgresql.org/docs/18/functions-window.html)
- [H2 명령어](https://www.h2database.com/html/commands.html)
- [MyBatis 동적 SQL](https://mybatis.org/mybatis-3/dynamic-sql.html), [XML 매핑](https://mybatis.org/mybatis-3/sqlmap-xml.html)

## 검증 기록 · 2026-12-08

- 백엔드 전체 테스트 129개 통과. 14개 주제의 기본·빈 입력, NULL·동점·경계·제약 위반·MyBatis 바인딩 및 HTTP 입력 검증을 포함합니다.
- 프론트 test:study 25개, test:labs 6개, lint·build 통과. 신규 14개 정적 라우트 생성 확인.
- 브라우저에서 14개 페이지의 기본 SQL 실행·결과 표 확인. 320·768·1024·1440px 검사 중 순위 페이지 제목 넘침을 수정하고 320px에서 재확인했습니다. 빈 결과·400 표시·다크 테마·SQL 16개 메뉴와 메뉴 이동을 확인했습니다.
- 개발계 배포, 외부 DB 실행 계획, 실제 동시성·대용량 성능은 검증하지 않았습니다.

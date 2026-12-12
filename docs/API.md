# API 계약과 통신 기준

SQL 14개 주제 API는 `POST /api/labs/sql/{topic}`입니다. 입력 제한·옵션 기본값·쿼리 결과·오류 계약은 [SQL 학습 가이드](sql-learning.md)에 명시합니다.

## SQL 집계·윈도 함수 비교

`POST /api/labs/sql-group-window`: `employees`는 필수 1~20개이며 각 원소는 null이 아닌 `{name, department, salary}`입니다. name·department는 공백만으로 구성할 수 없는 1~20자, salary는 JSON 정수 0~1000000입니다. 누락·null·범위 위반·소수·숫자 문자열은 400입니다. 성공은 `ApiResponse.data`에 `groupBy`(department, totalSalary, employeeCount), `partitionBy`(id, name, department, salary, totalSalary, employeeCount, runningSalary, salaryRank), `scope`를 반환합니다. id는 입력 순서 1부터, 누적 합계는 부서별 id 순서, 순위는 부서별 급여 내림차순 RANK입니다. 그룹은 부서순, 상세는 id순입니다. 구현과 브레이크포인트: `learning/SqlComparisonLabController.java`의 run·groupBy·partitionBy.

## 2026-10-04 학습 API

모두 POST JSON, 성공은 HTTP 200과 ApiResponse.data입니다. 필수 값 누락·null·범위·허용 값 위반은 400입니다. 새 API의 숫자는 JSON 정수만 허용하며 소수·숫자 문자열을 자동 변환하지 않습니다. boolean 플래그도 예시대로 명시합니다. Bean Validation·업무 규칙 오류는 공통 ApiResponse, JSON 역직렬화 오류는 프레임워크의 400 응답일 수 있습니다. 실험 중 거절·권한 금지·도구 실패는 정상 계산 결과의 status이며 HTTP 오류와 구분합니다.

| 경로 | 입력 | 주요 결과 | 구현 |
| --- | --- | --- | --- |
| /api/labs/kafka-acks | acks=0/1/all 문자열, replicas·inSyncReplicas·minInSyncReplicas 1~5, replicasWithRecord 0~ISR, leaderFailed | producerResult, requiredCopies, acceptedCopies, survivingCopies, observation, scope | KafkaAckLabController.run |
| /api/labs/enums | day·selectedDays의 각 이름 1~12자, selectedDays 1~20개. MONDAY~SUNDAY 대문자만 | name, ordinal, code, weekend, allValues, orderedDistinct, counts | EnumLabController.run·parse |
| /api/labs/array-pipeline | values 정수 1~30개, 각 -10000~10000 | numericSorted, doubled, evens, sum | ArrayPipelineLabController.run |
| /api/labs/agent-loop | pattern=single-shot/reflexive/verifier-gated, values 정수 1~10개(-100~100), proposedTotal -1000~1000, maxAttempts 1~5, toolAllowed·failTool | status, candidate, attempts, trace, scope | AgentLabController.loop |
| /api/labs/agent-context | query 1~80자, tool=none/read-metrics/write-report, toolAllowed·userApproved·failTool | sources(id/keyword/text), toolStatus, toolOutput, trace, scope | AgentLabController.context |

Kafka: ISR·minISR는 replicas 이하여야 합니다. acks=all에서 최소 ISR 미달이면 기록을 수락하지 않습니다. 고정 ISR 전체 확인이 완료 조건이며 minISR만큼 기다리는 모형이 아닙니다. 0보다 큰 사본 수는 리더를 포함하고, 손실은 쓰기 판정 뒤 발생합니다. 네트워크·타임아웃·ELR·선출·소비자와 fsync는 생략합니다.

Agent loop: attempts는 최초·수정 초안 개수입니다. 정답이면 즉시 종료합니다. single-shot은 UNVERIFIED, 검증 게이트는 PASSED/REJECTED, 수정 흐름은 상한→권한→실패 순으로 확인해 LIMIT_REACHED/TOOL_DENIED/TOOL_ERROR를 반환합니다. 로컬 계산기 수정은 최대 한 번이며 LLM을 호출하지 않습니다.

Agent context: 공백·기호로 구분된 영문 cache/queue/rag 키워드를 대소문자 없이 고정 문서에서 찾습니다. none은 SKIPPED, 권한 금지는 DENIED, 쓰기 미승인은 APPROVAL_REQUIRED입니다. 승인 뒤에도 PREVIEW_ONLY이며 저장하지 않습니다. read-metrics는 READ_FIXTURE, 실패 주입은 TOOL_ERROR입니다. 사용자가 보낸 권한 플래그는 교육용으로 실제 인증·인가가 아닙니다.

FastAPI는 기존 /api/labs/examples/pricing을 재사용합니다. 웹은 Java 계산, 다운로드한 Python 예시는 별도 FastAPI TestClient 실행입니다. Python 입력 검증 오류는 기본 422이고 Java 실습은 400입니다.

접속 대기열 모형은 `POST /api/labs/waiting-room`입니다. 요청별 이력과 가상 시계로 실행하며 입력 범위·응답·실패 처리·운영 경계는 [가상 대기실 API 계약](waiting-room.md)에 명시합니다.

## 기본 주소와 구현 위치

프론트는 [API_BASE_URL](../frontend/src/constants/api.ts)의 `NEXT_PUBLIC_API_BASE_URL`을 사용하며 미설정 시 `http://localhost:8080`입니다. 기존 경로는 `/api/...`이고 공통 `/api/v1` 접두사를 새로 도입하지 않습니다. 공개 개발계 주소와 주입 방법은 [환경 가이드](database-environments.md)에 있습니다.

REST API는 Spring MVC Controller와 요청·응답 record가 계약 원본입니다. gRPC는 [lumos_lab.proto](../backend/src/main/proto/lumos_lab.proto)가 별도 계약이며 JSON 응답 규칙을 그대로 적용하지 않습니다.

## 공통 JSON 응답

[ApiResponse](../backend/src/main/java/com/lumos/lab/common/ApiResponse.java)는 `success`, `data`, `message`를 사용합니다. 템플릿의 `error.code`·`error.message` 구조는 현재 계약이 아닙니다.

성공 형태의 예시:

```json
{
  "success": true,
  "data": { "status": "UP", "service": "lumos-lab-backend", "checkedAt": "실행 시각" },
  "message": null
}
```

`GET /api/health`는 실제로 위 data 필드를 생성하며 `checkedAt`은 실행 시 ISO 시각 문자열입니다. 위 문자열은 형태 설명용 자리표시자이며 실제 응답 기록이 아닙니다.

검증 실패 형태:

```json
{ "success": false, "data": null, "message": "필드 또는 요청에 대한 오류 설명" }
```

[GlobalExceptionHandler](../backend/src/main/java/com/lumos/lab/common/GlobalExceptionHandler.java)는 Bean Validation 실패와 `IllegalArgumentException`을 HTTP 400으로 반환합니다. 첫 필드 오류 또는 예외 메시지를 사용하며, 그 밖의 JSON 파싱 오류·미처리 예외·404까지 동일 형식을 보장하지는 않습니다. 실제 실패 계약은 해당 Controller·Service와 테스트를 함께 확인합니다.

프론트 공통 [requestJson](../frontend/src/services/http.ts)은 `response.ok`, `body.success`, truthy `body.data`를 모두 요구합니다. `false`, `0`, 빈 문자열, `null`을 정상 data로 반환하는 새 API에는 이 헬퍼를 그대로 사용할 수 없습니다. 일부 페이지의 개별 fetch 구현도 수정 대상에서 직접 확인합니다.

## 대표 엔드포인트

| 메서드·경로 | 역할 | 계약 원본 |
| --- | --- | --- |
| `GET /api/health` | 서비스 상태 응답 | [HealthController](../backend/src/main/java/com/lumos/lab/health/HealthController.java) |
| `GET /api/database/info` | DB 정보 확인 | [DatabaseInfoController](../backend/src/main/java/com/lumos/lab/database/DatabaseInfoController.java) |
| `GET /api/algorithms/search/types` | 검색 알고리즘 종류 | [SearchController](../backend/src/main/java/com/lumos/lab/algorithm/search/SearchController.java) |
| `POST /api/algorithms/search` | 입력 배열 검색 | 같은 Controller 및 SearchRequest·SearchResponse |
| `GET/POST/DELETE /api/rag/documents` | 모의 문서 목록·등록·전체 삭제 | [RagController](../backend/src/main/java/com/lumos/lab/concept/rag/RagController.java) |
| `POST /api/rag/vector-search`, `/api/rag/ask` | 모의 검색·답변 | 같은 RAG Controller |
| `POST /api/backend/security-auth/login`, `/oauth/callback` | JWT·OAuth 학습 | [SecurityAuthController](../backend/src/main/java/com/lumos/lab/concept/securityauth/SecurityAuthController.java) |
| `GET /api/backend/security-auth/protected` | Authorization·requiredRole 학습 | 같은 보안 학습 Controller |

전체 API 목록을 이 표에 중복 관리하지 않습니다. 학습 패널 연결은 [debug-lab-catalog.ts](../frontend/src/lib/debug-lab-catalog.ts), 엔드포인트 계약은 해당 백엔드 Controller가 기준입니다.

검색 요청 DTO는 필수 `type`, 비어 있지 않은 정수 목록 `numbers`, 필수 정수 `target`입니다. `type`의 허용 값은 `/types`와 실제 enum을 확인합니다. 응답 data에는 `type`, `original`, `searchedArray`, `target`, `found`, `index`, `comparisons`, `steps`, `elapsedNanos`가 있습니다. 입력 전처리·검색 실패의 상세 의미는 Service와 테스트를 기준으로 하며 수치 결과를 문서에서 고정하지 않습니다.

## 인증·실행 경계

보안 학습 API를 사이트 전체 로그인 체계로 취급하지 않습니다. RAG API는 실제 외부 LLM·벡터 DB 호출 계약이 아닙니다. 문서 삭제 등 변경 작업은 실습 상태에 영향을 주므로 검증 시 데이터 범위를 확인합니다. 현재 보안 범위와 환경변수 규칙은 [SECURITY](SECURITY.md)를 따릅니다.

새 API는 기존 경로와 응답 구조를 보존하고 요청·성공·실패·입력 제한·로딩 표시·디버깅 위치를 연결합니다. 보호가 필요한 새 기능은 서버 인증·인가를 별도로 구현해야 하며, 가이드의 상태 코드 표나 요청 제한 예시를 구현된 기능으로 복사하지 않습니다.

## Java 참조 실습

`POST /api/labs/stack-heap`은 `{"initialAge":20,"nextAge":30,"reassign":false}` 형태의 JSON 요청을 받습니다. 두 나이는 필수 정수 0~150이며 누락·null·범위 밖 값은 HTTP 400입니다. reassign 생략 시 false입니다. 응답 data에는 callerAgeAfter, calleeAgeBeforeReturn, sameReferenceBeforeReturn, steps, scope가 있습니다. 실제 Java 참조를 비교하며 메모리 주소나 GC를 측정하지 않습니다. 구현: [StackHeapController](../backend/src/main/java/com/lumos/lab/stackheap/StackHeapController.java), [StackHeapService](../backend/src/main/java/com/lumos/lab/stackheap/StackHeapService.java).

## 2026-09-30 상세 학습 API

모두 POST JSON이며 `ApiResponse`로 응답합니다. 상태는 요청 내부에만 있고 외부 인프라를 호출하지 않습니다. 숫자·문자열·목록 제한 위반은 Bean Validation으로 HTTP 400을 반환합니다. 현재 HTTP 역직렬화에서는 boolean을 생략하거나 null로 보내면 400일 수 있으므로 예시의 모든 플래그를 명시합니다. 계약 원본은 `backend/src/main/java/com/lumos/lab/learning/`의 아래 Controller입니다.

| 경로 | 입력 제한 | 주요 data·실행 범위 | Controller |
| --- | --- | --- | --- |
| `/api/labs/reconcile` | desired/current/slots 필수 0~10, imageAvailable/readinessPass | create/delete/pending/running/ready/steps/scope. 전체 Pod에 동일 실행 조건을 적용하는 계산 | ReconcileLabController |
| `/api/labs/kubernetes-route` | host 1~50자, selector/podLabel 1~30자, ready/controllerPresent | outcome/routable/scope. lab.example host와 label·Ready 조건 비교 | ReconcileLabController |
| `/api/labs/records` | name 1~30자, tags 필수 최대 10개·각 1~20자, append 1~20자, defensiveCopy | 값 동등성·변경 전후 목록. 실제 record 실행 | RecordLabController |
| `/api/labs/consumer-groups` | partitions 1~10, groupIds 1~10개·각 1~30자 | assignments/groups/idleConsumers/scope. 그룹별 독립 순환 배정 | ConsumerGroupLabController |
| `/api/labs/load-balance` | strategy round-robin 또는 least-connections, connections 1~10개·각 0~100, requests 1~30 | assignments/connectionsAfter/scope. 새 연결은 종료되지 않으며 동률은 낮은 인덱스 우선 | LoadBalanceLabController |
| `/api/labs/reverse-list` | 정수 1~20개를 입력하세요. steps는 현재 값과 보관한 다음 값, 새로 연결한 값을 보여 줍니다. 단일 연결 리스트 전체 뒤집기만 실행합니다. | steps/reversed | StudyPatternController.reverse |
| `/api/labs/vector-probes` | 정수 좌표 x는 0~100, 탐색할 군집 수 probes는 1 또는 2입니다. 고정된 1차원 데이터에서 절대 거리로 비교합니다. 임베딩 생성과 벡터 DB 호출은 생략합니다. | candidates/exact/approximate/hit | StudyPatternController.search |
| `/api/labs/loop-counts` | 정수 n은 1~1,000,000입니다. 두 배 증가 횟수는 반복문으로 세고 다른 값은 식으로 계산합니다. 실행 시간 측정이나 재귀 호출은 하지 않습니다. | linear/square/triangle/doublings/linearTimesDoublings | StudyPatternController.counts |
| `/api/labs/document-check` | required는 1~15개, present는 0~30개입니다. 각 이름은 공백만으로 구성할 수 없고 최대 64자입니다. 대소문자를 구분해 이름만 비교하며 파일과 저장소에는 접근하지 않습니다. | missing/complete | StudyPatternController.check |
| `/api/labs/token-probabilities` | logits 1~10개·각 -20~20, temperature 0.1~2, 유한 숫자 | probabilities/scope. 안정화 softmax, 실제 LLM 추론 아님 | TokenProbabilityLabController |
| `/api/labs/latency` | samplesMs 1~100개·각 0~60000, thresholdMs 0~60000 | count/meanMs/p50Ms/p95Ms/p99Ms/overThreshold/overThresholdRate/scope. nearest-rank, 임계값 엄격 초과, 비율 0~1 | LatencyLabController |

React Hooks는 기존 `/api/labs/task`, 캐싱은 `/api/labs/examples/cache`, 인증은 `/api/backend/security-auth/login`과 `/protected`를 재사용합니다. 인증 모형의 실패는 HTTP 400이며 운영 Spring Security의 401/403 처리 구현이 아닙니다. 입력 예시·실행 패널·브레이크포인트는 `debug-lab-catalog.ts`와 해당 페이지가 연결합니다.

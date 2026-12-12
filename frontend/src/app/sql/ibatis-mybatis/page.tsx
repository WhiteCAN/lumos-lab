import Link from "next/link";
import { DatabaseIcon } from "lucide-react";
import { CodeBlock, ComparisonTable, ReferencePage } from "@/components/reference-page";
import { getStudyMetadata } from "@/lib/study-pages";

export const metadata = getStudyMetadata("/sql/ibatis-mybatis");

export default function IbatisMybatisPage() {
  return <ReferencePage pageHref="/sql/ibatis-mybatis" label="SQL · Java 매핑 프레임워크"
    description="MyBatis(마이바티스)는 iBATIS(아이바티스)에서 이어진 후속 프로젝트입니다. 둘 다 직접 작성한 SQL과 Java 객체를 연결합니다. 실무에서 말하는 차이는 주로 구형 iBATIS 2와 MyBatis 3의 API·XML 문법 차이입니다."
    icon={DatabaseIcon} colorClass="bg-emerald-50/70 dark:bg-emerald-950/20">
    <section className="rounded-lg border bg-card p-5 text-sm leading-7">
      <h2 className="text-xl font-semibold">이름만 바뀐 것과 버전 차이를 구분하기</h2>
      <p className="mt-3">2010년 iBATIS 개발팀이 MyBatis로 이동했습니다. iBATIS 3도 존재했으므로 “iBATIS에는 Mapper 인터페이스가 없었다”처럼 이름만으로 모든 버전을 구분하면 부정확합니다. 아래 표와 코드는 <strong>Java iBATIS 2 → MyBatis 3</strong> 전환 기준입니다.</p>
      <p className="mt-2">공통 역할은 SQL 실행·파라미터 바인딩·결과 매핑의 반복 작업을 줄이는 것입니다. JPA처럼 엔티티 변경 감지로 UPDATE를 자동 생성하는 방식은 아닙니다. SQL과 조인, 인덱스 활용은 개발자가 설계합니다.</p>
    </section>
    <ComparisonTable columns={["iBATIS 2", "MyBatis 3"]} rows={[
      { topic: "중심 API", values: ["SqlMapClient · queryForObject / queryForList", "SqlSessionFactory · SqlSession · selectOne / selectList"] },
      { topic: "호출 방식", values: ["문자열 statement ID를 이용하는 DAO 방식이 대표적", "Mapper 인터페이스 메서드 호출 지원. 문자열 ID 호출도 가능"] },
      { topic: "XML 루트", values: ["<sqlMap namespace=\"Employee\">", "<mapper namespace=\"example.EmployeeMapper\">"] },
      { topic: "타입 속성", values: ["parameterClass / resultClass", "parameterType / resultType (상세 매핑은 resultMap)"] },
      { topic: "값 바인딩", values: ["#department#", "#{department}"] },
      { topic: "문자열 치환", values: ["$column$", "${column} — 사용자 입력 직접 치환 금지"] },
      { topic: "동적 SQL", values: ["dynamic · isNotEmpty · isEqual · iterate 등", "if · choose/when/otherwise · where/trim/set · foreach 등"] },
      { topic: "전환 작업", values: ["기존 설정·DAO·매핑·트랜잭션 확인", "XML·호출 API·Spring 연동을 함께 변경하고 회귀 검증"] },
    ]} />
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <CodeBlock title="iBATIS 2 · XML 조각 (설명용)" language="xml" code={`<sqlMap namespace="Employee">
  <select id="findByDepartment"
          parameterClass="java.util.Map"
          resultClass="java.util.HashMap">
    SELECT id, name, department, salary
    FROM employees
    WHERE department = #department#
    ORDER BY id
  </select>
</sqlMap>`} />
      <CodeBlock title="MyBatis 3 · 같은 조회의 XML 조각 (설명용)" language="xml" code={`<mapper namespace="example.EmployeeMapper">
  <select id="findByDepartment" resultType="java.util.HashMap">
    SELECT id, name, department, salary
    FROM employees
    WHERE department = #{department}
    ORDER BY id
  </select>
</mapper>`} />
    </div>
    <CodeBlock title="Java 호출 비교 · 설정과 세션 획득은 생략" language="java" code={`// iBATIS 2: sqlMapClient는 기존 설정으로 생성한 SqlMapClient
Map<String, Object> params = new HashMap<>();
params.put("department", "개발");
List<?> rows = sqlMapClient.queryForList("Employee.findByDepartment", params);

// MyBatis 3: example 패키지의 Mapper 인터페이스
public interface EmployeeMapper {
    List<Map<String, Object>> findByDepartment(
        @Param("department") String department);
}
// @Param은 org.apache.ibatis.annotations.Param
// session은 SqlSessionFactory에서 획득한 SqlSession
EmployeeMapper mapper = session.getMapper(EmployeeMapper.class);
List<Map<String, Object>> rows = mapper.findByDepartment("개발");
// Mapper 등록·XML 로딩·세션 종료 또는 Spring 관리 설정이 별도로 필요합니다.`} />
    <CodeBlock title="동적 WHERE · 조건이 없을 때도 문법이 맞게" language="xml" code={`<!-- iBATIS 2: parameterClass="java.util.Map"인 select 내부 -->
SELECT id, name FROM employees
<dynamic prepend="WHERE">
  <isNotEmpty property="department" prepend="AND">
    department = #department#
  </isNotEmpty>
</dynamic>

<!-- MyBatis 3: @Param("department")로 전달한 select 내부 -->
SELECT id, name FROM employees
<where>
  <if test="department != null and department != ''">
    AND department = #{department}
  </if>
</where>
<!-- where는 내용이 있을 때 WHERE를 붙이고 맨 앞 AND/OR를 제거합니다. -->`} />
    <section className="rounded-lg border bg-card p-5 text-sm leading-7">
      <h2 className="text-xl font-semibold">파라미터 바인딩과 SQL 문자열 치환</h2>
      <p className="mt-3">MyBatis의 <code>{"#{department}"}</code>는 값을 PreparedStatement 파라미터로 바인딩합니다. <code>{"${department}"}</code>는 텍스트를 SQL에 직접 넣습니다. 사용자 입력을 후자로 연결하면 SQL 주입 위험이 있습니다. 테이블명·정렬 열 같은 식별자는 값 바인딩으로 대체할 수 없으므로 서버의 허용 목록에서 선택해야 합니다.</p>
      <h3 className="mt-4 font-semibold">위 API에서 확인할 수 있는 부분</h3>
      <p className="mt-2">기존 SQL 실습을 재사용합니다. name에 작은따옴표가 포함된 문자열을 넣어도 SQL 코드가 아니라 데이터로 저장·조회되는지 확인하세요. employees의 급여·부서를 바꾸면 집계 결과도 달라집니다. 실제 실행은 <strong>JDBC PreparedStatement + H2</strong>이며 iBATIS·MyBatis 의존성이나 XML Mapper를 실행하지 않습니다. 위 XML과 Java 코드는 구조 비교용 조각이며 완성된 실행 프로젝트가 아닙니다.</p>
      <p className="mt-2">브레이크포인트는 SqlComparisonLabController.run의 setString·executeBatch와 groupBy·partitionBy입니다. 직접 JDBC에서는 ResultSet을 Java record로 옮기는 코드를 작성하며, MyBatis에서는 이 매핑을 resultType·resultMap으로 선언할 수 있습니다.</p>
    </section>
    <section className="rounded-lg border bg-card p-5 text-sm leading-7">
      <h2 className="text-xl font-semibold">전환할 때 확인할 것 · 면접 답변</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li>라이브러리만 교체해서 끝나지 않습니다. 설정 DTD·XML 속성·바인딩 문법·DAO 호출·Spring 트랜잭션 연동을 함께 확인합니다.</li>
        <li>namespace와 Mapper의 전체 클래스명, statement id와 메서드명, 여러 인자의 @Param 이름을 맞춥니다. 인터페이스를 써도 XML 오타·SQL 오류까지 모두 컴파일 때 검출되는 것은 아닙니다.</li>
        <li>조회 결과·null·동적 조건·배치·생성 키·커밋/롤백을 비교합니다. 단순 이름 변경으로 성능이 좋아진다고 단정하지 않습니다.</li>
      </ul>
      <blockquote className="mt-4 border-l-4 pl-4">“둘 다 SQL Mapper이고, MyBatis는 iBATIS의 후속 프로젝트입니다. iBATIS 2와 비교하면 SqlMapClient 중심 호출에서 SqlSession과 Mapper 인터페이스 방식으로 발전했고, 파라미터와 동적 SQL 문법이 달라졌습니다. 전환 시 XML뿐 아니라 트랜잭션과 조회 결과도 검증해야 합니다.”</blockquote>
      <p className="mt-3">꼬리 질문: “MyBatis는 JPA와 어떻게 다른가요?” → “MyBatis는 직접 작성한 SQL을 중심으로 객체에 매핑하고, JPA는 객체·관계 매핑과 영속성 컨텍스트를 중심으로 동작합니다. MyBatis에서 객체 값만 바꿨다고 자동으로 DB가 갱신되지는 않습니다.”</p>
    </section>
    <p className="text-sm leading-7"><Link className="underline" href="/sql/group-by-partition-by">이어서: GROUP BY와 PARTITION BY 차이</Link></p>
    <p className="text-sm leading-7 text-muted-foreground">공식 근거: <a className="underline" href="https://ibatis.apache.org/">iBATIS 이전 안내</a>, <a className="underline" href="https://mybatis.org/mybatis-3/getting-started.html">MyBatis 시작하기</a>, <a className="underline" href="https://mybatis.org/mybatis-3/dynamic-sql.html">동적 SQL</a>.</p>
  </ReferencePage>;
}

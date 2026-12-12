package com.lumos.lab.learning.sql;

import org.apache.ibatis.mapping.Environment;
import org.apache.ibatis.session.*;
import org.apache.ibatis.transaction.jdbc.JdbcTransactionFactory;
import org.apache.ibatis.datasource.unpooled.UnpooledDataSource;
import org.springframework.stereotype.Service;
import java.sql.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
public class SqlTopicService {
    public static final Set<String> TOPICS = Set.of("joins", "where-having", "null", "exists-in", "subquery-cte",
            "case", "union", "ranking", "window", "pagination", "explain", "dates", "dml", "mybatis");
    public record QueryResult(String title, String sql, List<Object> parameters, List<String> columns,
                              List<List<Object>> rows) {}
    public record Result(String engine, String scope, List<QueryResult> results) {}
    private final SqlSessionFactory mapperFactory;

    public SqlTopicService() {
        var config = new Configuration(new Environment("sql-lab", new JdbcTransactionFactory(),
                new UnpooledDataSource("org.h2.Driver", "jdbc:h2:mem:", null)));
        config.addMapper(SqlEmployeeMapper.class);
        mapperFactory = new SqlSessionFactoryBuilder().build(config);
    }

    public Result run(String topic, SqlTopicController.Request input) throws SQLException {
        if (!TOPICS.contains(topic)) throw new IllegalArgumentException("지원하지 않는 SQL 주제입니다.");
        var ids = new HashSet<Integer>();
        for (var row : input.rows()) {
            if (!ids.add(row.id())) throw new IllegalArgumentException("rows의 id는 중복될 수 없습니다.");
            timestamp(row.joinedAt());
        }
        int threshold = input.threshold() == null ? 300 : input.threshold();
        int offset = input.offset() == null ? 2 : input.offset();
        int size = input.pageSize() == null ? 2 : input.pageSize();
        int after = input.afterId() == null ? 20 : input.afterId();
        var out = new ArrayList<QueryResult>();
        try (var connection = DriverManager.getConnection("jdbc:h2:mem:")) {
            String engine = "H2 " + connection.getMetaData().getDatabaseProductVersion();
            seed(connection, input.rows());
            out.add(query(connection, "입력 사원", "SELECT * FROM employees ORDER BY id"));
            switch (topic) {
                case "joins" -> {
                    out.add(query(connection, "INNER JOIN", "SELECT d.code, e.id, e.name FROM departments d INNER JOIN employees e ON e.department=d.code ORDER BY d.code,e.id"));
                    out.add(query(connection, "LEFT JOIN · ON 조건", "SELECT d.code, e.id, e.salary FROM departments d LEFT JOIN employees e ON e.department=d.code AND e.salary>=? ORDER BY d.code,e.id", threshold));
                    out.add(query(connection, "LEFT JOIN · WHERE 조건", "SELECT d.code, e.id, e.salary FROM departments d LEFT JOIN employees e ON e.department=d.code WHERE e.salary>=? ORDER BY d.code,e.id", threshold));
                }
                case "where-having" -> {
                    out.add(query(connection, "WHERE · 집계 전", "SELECT department,SUM(salary) AS total FROM employees WHERE salary>=? GROUP BY department ORDER BY department", threshold));
                    out.add(query(connection, "HAVING · 집계 후", "SELECT department,SUM(salary) AS total FROM employees GROUP BY department HAVING SUM(salary)>=? ORDER BY department", threshold));
                }
                case "null" -> {
                    out.add(query(connection, "NULL 비교", "SELECT id,salary,salary=NULL AS equals_null,salary IS NULL AS is_null,COALESCE(salary,0) AS filled FROM employees ORDER BY id"));
                    out.add(query(connection, "NULL과 집계", "SELECT COUNT(*) AS all_rows,COUNT(salary) AS known_salary,SUM(salary) AS total,AVG(salary) AS known_average,AVG(COALESCE(salary,0)) AS filled_average FROM employees"));
                }
                case "exists-in" -> {
                    for (var operator : List.of("IN", "NOT IN")) out.add(query(connection, operator,
                            "SELECT code FROM departments WHERE code " + operator + " (SELECT department FROM employees) ORDER BY code"));
                    out.add(query(connection, "EXISTS", "SELECT code FROM departments d WHERE EXISTS (SELECT 1 FROM employees e WHERE e.department=d.code) ORDER BY code"));
                    out.add(query(connection, "NOT EXISTS", "SELECT code FROM departments d WHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.department=d.code) ORDER BY code"));
                }
                case "subquery-cte" -> {
                    out.add(query(connection, "상관 서브쿼리", "SELECT id,name,salary FROM employees e WHERE salary>(SELECT AVG(salary) FROM employees x WHERE x.department=e.department) ORDER BY id"));
                    out.add(query(connection, "CTE와 JOIN", "WITH averages AS (SELECT department,AVG(salary) AS average_salary FROM employees GROUP BY department) SELECT e.id,e.name,e.salary FROM employees e JOIN averages a ON a.department=e.department WHERE e.salary>a.average_salary ORDER BY e.id"));
                }
                case "case" -> {
                    out.add(query(connection, "CASE 분류", "SELECT id,salary,CASE WHEN salary IS NULL THEN '미입력' WHEN salary>=? THEN '기준 이상' ELSE '기준 미만' END AS band FROM employees ORDER BY id", threshold));
                    out.add(query(connection, "조건부 집계", "SELECT department,SUM(CASE WHEN salary>=? THEN 1 ELSE 0 END) AS high_count,SUM(CASE WHEN salary<? THEN 1 ELSE 0 END) AS low_count,SUM(CASE WHEN salary IS NULL THEN 1 ELSE 0 END) AS missing_count FROM employees GROUP BY department ORDER BY department", threshold, threshold));
                }
                case "union" -> {
                    for (var operator : List.of("UNION", "UNION ALL")) out.add(query(connection, operator,
                            "SELECT department FROM employees WHERE id<=20 " + operator + " SELECT department FROM employees WHERE id>=20 ORDER BY department"));
                }
                case "ranking" -> {
                    String ranked = "SELECT id,name,department,salary,ROW_NUMBER() OVER(PARTITION BY department ORDER BY salary DESC NULLS LAST,id) AS row_num,RANK() OVER(PARTITION BY department ORDER BY salary DESC NULLS LAST) AS salary_rank,DENSE_RANK() OVER(PARTITION BY department ORDER BY salary DESC NULLS LAST) AS dense_rank FROM employees";
                    out.add(query(connection, "세 가지 순위", ranked + " ORDER BY department,salary DESC NULLS LAST,id"));
                    out.add(query(connection, "부서별 상위 2등까지 · 동점 포함", "SELECT * FROM (" + ranked + ") ranked WHERE salary_rank<=2 ORDER BY department,salary_rank,id"));
                }
                case "window" -> {
                    out.add(query(connection, "이전·다음·누적", "SELECT id,salary,LAG(salary) OVER(ORDER BY id) AS previous_salary,LEAD(salary) OVER(ORDER BY id) AS next_salary,salary-LAG(salary) OVER(ORDER BY id) AS difference,SUM(salary) OVER(ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total FROM employees ORDER BY id"));
                    out.add(query(connection, "ROWS와 RANGE · 급여 동점", "SELECT id,salary,SUM(salary) OVER(ORDER BY salary NULLS LAST,id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS rows_total,SUM(salary) OVER(ORDER BY salary NULLS LAST RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS range_total FROM employees ORDER BY salary NULLS LAST,id"));
                }
                case "pagination" -> {
                    out.add(query(connection, "OFFSET", "SELECT id,name FROM employees ORDER BY id LIMIT ? OFFSET ?", size, offset));
                    out.add(query(connection, "Keyset · 마지막 id 이후", "SELECT id,name FROM employees WHERE id>? ORDER BY id LIMIT ?", after, size));
                }
                case "explain" -> {
                    out.add(query(connection, "인덱스 생성 전 · H2", "EXPLAIN ANALYZE SELECT id,salary FROM employees WHERE salary>=? ORDER BY salary,id", threshold));
                    try (var s=connection.createStatement()) { s.execute("CREATE INDEX idx_salary ON employees(salary,id)"); }
                    out.add(query(connection, "인덱스 생성 후 · H2", "EXPLAIN ANALYZE SELECT id,salary FROM employees WHERE salary>=? ORDER BY salary,id", threshold));
                    out.add(query(connection, "동일 쿼리 결과", "SELECT id,salary FROM employees WHERE salary>=? ORDER BY salary,id", threshold));
                }
                case "dates" -> {
                    var from=timestamp(input.from()==null ? "2026-01-01T00:00:00" : input.from());
                    var until=timestamp(input.until()==null ? "2026-02-01T00:00:00" : input.until());
                    if (!from.before(until)) throw new IllegalArgumentException("from은 until보다 이전이어야 합니다.");
                    out.add(query(connection, "이상·미만 · 권장 기간 경계", "SELECT id,joined_at FROM employees WHERE joined_at>=? AND joined_at<? ORDER BY joined_at,id", from,until));
                    out.add(query(connection, "BETWEEN · 끝 경계 포함", "SELECT id,joined_at FROM employees WHERE joined_at BETWEEN ? AND ? ORDER BY joined_at,id", from,until));
                }
                case "dml" -> mutations(connection, out, input.targetId()==null ? 10 : input.targetId(), threshold);
                case "mybatis" -> mapped(connection, out, input);
                default -> throw new IllegalArgumentException("지원하지 않는 SQL 주제입니다.");
            }
            return new Result(engine,
                    "요청별 메모리 DB에서 실제 실행. 부서 기준표는 A·B·C. 입력·표는 요청 후 폐기됩니다. 임의 SQL·외부 DB·성능 벤치마크·Spring 트랜잭션 연동은 실행하지 않습니다.", out);
        }
    }

    private static Timestamp timestamp(String value) {
        try { return Timestamp.valueOf(LocalDateTime.parse(value)); }
        catch (DateTimeParseException | IllegalArgumentException e) { throw new IllegalArgumentException("날짜는 시간대 없는 ISO 형식(예: 2026-01-01T00:00:00)이어야 합니다."); }
    }

    private void seed(Connection connection, List<SqlTopicController.Row> rows) throws SQLException {
        try (var s=connection.createStatement()) {
            s.execute("CREATE TABLE departments(code VARCHAR(20) PRIMARY KEY)");
            s.execute("INSERT INTO departments VALUES('A'),('B'),('C')");
            s.execute("CREATE TABLE employees(id INT PRIMARY KEY,name VARCHAR(20) NOT NULL,department VARCHAR(20),salary INT CHECK(salary>=0),joined_at TIMESTAMP(9) NOT NULL)");
        }
        try (var s=connection.prepareStatement("INSERT INTO employees VALUES(?,?,?,?,?)")) {
            for (var row:rows) {
                s.setInt(1,row.id()); s.setString(2,row.name()); s.setString(3,row.department());
                s.setObject(4,row.salary(),Types.INTEGER); s.setTimestamp(5,timestamp(row.joinedAt())); s.addBatch();
            }
            s.executeBatch();
        }
    }

    private QueryResult query(Connection connection, String title, String sql, Object... parameters) throws SQLException {
        var columns=new ArrayList<String>(); var rows=new ArrayList<List<Object>>();
        try (var s=connection.prepareStatement(sql)) {
            for(int i=0;i<parameters.length;i++) s.setObject(i+1,parameters[i]);
            try(var r=s.executeQuery()) {
                var meta=r.getMetaData();
                for(int i=1;i<=meta.getColumnCount();i++) columns.add(meta.getColumnLabel(i).toLowerCase(Locale.ROOT));
                while(r.next()) { var row=new ArrayList<Object>(); for(int i=1;i<=meta.getColumnCount();i++) row.add(display(r.getObject(i))); rows.add(row); }
            }
        }
        return new QueryResult(title,sql,Arrays.stream(parameters).map(SqlTopicService::display).toList(),columns,rows);
    }
    private static Object display(Object value) { return value instanceof Timestamp time ? time.toLocalDateTime().toString() : value; }

    private void mutation(Connection c,List<QueryResult> out,String title,String sql,Object... params) throws SQLException {
        try(var s=c.prepareStatement(sql)) {
            for(int i=0;i<params.length;i++) s.setObject(i+1,params[i]);
            int affected=s.executeUpdate();
            out.add(new QueryResult(title,sql,Arrays.asList(params),List.of("affected_rows"),List.of(List.of(affected))));
        }
    }
    private void rejected(Connection c,List<QueryResult> out,String title,String sql) throws SQLException {
        try(var s=c.createStatement()) {
            s.executeUpdate(sql);
            throw new IllegalStateException("제약조건 위반 예제가 거절되지 않았습니다.");
        } catch(SQLException e) {
            if(!e.getSQLState().startsWith("23")) throw e;
            out.add(new QueryResult(title,sql,List.of(),List.of("status","sql_state"),List.of(List.of("제약조건 위반 거절",e.getSQLState()))));
        }
    }
    private void mutations(Connection c,List<QueryResult> out,int target,int salary) throws SQLException {
        try(var s=c.createStatement()) {
            s.execute("CREATE TABLE edits(id INT PRIMARY KEY,name VARCHAR(20) UNIQUE,department VARCHAR(20) REFERENCES departments(code),salary INT CHECK(salary>=0))");
        }
        mutation(c,out,"INSERT","INSERT INTO edits VALUES(10,'첫 사원','A',100)");
        mutation(c,out,"UPDATE · 대상 없으면 0행","UPDATE edits SET salary=? WHERE id=?",salary,target);
        rejected(c,out,"PK 중복","INSERT INTO edits VALUES(10,'다른 이름','A',100)");
        rejected(c,out,"UNIQUE 중복","INSERT INTO edits VALUES(20,'첫 사원','A',100)");
        rejected(c,out,"FK 위반","INSERT INTO edits VALUES(20,'외부 부서','Z',100)");
        rejected(c,out,"CHECK 위반","INSERT INTO edits VALUES(20,'음수 급여','A',-1)");
        mutation(c,out,"UPSERT · H2 MERGE","MERGE INTO edits KEY(id) VALUES(10,'첫 사원','A',?)",salary);
        out.add(query(c,"변경 후","SELECT * FROM edits ORDER BY id"));
        mutation(c,out,"DELETE","DELETE FROM edits WHERE id=?",target);
        out.add(query(c,"삭제 후","SELECT * FROM edits ORDER BY id"));
    }

    private void mapped(Connection c,List<QueryResult> out,SqlTopicController.Request input) {
        // 요청 전용 연결을 사용하는 비 Spring 관리 세션. 이미 seed된 DB에서 읽고 세션만 닫는다.
        // JdbcTransaction이 세션 종료 시 연결도 닫는다. 엔진 정보는 run에서 미리 읽는다.
        var session=mapperFactory.openSession(c);
        try {
            var parameters=new HashMap<String,Object>(); parameters.put("department",input.department()); parameters.put("ids",input.ids());
            var bound=mapperFactory.getConfiguration().getMappedStatement(SqlEmployeeMapper.class.getName()+".search").getBoundSql(parameters);
            var values=new ArrayList<Object>();
            for(var mapping:bound.getParameterMappings()) {
                String key=mapping.getProperty(); values.add(bound.hasAdditionalParameter(key) ? bound.getAdditionalParameter(key) : parameters.get(key));
            }
            var rows=new ArrayList<List<Object>>();
            for(var e:session.getMapper(SqlEmployeeMapper.class).search(input.department(),input.ids())) rows.add(Arrays.asList(e.id(),e.name(),e.department(),e.salary()));
            out.add(new QueryResult("실제 MyBatis XML Mapper",bound.getSql().replaceAll("\\s+"," ").trim(),values,List.of("id","name","department","salary"),rows));
        } finally {
            session.close();
        }
    }
}

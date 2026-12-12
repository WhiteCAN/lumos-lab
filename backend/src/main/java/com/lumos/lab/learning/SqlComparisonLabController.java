package com.lumos.lab.learning;

import com.lumos.lab.common.ApiResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.annotation.JsonDeserialize;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

@RestController
public class SqlComparisonLabController {
    public record Employee(@NotBlank @Size(max=20) String name,
                           @NotBlank @Size(max=20) String department,
                           @JsonDeserialize(using=LabIntegerDeserializer.class)
                           @NotNull @Min(0) @Max(1000000) Integer salary) {}
    public record Request(@NotEmpty @Size(max=20) List<@NotNull @Valid Employee> employees) {}
    public record GroupRow(String department, long totalSalary, long employeeCount) {}
    public record WindowRow(int id, String name, String department, int salary,
                            long totalSalary, long employeeCount, long runningSalary, long salaryRank) {}
    public record Result(List<GroupRow> groupBy, List<WindowRow> partitionBy, String scope) {}

    @PostMapping("/api/labs/sql-group-window")
    public ApiResponse<Result> run(@Valid @RequestBody Request request) throws SQLException {
        // 이름 없는 H2 메모리 DB는 연결마다 격리되며 연결 종료 시 폐기된다.
        try (var connection = DriverManager.getConnection("jdbc:h2:mem:")) {
            try (var statement = connection.createStatement()) {
                statement.execute("CREATE TABLE employees(id INT PRIMARY KEY, name VARCHAR(20), department VARCHAR(20), salary INT)");
            }
            try (var insert = connection.prepareStatement("INSERT INTO employees VALUES (?, ?, ?, ?)")) {
                for (int i = 0; i < request.employees().size(); i++) {
                    var employee = request.employees().get(i);
                    insert.setInt(1, i + 1);
                    insert.setString(2, employee.name());
                    insert.setString(3, employee.department());
                    insert.setInt(4, employee.salary());
                    insert.addBatch();
                }
                insert.executeBatch();
            }
            return ApiResponse.ok(new Result(groupBy(connection), partitionBy(connection),
                    "요청별 H2 메모리 DB에서 고정 SQL을 실제 실행합니다. 입력은 저장하지 않으며 외부 DB·임의 SQL·성능 비교는 실행하지 않습니다."));
        }
    }

    private List<GroupRow> groupBy(Connection connection) throws SQLException {
        var rows = new ArrayList<GroupRow>();
        try (var statement = connection.createStatement(); var result = statement.executeQuery("""
                SELECT department, SUM(salary), COUNT(*)
                FROM employees GROUP BY department ORDER BY department
                """)) {
            while (result.next()) rows.add(new GroupRow(result.getString(1), result.getLong(2), result.getLong(3)));
        }
        return rows;
    }

    private List<WindowRow> partitionBy(Connection connection) throws SQLException {
        var rows = new ArrayList<WindowRow>();
        try (var statement = connection.createStatement(); var result = statement.executeQuery("""
                SELECT id, name, department, salary,
                       SUM(salary) OVER (PARTITION BY department),
                       COUNT(*) OVER (PARTITION BY department),
                       SUM(salary) OVER (PARTITION BY department ORDER BY id
                           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW),
                       RANK() OVER (PARTITION BY department ORDER BY salary DESC)
                FROM employees ORDER BY id
                """)) {
            while (result.next()) rows.add(new WindowRow(result.getInt(1), result.getString(2),
                    result.getString(3), result.getInt(4), result.getLong(5), result.getLong(6),
                    result.getLong(7), result.getLong(8)));
        }
        return rows;
    }
}

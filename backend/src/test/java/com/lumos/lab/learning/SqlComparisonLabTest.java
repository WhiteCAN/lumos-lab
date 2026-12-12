package com.lumos.lab.learning;

import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class SqlComparisonLabTest {
    private SqlComparisonLabController.Employee employee(String name, String department, int salary) {
        return new SqlComparisonLabController.Employee(name, department, salary);
    }

    @Test void realSqlReducesGroupsButPreservesDetailAndTiedRanks() throws Exception {
        var result = new SqlComparisonLabController().run(new SqlComparisonLabController.Request(List.of(
                employee("민수", "개발", 300), employee("지수", "개발", 400),
                employee("수진", "영업", 200), employee("영호", "영업", 200), employee("하나", "영업", 100)))).data();
        assertEquals(List.of(new SqlComparisonLabController.GroupRow("개발", 700, 2),
                new SqlComparisonLabController.GroupRow("영업", 500, 3)), result.groupBy());
        assertEquals(5, result.partitionBy().size());
        assertEquals(List.of(700L,700L,500L,500L,500L), result.partitionBy().stream().map(SqlComparisonLabController.WindowRow::totalSalary).toList());
        assertEquals(List.of(300L,700L,200L,400L,500L), result.partitionBy().stream().map(SqlComparisonLabController.WindowRow::runningSalary).toList());
        assertEquals(List.of(2L,1L,1L,1L,3L), result.partitionBy().stream().map(SqlComparisonLabController.WindowRow::salaryRank).toList());
    }

    @Test void requestsAreIsolatedAndSqlLookingNamesAreOnlyData() throws Exception {
        var controller = new SqlComparisonLabController();
        for (int salary : List.of(0, 1000000)) {
            var result = controller.run(new SqlComparisonLabController.Request(List.of(
                    employee("x'); DROP TABLE x;--", "A", salary)))).data();
            assertEquals(1, result.partitionBy().size());
            assertEquals(salary, result.groupBy().getFirst().totalSalary());
            assertEquals("x'); DROP TABLE x;--", result.partitionBy().getFirst().name());
        }
    }
}

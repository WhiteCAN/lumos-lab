package com.lumos.lab.learning;

import com.lumos.lab.learning.sql.SqlTopicController;
import com.lumos.lab.learning.sql.SqlTopicService;
import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class SqlTopicServiceTest {
    final SqlTopicService service = new SqlTopicService();
    List<SqlTopicController.Row> rows() {
        return new ArrayList<>(List.of(
                new SqlTopicController.Row(10,"민수","A",300,"2026-01-01T00:00:00"),
                new SqlTopicController.Row(20,"지수","A",400,"2026-01-31T23:59:59.999999"),
                new SqlTopicController.Row(30,"수진","B",200,"2026-02-01T00:00:00"),
                new SqlTopicController.Row(40,"영호","B",200,"2026-02-02T00:00:00"),
                new SqlTopicController.Row(50,"하나",null,null,"2026-02-03T00:00:00")));
    }
    SqlTopicController.Request request(List<SqlTopicController.Row> rows) {
        return new SqlTopicController.Request(rows,300,2,2,20,null,null,"A",List.of(10,20),10);
    }
    List<SqlTopicService.QueryResult> run(String topic) throws Exception { return service.run(topic,request(rows())).results(); }
    List<Object> ids(SqlTopicService.QueryResult result) { return result.rows().stream().map(r->r.getFirst()).toList(); }

    @Test void everyTopicRunsRealSqlIncludingEmptyInput() throws Exception {
        assertEquals(14,SqlTopicService.TOPICS.size());
        for(var topic:SqlTopicService.TOPICS) {
            var result=service.run(topic,request(rows()));
            assertTrue(result.engine().startsWith("H2 "),topic);
            assertTrue(result.results().size()>=2,topic);
            assertDoesNotThrow(()->service.run(topic,request(List.of())),topic);
        }
    }
    @Test void joinsPreserveOnlyTheCorrectOuterRows() throws Exception {
        var result=run("joins");
        assertEquals(4,result.get(1).rows().size());
        assertEquals(List.of("A","A","B","C"),ids(result.get(2)));
        assertNull(result.get(2).rows().get(2).get(1));
        assertEquals(List.of("A","A"),ids(result.get(3)));
    }
    @Test void whereAndHavingFilterDifferentStages() throws Exception {
        var result=run("where-having");
        assertEquals(List.of("A"),ids(result.get(1)));
        assertEquals(List.of("A","B"),ids(result.get(2)));
        assertEquals(700L,result.get(1).rows().getFirst().get(1));
        assertEquals(400L,result.get(2).rows().get(1).get(1));
    }
    @Test void nullsAffectComparisonCountsAndAverageDenominator() throws Exception {
        var result=run("null");
        assertTrue(result.get(1).rows().stream().allMatch(r->r.get(2)==null));
        assertEquals(true,result.get(1).rows().get(4).get(3));
        var aggregate=result.get(2).rows().getFirst();
        assertEquals(List.of(5L,4L,1100L),aggregate.subList(0,3));
        assertEquals(275.0,((Number)aggregate.get(3)).doubleValue());
        assertEquals(220.0,((Number)aggregate.get(4)).doubleValue());
    }
    @Test void notInNullTrapAndNotExistsAreDifferent() throws Exception {
        var result=run("exists-in");
        assertEquals(List.of("A","B"),ids(result.get(1)));
        assertTrue(result.get(2).rows().isEmpty());
        assertEquals(List.of("A","B"),ids(result.get(3)));
        assertEquals(List.of("C"),ids(result.get(4)));
    }
    @Test void correlatedSubqueryAndCteMatch() throws Exception {
        var result=run("subquery-cte");
        assertEquals(List.of(20),ids(result.get(1)));
        assertEquals(result.get(1).rows(),result.get(2).rows());
    }
    @Test void caseKeepsMissingValuesSeparate() throws Exception {
        var result=run("case");
        assertEquals("미입력",result.get(1).rows().get(4).get(2));
        var groups=result.get(2).rows();
        assertTrue(groups.stream().anyMatch(r->Objects.equals(r.get(0),"A") && r.get(1).equals(2L)));
        assertTrue(groups.stream().anyMatch(r->r.get(0)==null && r.get(3).equals(1L)));
    }
    @Test void unionRemovesWholeSelectedRowDuplicates() throws Exception {
        var result=run("union");
        assertEquals(3,result.get(1).rows().size()); assertEquals(6,result.get(2).rows().size());
    }
    @Test void tiedRanksHaveDifferentGaps() throws Exception {
        var data=rows(); data.add(new SqlTopicController.Row(60,"추가","B",100,"2026-02-04T00:00:00"));
        var ranked=service.run("ranking",request(data)).results().get(1).rows();
        var last=ranked.stream().filter(r->r.getFirst().equals(60)).findFirst().orElseThrow();
        assertEquals(List.of(3L,3L,2L),last.subList(4,7));
    }
    @Test void windowFramesAndLagUseDifferentRules() throws Exception {
        var result=run("window");
        assertNull(result.get(1).rows().getFirst().get(2));
        assertEquals(List.of(300L,700L,900L,1100L,1100L),result.get(1).rows().stream().map(r->r.get(5)).toList());
        assertEquals(200L,result.get(2).rows().getFirst().get(2));
        assertEquals(400L,result.get(2).rows().getFirst().get(3));
    }
    @Test void keysetDoesNotShiftWhenEarlierRowIsInserted() throws Exception {
        var data=rows(); data.add(new SqlTopicController.Row(5,"추가","A",100,"2025-12-01T00:00:00"));
        var result=service.run("pagination",request(data)).results();
        assertEquals(List.of(20,30),ids(result.get(1))); assertEquals(List.of(30,40),ids(result.get(2)));
    }
    @Test void explainReturnsH2PlansAndSameSelectedRows() throws Exception {
        var result=run("explain");
        assertTrue(result.get(1).rows().getFirst().getFirst().toString().contains("SELECT"));
        assertTrue(result.get(2).rows().getFirst().getFirst().toString().contains("SELECT"));
        assertEquals(List.of(10,20),ids(result.get(3)));
    }
    @Test void halfOpenDatesIncludeFractionsButExcludeNextMonth() throws Exception {
        var result=run("dates");
        assertEquals(List.of(10,20),ids(result.get(1))); assertEquals(List.of(10,20,30),ids(result.get(2)));
    }
    @Test void dmlReportsAffectedRowsAndActualConstraintRejections() throws Exception {
        var result=run("dml");
        assertEquals(List.of(List.of(1)),result.get(1).rows());
        assertEquals(4,result.stream().filter(r->r.rows().stream().anyMatch(row->row.contains("제약조건 위반 거절"))).count());
        assertTrue(result.getLast().rows().isEmpty());
    }
    @Test void mybatisMapsRecordsAndDoesNotBroadenEmptyOrInjectedFilters() throws Exception {
        assertEquals(List.of(10,20),ids(run("mybatis").get(1)));
        for(var filter:List.of("A", "A' OR '1'='1")) {
            var input=new SqlTopicController.Request(rows(),null,null,null,null,null,null,filter,List.of(),null);
            assertTrue(service.run("mybatis",input).results().get(1).rows().isEmpty());
        }
        var noFilter=new SqlTopicController.Request(rows(),null,null,null,null,null,null,null,null,null);
        assertEquals(5,service.run("mybatis",noFilter).results().get(1).rows().size());
        var injected=new SqlTopicController.Request(rows(),null,null,null,null,null,null,"A' OR '1'='1",null,null);
        var result=service.run("mybatis",injected).results().get(1);
        assertTrue(result.rows().isEmpty()); assertFalse(result.sql().contains("OR '1'"));
        assertEquals(List.of("A' OR '1'='1"),result.parameters());
    }
    @Test void invalidTopicDuplicateIdAndDatesAreRejected() {
        assertThrows(IllegalArgumentException.class,()->service.run("unknown",request(rows())));
        var duplicate=rows(); duplicate.add(duplicate.getFirst());
        assertThrows(IllegalArgumentException.class,()->service.run("joins",request(duplicate)));
        var invalid=new SqlTopicController.Request(rows(),null,null,null,null,"bad","bad",null,null,null);
        assertThrows(IllegalArgumentException.class,()->service.run("dates",invalid));
    }
}

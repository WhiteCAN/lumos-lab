package com.lumos.lab.learning;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import java.net.URI;
import java.net.http.*;
import static org.assertj.core.api.Assertions.*;

@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties={"app.cors.allowed-origins=http://localhost:3189", "grpc.server.enabled=false"})
class DebugLabHttpTest {
    @LocalServerPort int port;
    final HttpClient client = HttpClient.newHttpClient();
    private HttpResponse<String> post(String route, String json) throws Exception {
        return client.send(HttpRequest.newBuilder(URI.create("http://localhost:"+port+"/api/labs/"+route))
                .header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(json)).build(),
                HttpResponse.BodyHandlers.ofString());
    }
    @Test void requestValidationRejectsInvalidMapAndUnboundedDelay() throws Exception {
        assertThat(post("ordered-maps","{\"keys\":[],\"accessKey\":1,\"boundary\":1}").statusCode()).isEqualTo(400);
        assertThat(post("task","{\"name\":\"test\",\"delayMs\":100000}").statusCode()).isEqualTo(400);
        assertThat(post("ordered-maps","{\"keys\":[null]}").statusCode()).isEqualTo(400);
    }
    @Test void actualStatusAndBeanIdentityReachClient() throws Exception {
        assertThat(post("http","{\"status\":409}").statusCode()).isEqualTo(409);
        assertThat(post("http","{\"status\":999}").statusCode()).isEqualTo(400);
        assertThat(post("beans","{}").body()).contains("\"sameInstance\":true", "\"sameAsInjected\":true");
    }
    @Test void sqlLabReturnsActualResultsAndRejectsInvalidRows() throws Exception {
        var valid = post("sql-group-window", "{\"employees\":[{\"name\":\"A\",\"department\":\"D\",\"salary\":300},{\"name\":\"B\",\"department\":\"D\",\"salary\":400}]}");
        assertThat(valid.statusCode()).isEqualTo(200);
        assertThat(valid.body()).contains("\"totalSalary\":700", "\"employeeCount\":2", "\"salaryRank\":2");
        for (String invalid : new String[]{"{}", "{\"employees\":[]}", "{\"employees\":[null]}",
                "{\"employees\":[{\"name\":\" \",\"department\":\"D\",\"salary\":1}]}",
                "{\"employees\":[{\"name\":\"A\",\"salary\":1}]}"}) {
            assertThat(post("sql-group-window", invalid).statusCode()).isEqualTo(400);
        }
        for (String salary : new String[]{"-1", "1000001", "1.5", "\"2\"", "null"}) {
            assertThat(post("sql-group-window", "{\"employees\":[{\"name\":\"A\",\"department\":\"D\",\"salary\":" + salary + "}]}").statusCode()).isEqualTo(400);
        }
    }
    @Test void allowedAndDeniedPreflightAreDifferent() throws Exception {
        for (String origin : new String[]{"http://localhost:3189","https://not-allowed.example"}) {
            var request=HttpRequest.newBuilder(URI.create("http://localhost:"+port+"/api/labs/cors"))
                    .header("Origin",origin).header("Access-Control-Request-Method","POST")
                    .header("Access-Control-Request-Headers","content-type")
                    .method("OPTIONS",HttpRequest.BodyPublishers.noBody()).build();
            var response=client.send(request,HttpResponse.BodyHandlers.ofString());
            assertThat(response.statusCode()).isEqualTo(origin.contains("localhost") ? 200 : 403);
            assertThat(response.headers().firstValue("Access-Control-Allow-Origin").orElse(""))
                    .isEqualTo(origin.contains("localhost") ? origin : "");
        }
    }
    @Test void sqlTopicsExposeRealResultsAndValidateNestedRowsAndOptions() throws Exception {
        String row="{\"id\":10,\"name\":\"A\",\"department\":\"A\",\"salary\":300,\"joinedAt\":\"2026-01-01T00:00:00\"}";
        for(String topic:com.lumos.lab.learning.sql.SqlTopicService.TOPICS) {
            var response=post("sql/"+topic,"{\"rows\":["+row+"]}");
            assertThat(response.statusCode()).as(topic).isEqualTo(200);
            assertThat(response.body()).contains("\"engine\":\"H2", "\"results\":[");
        }
        for(String invalid:new String[]{"{}","{\"rows\":null}","{\"rows\":[null]}",
                "{\"rows\":["+row+","+row+"]}",
                "{\"rows\":["+row.replace("300","1.5")+"]}",
                "{\"rows\":["+row.replace("300","-1")+"]}",
                "{\"rows\":["+row.replace("2026-01-01T00:00:00","2026-99-01T00:00:00")+"]}",
                "{\"rows\":[],\"pageSize\":11}","{\"rows\":[],\"threshold\":\"300\"}",
                "{\"rows\":[],\"ids\":[null]}","{\"rows\":[],\"ids\":[1.5]}",
                "{\"rows\":["+String.join(",",java.util.Collections.nCopies(21,row))+"]}"}) {
            assertThat(post("sql/joins",invalid).statusCode()).as(invalid).isEqualTo(400);
        }
        assertThat(post("sql/unknown","{\"rows\":[]}").statusCode()).isEqualTo(400);
        assertThat(post("sql/dates","{\"rows\":[],\"from\":\"2026-02-01T00:00:00\",\"until\":\"2026-01-01T00:00:00\"}").statusCode()).isEqualTo(400);
    }
}

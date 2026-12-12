package com.lumos.lab.learning;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class StudyPatternControllerTest {
    private final org.springframework.test.web.servlet.MockMvc mvc =
            MockMvcBuilders.standaloneSetup(new StudyPatternController()).build();

    private ResultActions run(String path, String json) throws Exception {
        return mvc.perform(post("/api/labs/" + path).contentType(MediaType.APPLICATION_JSON).content(json));
    }

    @Test void reverseLinks() throws Exception {
        run("reverse-list", "{\"values\":[1,2,3]}").andExpect(status().isOk())
                .andExpect(jsonPath("$.data.steps[1].savedNext").value(3))
                .andExpect(jsonPath("$.data.steps[1].newNext").value(1))
                .andExpect(jsonPath("$.data.reversed[0]").value(3));
        run("reverse-list", "{\"values\":[]}").andExpect(status().isBadRequest());
    }

    @Test void countWithoutOverflow() throws Exception {
        run("loop-counts", "{\"n\":1000000}").andExpect(status().isOk())
                .andExpect(jsonPath("$.data.square").value(1000000000000L))
                .andExpect(jsonPath("$.data.doublings").value(20));
        run("loop-counts", "{\"n\":0}").andExpect(status().isBadRequest());
    }

    @Test void boundaryMiss() throws Exception {
        run("vector-probes", "{\"x\":49,\"probes\":1}").andExpect(status().isOk())
                .andExpect(jsonPath("$.data.exact").value(51))
                .andExpect(jsonPath("$.data.approximate").value(40));
        run("vector-probes", "{\"x\":49,\"probes\":2}").andExpect(jsonPath("$.data.hit").value(true));
        run("vector-probes", "{\"x\":49,\"probes\":3}").andExpect(status().isBadRequest());
    }

    @Test void missingNames() throws Exception {
        run("document-check", "{\"required\":[\"A\",\"B\"],\"present\":[\"A\"]}").andExpect(status().isOk())
                .andExpect(jsonPath("$.data.missing[0]").value("B"));
        run("document-check", "{\"required\":[\" \"],\"present\":[]}").andExpect(status().isBadRequest());
    }
}

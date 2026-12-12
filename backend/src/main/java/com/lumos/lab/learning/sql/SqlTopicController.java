package com.lumos.lab.learning.sql;

import com.lumos.lab.common.ApiResponse;
import com.lumos.lab.learning.LabIntegerDeserializer;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.annotation.JsonDeserialize;
import java.sql.SQLException;
import java.util.List;

@RestController
public class SqlTopicController {
    public record Row(
            @NotNull @Min(1) @Max(10000) @JsonDeserialize(using=LabIntegerDeserializer.class) Integer id,
            @NotBlank @Size(max=20) String name,
            @Size(max=20) String department,
            @Min(0) @Max(1000000) @JsonDeserialize(using=LabIntegerDeserializer.class) Integer salary,
            @NotBlank @Size(max=29) String joinedAt) {}
    public record Request(
            @NotNull @Size(max=20) List<@NotNull @Valid Row> rows,
            @Min(0) @Max(1000000) @JsonDeserialize(using=LabIntegerDeserializer.class) Integer threshold,
            @Min(0) @Max(20) @JsonDeserialize(using=LabIntegerDeserializer.class) Integer offset,
            @Min(1) @Max(10) @JsonDeserialize(using=LabIntegerDeserializer.class) Integer pageSize,
            @Min(0) @Max(10000) @JsonDeserialize(using=LabIntegerDeserializer.class) Integer afterId,
            @Size(max=29) String from,
            @Size(max=29) String until,
            @Size(max=20) String department,
            @Size(max=20) @JsonDeserialize(contentUsing=LabIntegerDeserializer.class) List<@NotNull @Min(1) @Max(10000) Integer> ids,
            @Min(1) @Max(10000) @JsonDeserialize(using=LabIntegerDeserializer.class) Integer targetId) {}

    private final SqlTopicService service;
    public SqlTopicController(SqlTopicService service) { this.service = service; }

    @PostMapping("/api/labs/sql/{topic}")
    public ApiResponse<SqlTopicService.Result> run(@PathVariable String topic, @Valid @RequestBody Request request) throws SQLException {
        return ApiResponse.ok(service.run(topic, request));
    }
}

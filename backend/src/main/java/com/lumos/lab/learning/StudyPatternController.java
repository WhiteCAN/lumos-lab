package com.lumos.lab.learning;

import com.lumos.lab.common.ApiResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
public class StudyPatternController {
    private static class Node {
        final int value;
        Node next;

        Node(int value, Node next) {
            this.value = value;
            this.next = next;
        }
    }

    public record Chain(@NotEmpty @Size(max = 20) List<@NotNull Integer> values) {}
    public record Step(int current, Integer savedNext, Integer newNext) {}

    @PostMapping("/api/labs/reverse-list")
    public ApiResponse<Map<String, Object>> reverse(@Valid @RequestBody Chain input) {
        Node current = null;
        for (int value : input.values().reversed()) current = new Node(value, current);
        Node previous = null;
        var steps = new ArrayList<Step>();
        while (current != null) {
            Node next = current.next;
            current.next = previous;
            steps.add(new Step(current.value, next == null ? null : next.value,
                    previous == null ? null : previous.value));
            previous = current;
            current = next;
        }
        var result = new ArrayList<Integer>();
        for (Node node = previous; node != null; node = node.next) result.add(node.value);
        return ApiResponse.ok(Map.of("steps", steps, "reversed", result));
    }

    public record SizeInput(@NotNull @Min(1) @Max(1000000) Integer n) {}

    @PostMapping("/api/labs/loop-counts")
    public ApiResponse<Map<String, Long>> counts(@Valid @RequestBody SizeInput input) {
        long n = input.n();
        long doublings = 0;
        for (long i = 1; i < n; i *= 2) doublings++;
        return ApiResponse.ok(Map.of("linear", n, "square", n * n, "triangle", n * (n - 1) / 2,
                "doublings", doublings, "linearTimesDoublings", n * doublings));
    }

    public record Query(@NotNull @Min(0) @Max(100) Integer x,
                        @NotNull @Min(1) @Max(2) Integer probes) {}

    @PostMapping("/api/labs/vector-probes")
    public ApiResponse<Map<String, Object>> search(@Valid @RequestBody Query input) {
        // 중심이 각각 20, 80인 1차원 군집. 거리가 같으면 작은 좌표를 선택한다.
        var left = List.of(0, 20, 40);
        var right = List.of(51, 80, 109);
        var all = new ArrayList<>(left);
        all.addAll(right);
        List<Integer> candidates = input.probes() == 2 ? all : (input.x() <= 50 ? left : right);
        Comparator<Integer> distance = Comparator.comparingInt(point -> Math.abs(input.x() - point));
        int exact = Collections.min(all, distance);
        int approximate = Collections.min(candidates, distance);
        return ApiResponse.ok(Map.of("candidates", candidates, "exact", exact,
                "approximate", approximate, "hit", exact == approximate));
    }

    public record Documents(@NotEmpty @Size(max = 15) List<@NotBlank @Size(max = 64) String> required,
                            @NotNull @Size(max = 30) List<@NotBlank @Size(max = 64) String> present) {}

    @PostMapping("/api/labs/document-check")
    public ApiResponse<Map<String, Object>> check(@Valid @RequestBody Documents input) {
        var missing = input.required().stream().distinct().filter(name -> !input.present().contains(name)).toList();
        return ApiResponse.ok(Map.of("missing", missing, "complete", missing.isEmpty()));
    }
}

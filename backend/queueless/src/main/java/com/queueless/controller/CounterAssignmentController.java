
package com.queueless.controller;

import com.queueless.dto.CounterAssignmentRequest;
import com.queueless.dto.CounterAssignmentResponse;
import com.queueless.service.CounterAssignmentService;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/counter-assignments")
@PreAuthorize("hasRole('ADMIN')")
public class CounterAssignmentController {

    private final CounterAssignmentService assignmentService;

    public CounterAssignmentController(
            CounterAssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @GetMapping
    public List<CounterAssignmentResponse> getAllAssignments() {
        return assignmentService.getAllAssignments();
    }

    @PostMapping
    public CounterAssignmentResponse assignStaff(
            @Valid @RequestBody CounterAssignmentRequest request) {
        return assignmentService.assignStaff(request);
    }

    @PutMapping("/{assignmentId}")
    public CounterAssignmentResponse updateAssignment(
            @PathVariable Long assignmentId,
            @Valid @RequestBody CounterAssignmentRequest request) {
        return assignmentService.updateAssignment(assignmentId, request);
    }

    @DeleteMapping("/{assignmentId}")
    public String unassignStaff(@PathVariable Long assignmentId) {
        return assignmentService.unassignStaff(assignmentId);
    }
}

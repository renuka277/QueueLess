package com.queueless.controller;

import com.queueless.dto.StaffCreateRequest;
import com.queueless.dto.UserResponse;
import com.queueless.service.StaffService;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/staff")
@PreAuthorize("hasRole('ADMIN')")
public class StaffController {

    private final StaffService staffService;

    public StaffController(StaffService staffService) {
        this.staffService = staffService;
    }

    @PostMapping
    public UserResponse createStaff(
            @Valid @RequestBody StaffCreateRequest request) {

        return staffService.createStaff(request);
    }
}
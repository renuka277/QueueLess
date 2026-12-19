package com.queueless.controller;

import com.queueless.dto.StaffDashboardResponse;
import com.queueless.service.StaffDashboardService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/staff/dashboard")
@PreAuthorize("hasRole('STAFF')")
public class StaffDashboardController {

    private final StaffDashboardService dashboardService;

    public StaffDashboardController(
            StaffDashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public StaffDashboardResponse getDashboard() {
        return dashboardService.getDashboard();
    }
}
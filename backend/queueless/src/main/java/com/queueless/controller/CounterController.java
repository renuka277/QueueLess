package com.queueless.controller;

import com.queueless.dto.CounterResponse;
import com.queueless.service.CounterService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/counters")
@PreAuthorize("hasRole('ADMIN')")
public class CounterController {

    private final CounterService counterService;

    public CounterController(CounterService counterService) {
        this.counterService = counterService;
    }

    @GetMapping
    public List<CounterResponse> getActiveCounters() {
        return counterService.getActiveCounters();
    }
}
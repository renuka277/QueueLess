package com.queueless.controller;

import com.queueless.dto.TokenResponse;
import com.queueless.service.TokenService;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/staff/queue")
@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
public class StaffQueueController {

    private final TokenService tokenService;

    public StaffQueueController(TokenService tokenService) {
        this.tokenService = tokenService;
    }

    @PostMapping("/{branchServiceId}/call-next")
    public TokenResponse callNextToken(
            @PathVariable Long branchServiceId) {

        return tokenService.callNextToken(branchServiceId);
    }

    @PutMapping("/{tokenId}/start")
    public TokenResponse startServing(
            @PathVariable Long tokenId) {

        return tokenService.startServing(tokenId);
    }

    @PutMapping("/{tokenId}/complete")
    public TokenResponse completeService(
            @PathVariable Long tokenId) {

        return tokenService.completeService(tokenId);
    }

    @PutMapping("/{tokenId}/skip")
    public TokenResponse skipToken(
            @PathVariable Long tokenId) {

        return tokenService.skipToken(tokenId);
    }
}

package com.queueless.controller;

import com.queueless.dto.TokenRequest;
import com.queueless.dto.TokenResponse;
import com.queueless.service.TokenService;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.queueless.dto.QueueStatusResponse;
import java.util.List;

@RestController
@RequestMapping("/api/tokens")
public class TokenController {

    private final TokenService tokenService;

    public TokenController(TokenService tokenService) {
        this.tokenService = tokenService;
    }

    @PostMapping("/generate")
    @ResponseStatus(HttpStatus.CREATED)
    public TokenResponse generateToken(
            @Valid @RequestBody TokenRequest request) {

        return tokenService.generateToken(request);
    }

    @GetMapping("/my")
    public List<TokenResponse> getMyTokens() {
        return tokenService.getMyTokens();
    }

    @GetMapping("/{tokenId}")
    public TokenResponse getMyToken(
            @PathVariable Long tokenId) {

        return tokenService.getMyToken(tokenId);
    }
    @PutMapping("/{tokenId}/cancel")
public TokenResponse cancelToken(
        @PathVariable Long tokenId) {

    return tokenService.cancelToken(tokenId);
}
// Admin: View all customer tokens
@PreAuthorize("hasRole('ADMIN')")
@GetMapping("/admin/all")
public List<TokenResponse> getAllTokens() {
    return tokenService.getAllTokens();
}
@GetMapping("/{tokenId}/status")
public TokenResponse getQueueStatus(
        @PathVariable Long tokenId) {

    return tokenService.getQueueStatus(tokenId);
}
@GetMapping("/{tokenId}/detailed-status")
public QueueStatusResponse getDetailedQueueStatus(
        @PathVariable Long tokenId) {

    return tokenService.getDetailedQueueStatus(tokenId);
}
}

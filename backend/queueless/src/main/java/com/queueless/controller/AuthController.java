
package com.queueless.controller;

import com.queueless.dto.LoginRequest;
import com.queueless.dto.LoginResponse;
import com.queueless.dto.RegisterRequest;
import com.queueless.dto.UserResponse;
import com.queueless.service.AuthService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(
            @Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }
    
    @PostMapping("/login")
    public LoginResponse login(
            @Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }
    @GetMapping("/profile")
public UserResponse getProfile(
        org.springframework.security.core.Authentication authentication) {

    String email = authentication.getName();
    return authService.getProfile(email);
}
}

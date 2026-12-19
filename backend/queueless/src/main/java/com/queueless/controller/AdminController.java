
package com.queueless.controller;

import com.queueless.dto.UserResponse;
import com.queueless.dto.ChangePasswordRequest;
import com.queueless.dto.StaffUpdateRequest;
import com.queueless.entity.User;
import com.queueless.entity.UserRole;
import com.queueless.repository.UserRepository;
import com.queueless.repository.CounterAssignmentRepository;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final CounterAssignmentRepository assignmentRepository;

    public AdminController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            CounterAssignmentRepository assignmentRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.assignmentRepository = assignmentRepository;
    }

    @GetMapping("/users")
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(UserResponse::from)
                .toList();
    }

    @GetMapping("/staff")
    public List<UserResponse> getAllStaff() {
        return userRepository.findAll()
                .stream()
                .filter(user -> user.getRole() == UserRole.STAFF)
                .map(UserResponse::from)
                .toList();
    }

    @PutMapping("/staff/{userId}")
    @Transactional
    public UserResponse updateStaff(
            @PathVariable Long userId,
            @Valid @RequestBody StaffUpdateRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Staff member not found"));

        if (user.getRole() != UserRole.STAFF) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "User is not a staff member");
        }

        userRepository.findByEmail(request.email())
                .ifPresent(existing -> {
                    if (!existing.getUserId().equals(userId)) {
                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "Email is already registered");
                    }
                });

        user.setFullName(request.fullName().trim());
        user.setEmail(request.email().trim());
        user.setPhone(request.phone().trim());

        return UserResponse.from(userRepository.save(user));
    }

    @PutMapping("/users/{userId}/status")
    @Transactional
    public UserResponse updateUserStatus(
            @PathVariable Long userId,
            @RequestParam boolean active) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        if (user.getRole() == UserRole.STAFF && !active) {
            assignmentRepository
                    .findByUser_UserIdAndIsActiveTrue(userId)
                    .forEach(assignment -> assignment.setIsActive(false));
        }

        user.setIsActive(active);

        return UserResponse.from(userRepository.save(user));
    }

    @PutMapping("/users/{userId}/role")
    public UserResponse updateUserRole(
            @PathVariable Long userId,
            @RequestParam UserRole role) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        if (user.getRole() == UserRole.STAFF && role != UserRole.STAFF) {
            assignmentRepository
                    .findByUser_UserIdAndIsActiveTrue(userId)
                    .forEach(assignment -> assignment.setIsActive(false));
        }

        user.setRole(role);

        return UserResponse.from(userRepository.save(user));
    }

    @PutMapping("/users/{userId}/password")
    public String resetUserPassword(
            @PathVariable Long userId,
            @Valid @RequestBody ChangePasswordRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        return "Password updated successfully";
    }
}

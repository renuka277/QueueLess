package com.queueless.service;

import com.queueless.dto.StaffCreateRequest;
import com.queueless.dto.UserResponse;
import com.queueless.entity.User;
import com.queueless.entity.UserRole;
import com.queueless.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StaffService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public StaffService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserResponse createStaff(StaffCreateRequest request) {

        if (userRepository.existsByEmail(request.email())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email is already registered"
            );
        }

        User staff = new User();

        staff.setFullName(request.fullName());
        staff.setEmail(request.email());
        staff.setPassword(
                passwordEncoder.encode(request.password())
        );
        staff.setPhone(request.phone());
        staff.setRole(UserRole.STAFF);
        staff.setIsActive(true);

        User savedStaff = userRepository.save(staff);

        return UserResponse.from(savedStaff);
    }
}
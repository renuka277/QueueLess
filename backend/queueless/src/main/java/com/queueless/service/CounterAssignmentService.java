
package com.queueless.service;

import com.queueless.dto.CounterAssignmentRequest;
import com.queueless.dto.CounterAssignmentResponse;
import com.queueless.entity.*;
import com.queueless.repository.*;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CounterAssignmentService {

    private final CounterAssignmentRepository assignmentRepository;
    private final UserRepository userRepository;
    private final CounterRepository counterRepository;

    public CounterAssignmentService(
            CounterAssignmentRepository assignmentRepository,
            UserRepository userRepository,
            CounterRepository counterRepository) {
        this.assignmentRepository = assignmentRepository;
        this.userRepository = userRepository;
        this.counterRepository = counterRepository;
    }

    @Transactional(readOnly = true)
    public List<CounterAssignmentResponse> getAllAssignments() {
        return assignmentRepository.findByIsActiveTrue()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CounterAssignmentResponse assignStaff(
            CounterAssignmentRequest request) {

        User staff = getActiveStaff(request.userId());
        Counter counter = getActiveCounter(request.counterId());

        ensureStaffAvailable(staff.getUserId(), null);
        ensureCounterAvailable(counter.getCounterId(), null);

        CounterAssignment assignment = new CounterAssignment();
        assignment.setUser(staff);
        assignment.setCounter(counter);
        assignment.setAssignedAt(LocalDateTime.now());
        assignment.setIsActive(true);

        return toResponse(assignmentRepository.save(assignment));
    }

    @Transactional
    public CounterAssignmentResponse updateAssignment(
            Long assignmentId,
            CounterAssignmentRequest request) {

        CounterAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Assignment not found"));

        if (!Boolean.TRUE.equals(assignment.getIsActive())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Assignment is inactive");
        }

        User staff = getActiveStaff(request.userId());
        Counter counter = getActiveCounter(request.counterId());

        ensureStaffAvailable(staff.getUserId(), assignmentId);
        ensureCounterAvailable(counter.getCounterId(), assignmentId);

        assignment.setUser(staff);
        assignment.setCounter(counter);
        assignment.setAssignedAt(LocalDateTime.now());

        return toResponse(assignmentRepository.save(assignment));
    }

    @Transactional
    public String unassignStaff(Long assignmentId) {

        CounterAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Assignment not found"));

        if (!Boolean.TRUE.equals(assignment.getIsActive())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Assignment is already inactive");
        }

        assignment.setIsActive(false);
        assignmentRepository.save(assignment);

        return "Staff unassigned successfully";
    }

    private User getActiveStaff(Long userId) {
        User staff = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Staff member not found"));

        if (staff.getRole() != UserRole.STAFF ||
                !Boolean.TRUE.equals(staff.getIsActive())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Staff account is not active");
        }

        return staff;
    }

    private Counter getActiveCounter(Long counterId) {
        Counter counter = counterRepository.findById(counterId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Counter not found"));

        if (counter.getCounterStatus() != CounterStatus.ACTIVE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Counter is not active");
        }

        return counter;
    }

    private void ensureStaffAvailable(Long userId, Long excludedAssignmentId) {
        boolean alreadyAssigned = assignmentRepository
                .findByUser_UserIdAndIsActiveTrue(userId)
                .stream()
                .anyMatch(a -> !a.getAssignmentId().equals(excludedAssignmentId));

        if (alreadyAssigned) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Staff member is already assigned to another counter");
        }
    }

    private void ensureCounterAvailable(Long counterId, Long excludedAssignmentId) {
        boolean occupied = assignmentRepository.findByIsActiveTrue()
                .stream()
                .anyMatch(a ->
                        a.getCounter().getCounterId().equals(counterId) &&
                        !a.getAssignmentId().equals(excludedAssignmentId));

        if (occupied) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Counter already has an active staff member");
        }
    }

    private CounterAssignmentResponse toResponse(CounterAssignment assignment) {
        return new CounterAssignmentResponse(
                assignment.getAssignmentId(),
                assignment.getUser().getUserId(),
                assignment.getUser().getFullName(),
                assignment.getCounter().getCounterId(),
                assignment.getCounter().getCounterName(),
                assignment.getAssignedAt()
        );
    }
}

package com.queueless.repository;

import com.queueless.entity.CounterAssignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CounterAssignmentRepository
        extends JpaRepository<CounterAssignment, Long> {
boolean existsByCounter_CounterIdAndIsActiveTrue(Long counterId);
    List<CounterAssignment> findByUser_UserIdAndIsActiveTrue(Long userId);
    List<CounterAssignment> findByIsActiveTrue();
    boolean existsByUser_UserIdAndCounter_CounterIdAndIsActiveTrue(
            Long userId,
            Long counterId
    );
    boolean existsByUser_UserIdAndIsActiveTrue(Long userId);
}
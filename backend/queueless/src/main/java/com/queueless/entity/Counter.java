package com.queueless.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "counters")
public class Counter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "counter_id")
    private Long counterId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branch_service_id")
    private BranchServiceMapping branchService;

    @Column(name = "counter_name")
    private String counterName;

    @Column(name = "counter_code", unique = true)
    private String counterCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "counter_status")
    private CounterStatus counterStatus;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public Long getCounterId() {
        return counterId;
    }

    public BranchServiceMapping getBranchService() {
        return branchService;
    }

    public String getCounterName() {
        return counterName;
    }

    public String getCounterCode() {
        return counterCode;
    }

    public CounterStatus getCounterStatus() {
        return counterStatus;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
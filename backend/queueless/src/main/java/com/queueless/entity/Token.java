
package com.queueless.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "tokens")
public class Token {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "token_id")
    private Long tokenId;

    @Column(name = "token_number", nullable = false, length = 30)
    private String tokenNumber;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "branch_service_id", nullable = false)
    private Long branchServiceId;

    @Column(name = "counter_id")
    private Long counterId;

    @Column(name = "queue_position")
    private Integer queuePosition;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private TokenStatus status = TokenStatus.WAITING;

    @CreationTimestamp
    @Column(name = "generated_at", updatable = false)
    private LocalDateTime generatedAt;

    @Column(name = "called_at")
    private LocalDateTime calledAt;

    @Column(name = "started_at")
    private LocalDateTime startedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    public Token() {}

    public Long getTokenId() {
        return tokenId;
    }

    public String getTokenNumber() {
        return tokenNumber;
    }

    public Long getUserId() {
        return userId;
    }

    public Long getBranchServiceId() {
        return branchServiceId;
    }

    public Long getCounterId() {
        return counterId;
    }

    public Integer getQueuePosition() {
        return queuePosition;
    }

    public TokenStatus getStatus() {
        return status;
    }

    public LocalDateTime getGeneratedAt() {
        return generatedAt;
    }

    public LocalDateTime getCalledAt() {
        return calledAt;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setTokenId(Long tokenId) {
        this.tokenId = tokenId;
    }

    public void setTokenNumber(String tokenNumber) {
        this.tokenNumber = tokenNumber;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public void setBranchServiceId(Long branchServiceId) {
        this.branchServiceId = branchServiceId;
    }

    public void setCounterId(Long counterId) {
        this.counterId = counterId;
    }

    public void setQueuePosition(Integer queuePosition) {
        this.queuePosition = queuePosition;
    }

    public void setStatus(TokenStatus status) {
        this.status = status;
    }

    public void setCalledAt(LocalDateTime calledAt) {
        this.calledAt = calledAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }
}

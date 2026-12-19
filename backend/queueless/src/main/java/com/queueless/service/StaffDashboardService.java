
package com.queueless.service;

import com.queueless.dto.*;
import com.queueless.entity.*;
import com.queueless.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class StaffDashboardService {

    private final UserRepository userRepository;
    private final CounterAssignmentRepository assignmentRepository;
    private final TokenRepository tokenRepository;

    public StaffDashboardService(
            UserRepository userRepository,
            CounterAssignmentRepository assignmentRepository,
            TokenRepository tokenRepository) {

        this.userRepository = userRepository;
        this.assignmentRepository = assignmentRepository;
        this.tokenRepository = tokenRepository;
    }

    @Transactional(readOnly = true)
    public StaffDashboardResponse getDashboard() {

        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        User staff = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Staff not found"));

        if (staff.getRole() != UserRole.STAFF) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only staff members can access this dashboard");
        }

        List<CounterAssignment> assignments =
                assignmentRepository.findByUser_UserIdAndIsActiveTrue(
                        staff.getUserId());

        List<StaffDashboardResponse.CounterDashboardResponse> counters =
                assignments.stream().map(assignment -> {

                    Counter counter = assignment.getCounter();

                    Long branchServiceId = counter.getBranchService()
                            .getBranchServiceId();

                    String serviceName = counter.getBranchService()
                            .getBankingService().getServiceName();

                    List<Token> servingTokens = tokenRepository
                            .findByBranchServiceIdAndStatusOrderByGeneratedAtAsc(
                                    branchServiceId,
                                    TokenStatus.SERVING);

                    List<Token> calledTokens = tokenRepository
                            .findByBranchServiceIdAndStatusOrderByGeneratedAtAsc(
                                    branchServiceId,
                                    TokenStatus.CALLED);

                    List<Token> waitingTokens = tokenRepository
                            .findByBranchServiceIdAndStatusOrderByGeneratedAtAsc(
                                    branchServiceId,
                                    TokenStatus.WAITING);

                    long waitingCount = tokenRepository
                            .countByBranchServiceIdAndStatus(
                                    branchServiceId,
                                    TokenStatus.WAITING);

                    Token activeToken = !servingTokens.isEmpty()
                            ? servingTokens.get(0)
                            : (!calledTokens.isEmpty()
                                ? calledTokens.get(0)
                                : null);

                    TokenResponse currentServing =
                            activeToken == null
                                    ? null
                                    : TokenResponse.from(activeToken);

                    TokenResponse nextWaiting =
                            waitingTokens.isEmpty()
                                    ? null
                                    : TokenResponse.from(waitingTokens.get(0));

                    return new StaffDashboardResponse.CounterDashboardResponse(
                            counter.getCounterId(),
                            counter.getCounterName(),
                            branchServiceId,
                            serviceName,
                            waitingCount,
                            currentServing,
                            nextWaiting
                    );

                }).toList();

        return new StaffDashboardResponse(
                staff.getUserId(),
                staff.getFullName(),
                counters
        );
    }
}

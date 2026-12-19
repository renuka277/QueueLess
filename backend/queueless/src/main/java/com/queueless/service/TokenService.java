
package com.queueless.service;

import com.queueless.dto.QueueStatusResponse;
import com.queueless.dto.TokenRequest;
import com.queueless.dto.TokenResponse;
import com.queueless.entity.*;
import com.queueless.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TokenService {

    private final TokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final BranchServiceMappingRepository mappingRepository;
    private final NotificationService notificationService;

    public TokenService(
            TokenRepository tokenRepository,
            UserRepository userRepository,
            BranchServiceMappingRepository mappingRepository,
            NotificationService notificationService) {

        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
        this.mappingRepository = mappingRepository;
        this.notificationService = notificationService;
    }

    // Get all tokens belonging to the logged-in customer
    public List<TokenResponse> getMyTokens() {

        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        return tokenRepository
                .findByUserIdOrderByGeneratedAtDesc(user.getUserId())
                .stream()
                .map(TokenResponse::from)
                .toList();
    }
@Transactional
public void updateQueuePositions(Long branchServiceId) {

    List<Token> waitingTokens = tokenRepository
            .findByBranchServiceIdAndStatusOrderByGeneratedAtAsc(
                    branchServiceId,
                    TokenStatus.WAITING
            );

    int position = 1;

    for (Token token : waitingTokens) {
        token.setQueuePosition(position++);
    }

    tokenRepository.saveAll(waitingTokens);
}
    // Get a particular token belonging to the logged-in customer
    public TokenResponse getMyToken(Long tokenId) {

        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        Token token = tokenRepository
                .findByTokenIdAndUserId(tokenId, user.getUserId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Token not found"));

        return TokenResponse.from(token);
    }

    // Generate a new queue token
    @Transactional
    public TokenResponse generateToken(TokenRequest request) {

        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        BranchServiceMapping mapping = mappingRepository
                .findById(request.branchServiceId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Branch service not found"));

        if (!Boolean.TRUE.equals(mapping.getIsAvailable())
                || !Boolean.TRUE.equals(
                        mapping.getBankingService().getIsActive())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This service is currently unavailable");
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);

        Long branchServiceId = mapping.getBranchServiceId();

        long dailyCount = tokenRepository
                .countByBranchServiceIdAndGeneratedAtBetween(
                        branchServiceId,
                        startOfDay,
                        endOfDay.minusNanos(1));

        String serviceCode =
                mapping.getBankingService().getServiceCode();

        String tokenNumber = String.format(
                "%s-%03d", serviceCode, dailyCount + 1);

        List<TokenStatus> activeStatuses = List.of(
                TokenStatus.WAITING,
                TokenStatus.CALLED,
                TokenStatus.SERVING);

        long peopleAhead = tokenRepository.countActiveQueue(
                branchServiceId, activeStatuses, now);

        int queuePosition = (int) peopleAhead + 1;

        Token token = new Token();
        token.setTokenNumber(tokenNumber);
        token.setUserId(user.getUserId());
        token.setBranchServiceId(branchServiceId);
        token.setQueuePosition(queuePosition);
        token.setStatus(TokenStatus.WAITING);

        Token savedToken = tokenRepository.save(token);

        notificationService.createNotification(
                savedToken.getUserId(),
                savedToken.getTokenId(),
                "Your queue token " + savedToken.getTokenNumber()
                        + " has been generated successfully.");

        return TokenResponse.from(savedToken);
    }

    // Cancel a waiting token
    @Transactional
    public TokenResponse cancelToken(Long tokenId) {

        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        Token token = tokenRepository
                .findByTokenIdAndUserId(tokenId, user.getUserId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Token not found"));

        if (token.getStatus() != TokenStatus.WAITING) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only waiting tokens can be cancelled");
        }

        token.setStatus(TokenStatus.CANCELLED);

        Token savedToken = tokenRepository.save(token);

        notificationService.createNotification(
                savedToken.getUserId(),
                savedToken.getTokenId(),
                "Your token " + savedToken.getTokenNumber()
                        + " has been cancelled.");
        updateQueuePositions(token.getBranchServiceId());
        return TokenResponse.from(savedToken);
    }
    
    // Get current queue position
    @Transactional
    public TokenResponse getQueueStatus(Long tokenId) {

        TokenResponse response = getMyToken(tokenId);

        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Token not found"));

        if (token.getStatus() == TokenStatus.WAITING) {

            long peopleAhead = tokenRepository.countActiveQueue(
                    token.getBranchServiceId(),
                    List.of(
                            TokenStatus.WAITING,
                            TokenStatus.CALLED,
                            TokenStatus.SERVING),
                    token.getGeneratedAt()) - 1;

            int position = (int) Math.max(0, peopleAhead) + 1;

            token.setQueuePosition(position);
            tokenRepository.save(token);

            return TokenResponse.from(token);
        }

        return response;
    }

    // Call the next waiting customer
    @Transactional
public TokenResponse callNextToken(Long branchServiceId) {

    List<Token> servingTokens = tokenRepository
            .findByBranchServiceIdAndStatusOrderByGeneratedAtAsc(
                    branchServiceId,
                    TokenStatus.SERVING
            );

    List<Token> calledTokens = tokenRepository
            .findByBranchServiceIdAndStatusOrderByGeneratedAtAsc(
                    branchServiceId,
                    TokenStatus.CALLED
            );

    if (!servingTokens.isEmpty() || !calledTokens.isEmpty()) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Complete the current customer before calling the next customer"
        );
    }

    List<Token> waitingTokens = tokenRepository
            .findByBranchServiceIdAndStatusOrderByGeneratedAtAsc(
                    branchServiceId,
                    TokenStatus.WAITING
            );

    if (waitingTokens.isEmpty()) {
        throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "No waiting customers in this queue"
        );
    }

    Token token = waitingTokens.get(0);

    token.setStatus(TokenStatus.CALLED);
    token.setCalledAt(LocalDateTime.now());

    Token savedToken = tokenRepository.save(token);

    notificationService.createNotification(
            savedToken.getUserId(),
            savedToken.getTokenId(),
            "Your token " + savedToken.getTokenNumber()
                    + " has been called. Please proceed to the counter."
    );

    return TokenResponse.from(savedToken);
}

    // Start serving a customer
    @Transactional
    public TokenResponse startServing(Long tokenId) {

        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Token not found"));

        if (token.getStatus() != TokenStatus.CALLED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only called tokens can start service");
        }

        token.setStatus(TokenStatus.SERVING);
        token.setStartedAt(LocalDateTime.now());

        return TokenResponse.from(tokenRepository.save(token));
    }

    // Complete customer service
    @Transactional
    public TokenResponse completeService(Long tokenId) {

        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Token not found"));

        if (token.getStatus() != TokenStatus.SERVING) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only serving tokens can be completed");
                
        }
        updateQueuePositions(token.getBranchServiceId());
        token.setStatus(TokenStatus.COMPLETED);
        token.setCompletedAt(LocalDateTime.now());

        Token savedToken = tokenRepository.save(token);

        notificationService.createNotification(
                savedToken.getUserId(),
                savedToken.getTokenId(),
                "Your service for token " + savedToken.getTokenNumber()
                        + " has been completed successfully.");

        return TokenResponse.from(savedToken);
    }

    // Skip a called customer
    @Transactional
    public TokenResponse skipToken(Long tokenId) {

        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Token not found"));

        if (token.getStatus() != TokenStatus.CALLED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only called tokens can be skipped");
        }

        token.setStatus(TokenStatus.SKIPPED);

        Token savedToken = tokenRepository.save(token);

        notificationService.createNotification(
                savedToken.getUserId(),
                savedToken.getTokenId(),
                "Your token " + savedToken.getTokenNumber()
                        + " has been skipped.");
        updateQueuePositions(token.getBranchServiceId());
        return TokenResponse.from(savedToken);
    }

    // Get detailed queue status with estimated waiting time
    @Transactional
    public QueueStatusResponse getDetailedQueueStatus(Long tokenId) {

        getMyToken(tokenId);

        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Token not found"));

        if (token.getStatus() != TokenStatus.WAITING) {
            return new QueueStatusResponse(
                    token.getTokenId(),
                    token.getTokenNumber(),
                    token.getStatus().name(),
                    token.getQueuePosition(),
                    0,
                    LocalDateTime.now());
        }

        BranchServiceMapping mapping = mappingRepository
                .findById(token.getBranchServiceId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Branch service not found"));

        List<TokenStatus> activeStatuses = List.of(
                TokenStatus.WAITING,
                TokenStatus.CALLED,
                TokenStatus.SERVING);

        long activeTokensAhead = tokenRepository.countActiveQueue(
                token.getBranchServiceId(),
                activeStatuses,
                token.getGeneratedAt());

        int position = (int) activeTokensAhead;

        int averageServiceTime = mapping.getBankingService()
                .getAverageServiceTime();

        int estimatedWait = Math.max(
                0, (position - 1) * averageServiceTime);

        LocalDateTime estimatedServiceTime =
                LocalDateTime.now().plusMinutes(estimatedWait);

        token.setQueuePosition(position);
        tokenRepository.save(token);

        return new QueueStatusResponse(
                token.getTokenId(),
                token.getTokenNumber(),
                token.getStatus().name(),
                position,
                estimatedWait,
                estimatedServiceTime);
    }
    // Get all tokens for admin monitoring
public List<TokenResponse> getAllTokens() {
    return tokenRepository
            .findAllByOrderByGeneratedAtDesc()
            .stream()
            .map(TokenResponse::from)
            .toList();
}
}

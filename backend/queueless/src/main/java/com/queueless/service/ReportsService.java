package com.queueless.service;

import com.queueless.dto.DailyReportResponse;
import com.queueless.dto.ReportBreakdownResponse;
import com.queueless.dto.ReportSummaryResponse;
import com.queueless.entity.*;
import com.queueless.repository.BranchServiceMappingRepository;
import com.queueless.repository.TokenRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ReportsService {

    private final TokenRepository tokenRepository;
    private final BranchServiceMappingRepository mappingRepository;

    public ReportsService(
            TokenRepository tokenRepository,
            BranchServiceMappingRepository mappingRepository) {
        this.tokenRepository = tokenRepository;
        this.mappingRepository = mappingRepository;
    }

    public ReportSummaryResponse getSummary() {
        List<Token> tokens = tokenRepository.findAll();

        long waiting = count(tokens, TokenStatus.WAITING);
        long called = count(tokens, TokenStatus.CALLED);
        long serving = count(tokens, TokenStatus.SERVING);
        long completed = count(tokens, TokenStatus.COMPLETED);
        long cancelled = count(tokens, TokenStatus.CANCELLED);
        long skipped = count(tokens, TokenStatus.SKIPPED);

        return new ReportSummaryResponse(
                tokens.size(),
                waiting,
                called,
                serving,
                completed,
                cancelled,
                skipped,
                waiting + called + serving
        );
    }

    public List<ReportBreakdownResponse> getBankReport() {
        return getBreakdown(
                Bank.class,
                mapping -> mapping.getBranch().getBank(),
                Bank::getBankId,
                Bank::getBankName
        );
    }

    public List<ReportBreakdownResponse> getBranchReport() {
        return getBreakdown(
                Branch.class,
                BranchServiceMapping::getBranch,
                Branch::getBranchId,
                Branch::getBranchName
        );
    }

    public List<ReportBreakdownResponse> getServiceReport() {
        return getBreakdown(
                BankingService.class,
                BranchServiceMapping::getBankingService,
                BankingService::getServiceId,
                BankingService::getServiceName
        );
    }

    private <T> List<ReportBreakdownResponse> getBreakdown(
            Class<T> type,
            Function<BranchServiceMapping, T> entityFunction,
            Function<T, Long> idFunction,
            Function<T, String> nameFunction) {

        List<Token> tokens = tokenRepository.findAll();
        List<BranchServiceMapping> mappings =
                mappingRepository.findAllWithDetails();

        Map<Long, T> entities = new HashMap<>();

        for (BranchServiceMapping mapping : mappings) {
            T entity = entityFunction.apply(mapping);
            entities.put(idFunction.apply(entity), entity);
        }

        Map<Long, Long> mappingToEntity = new HashMap<>();

        for (BranchServiceMapping mapping : mappings) {
            T entity = entityFunction.apply(mapping);
            mappingToEntity.put(
                    mapping.getBranchServiceId(),
                    idFunction.apply(entity)
            );
        }

        Map<Long, List<Token>> groupedTokens = tokens.stream()
                .filter(token -> mappingToEntity.containsKey(
                        token.getBranchServiceId()))
                .collect(Collectors.groupingBy(
                        token -> mappingToEntity.get(
                                token.getBranchServiceId())
                ));

        List<ReportBreakdownResponse> result = new ArrayList<>();

        for (Map.Entry<Long, T> entry : entities.entrySet()) {
            List<Token> entityTokens = groupedTokens.getOrDefault(
                    entry.getKey(), Collections.emptyList());

            result.add(createBreakdown(
                    entry.getKey(),
                    nameFunction.apply(entry.getValue()),
                    entityTokens
            ));
        }

        result.sort(Comparator.comparing(
                ReportBreakdownResponse::totalTokens
        ).reversed());

        return result;
    }

    public List<DailyReportResponse> getDailyReport() {
        Map<LocalDate, List<Token>> grouped = tokenRepository.findAll()
                .stream()
                .filter(token -> token.getGeneratedAt() != null)
                .collect(Collectors.groupingBy(
                        token -> token.getGeneratedAt().toLocalDate()
                ));

        return grouped.entrySet().stream()
                .map(entry -> {
                    List<Token> tokens = entry.getValue();

                    return new DailyReportResponse(
                            entry.getKey(),
                            tokens.size(),
                            count(tokens, TokenStatus.WAITING),
                            count(tokens, TokenStatus.CALLED),
                            count(tokens, TokenStatus.SERVING),
                            count(tokens, TokenStatus.COMPLETED),
                            count(tokens, TokenStatus.CANCELLED),
                            count(tokens, TokenStatus.SKIPPED)
                    );
                })
                .sorted(Comparator.comparing(
                        DailyReportResponse::date
                ).reversed())
                .toList();
    }

    private ReportBreakdownResponse createBreakdown(
            Long id,
            String name,
            List<Token> tokens) {

        return new ReportBreakdownResponse(
                id,
                name,
                tokens.size(),
                count(tokens, TokenStatus.WAITING),
                count(tokens, TokenStatus.CALLED),
                count(tokens, TokenStatus.SERVING),
                count(tokens, TokenStatus.COMPLETED),
                count(tokens, TokenStatus.CANCELLED),
                count(tokens, TokenStatus.SKIPPED)
        );
    }

    private long count(List<Token> tokens, TokenStatus status) {
        return tokens.stream()
                .filter(token -> token.getStatus() == status)
                .count();
    }
}
package com.queueless.service;

import com.queueless.dto.CounterResponse;
import com.queueless.entity.CounterStatus;
import com.queueless.repository.CounterRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CounterService {

    private final CounterRepository counterRepository;

    public CounterService(CounterRepository counterRepository) {
        this.counterRepository = counterRepository;
    }

    public List<CounterResponse> getActiveCounters() {

        return counterRepository
                .findByCounterStatus(CounterStatus.ACTIVE)
                .stream()
                .map(counter -> new CounterResponse(
                        counter.getCounterId(),
                        counter.getCounterName(),
                        counter.getCounterCode(),
                        counter.getCounterStatus().name(),
                        counter.getBranchService().getBranchServiceId()
                ))
                .toList();
    }
}
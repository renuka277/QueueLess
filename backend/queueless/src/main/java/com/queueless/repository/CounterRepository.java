package com.queueless.repository;

import com.queueless.entity.Counter;
import com.queueless.entity.CounterStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CounterRepository
        extends JpaRepository<Counter, Long> {
                List<Counter> findByCounterStatus(CounterStatus counterStatus);
}
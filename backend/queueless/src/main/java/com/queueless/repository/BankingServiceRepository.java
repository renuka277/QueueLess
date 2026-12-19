
package com.queueless.repository;

import com.queueless.entity.BankingService;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BankingServiceRepository
        extends JpaRepository<BankingService, Long> {
}

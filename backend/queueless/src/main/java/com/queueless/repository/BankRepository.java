
package com.queueless.repository;

import com.queueless.entity.Bank;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BankRepository extends JpaRepository<Bank, Long> {

    List<Bank> findByIsActiveTrue();

    boolean existsByBankCode(String bankCode);
}

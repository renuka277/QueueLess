
package com.queueless.service;

import com.queueless.entity.Bank;
import com.queueless.repository.BankRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BankService {

    private final BankRepository bankRepository;

    public BankService(BankRepository bankRepository) {
        this.bankRepository = bankRepository;
    }

    public List<Bank> getAllActiveBanks() {
        return bankRepository.findByIsActiveTrue();
    }
}

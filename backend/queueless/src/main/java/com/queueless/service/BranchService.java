
package com.queueless.service;

import com.queueless.entity.Branch;
import com.queueless.repository.BranchRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BranchService {

    private final BranchRepository branchRepository;

    public BranchService(BranchRepository branchRepository) {
        this.branchRepository = branchRepository;
    }

    public List<Branch> getBranchesByBank(Long bankId) {
        return branchRepository.findByBank_BankIdAndIsActiveTrue(bankId);
    }
}

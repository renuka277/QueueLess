
package com.queueless.service;

import com.queueless.dto.ServiceResponse;
import com.queueless.repository.BranchServiceMappingRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BankingServiceManager {

    private final BranchServiceMappingRepository repository;

    public BankingServiceManager(
            BranchServiceMappingRepository repository) {
        this.repository = repository;
    }

    public List<ServiceResponse> getServicesByBranch(Long branchId) {
        return repository.findServicesByBranch(branchId);
    }
}

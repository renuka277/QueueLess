
package com.queueless.controller;

import com.queueless.dto.ServiceResponse;
import com.queueless.service.BankingServiceManager;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/branches")
public class BankingServiceController {

    private final BankingServiceManager serviceManager;

    public BankingServiceController(
            BankingServiceManager serviceManager) {
        this.serviceManager = serviceManager;
    }

    @GetMapping("/{branchId}/services")
    public List<ServiceResponse> getServices(
            @PathVariable Long branchId) {

        return serviceManager.getServicesByBranch(branchId);
    }
}

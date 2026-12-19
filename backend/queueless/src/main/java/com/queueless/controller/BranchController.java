
package com.queueless.controller;

import com.queueless.entity.Branch;
import com.queueless.service.BranchService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/banks")
public class BranchController {

    private final BranchService branchService;

    public BranchController(BranchService branchService) {
        this.branchService = branchService;
    }

    @GetMapping("/{bankId}/branches")
    public List<Branch> getBranchesByBank(@PathVariable Long bankId) {
        return branchService.getBranchesByBank(bankId);
    }
}

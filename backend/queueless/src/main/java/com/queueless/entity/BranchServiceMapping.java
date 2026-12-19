
package com.queueless.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "branch_services")
public class BranchServiceMapping {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "branch_service_id")
    private Long branchServiceId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branch_id")
    private Branch branch;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id")
    private BankingService bankingService;

    @Column(name = "is_available")
    private Boolean isAvailable;

    public BranchServiceMapping() {}

    public Long getBranchServiceId() {
        return branchServiceId;
    }

    public Branch getBranch() {
        return branch;
    }

    public BankingService getBankingService() {
        return bankingService;
    }

    public Boolean getIsAvailable() {
        return isAvailable;
    }
}

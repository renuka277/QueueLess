package com.queueless.repository;

import com.queueless.entity.BranchServiceMapping;
import com.queueless.dto.ServiceResponse;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BranchServiceMappingRepository
        extends JpaRepository<BranchServiceMapping, Long> {

    @Query("""
        SELECT new com.queueless.dto.ServiceResponse(
            bs.branchServiceId,
            s.serviceId,
            s.serviceName,
            s.serviceCode,
            s.description,
            s.averageServiceTime
        )
        FROM BranchServiceMapping bs
        JOIN bs.bankingService s
        WHERE bs.branch.branchId = :branchId
        AND bs.isAvailable = true
        AND s.isActive = true
    """)
    List<ServiceResponse> findServicesByBranch(
            @Param("branchId") Long branchId
    );

    @Query("""
        SELECT bs
        FROM BranchServiceMapping bs
        JOIN FETCH bs.branch b
        JOIN FETCH b.bank
        JOIN FETCH bs.bankingService
    """)
    List<BranchServiceMapping> findAllWithDetails();
}
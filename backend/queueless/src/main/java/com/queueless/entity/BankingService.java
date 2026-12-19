
package com.queueless.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "services")
public class BankingService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "service_id")
    private Long serviceId;

    @Column(name = "service_name", nullable = false)
    private String serviceName;

    @Column(name = "service_code", nullable = false)
    private String serviceCode;

    private String description;

    @Column(name = "average_service_time")
    private Integer averageServiceTime;

    @Column(name = "is_active")
    private Boolean isActive;

    public BankingService() {}

    public Long getServiceId() {
        return serviceId;
    }

    public String getServiceName() {
        return serviceName;
    }

    public String getServiceCode() {
        return serviceCode;
    }

    public String getDescription() {
        return description;
    }

    public Integer getAverageServiceTime() {
        return averageServiceTime;
    }

    public Boolean getIsActive() {
        return isActive;
    }
}

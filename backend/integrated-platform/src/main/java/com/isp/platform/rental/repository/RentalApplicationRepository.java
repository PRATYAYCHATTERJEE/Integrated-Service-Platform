
package com.isp.platform.rental.repository;

import com.isp.platform.rental.entity.RentalApplication;
import com.isp.platform.rental.entity.RentalApplication.ApplicationStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RentalApplicationRepository
        extends JpaRepository<RentalApplication, Long> {

    // Find all applications submitted by a particular tenant
    List<RentalApplication> findByTenantIdOrderBySubmittedAtDesc(
            Long tenantId
    );

    // Find applications by approval status
    List<RentalApplication> findByStatusOrderBySubmittedAtDesc(
            ApplicationStatus status
    );

    // Check whether a tenant has already applied for a property
    boolean existsByTenantIdAndPropertyId(
            Long tenantId,
            Long propertyId
    );

    // Find applications for properties owned by a particular provider
    List<RentalApplication>
            findByProperty_Provider_EmailAndStatusOrderBySubmittedAtDesc(
                    String providerEmail,
                    ApplicationStatus status
            );
}

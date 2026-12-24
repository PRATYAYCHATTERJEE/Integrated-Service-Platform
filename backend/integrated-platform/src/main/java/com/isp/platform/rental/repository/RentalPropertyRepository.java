
package com.isp.platform.rental.repository;

import com.isp.platform.rental.entity.RentalProperty;
import com.isp.platform.rental.entity.RentalProperty.PropertyStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RentalPropertyRepository extends JpaRepository<RentalProperty, Long> {

    // Find all properties belonging to a Rental Provider
    List<RentalProperty> findByProviderIdOrderByCreatedAtDesc(Long providerId);

    // Find properties by status (PENDING, APPROVED, or REJECTED)
    List<RentalProperty> findByStatusOrderByCreatedAtDesc(PropertyStatus status);

}

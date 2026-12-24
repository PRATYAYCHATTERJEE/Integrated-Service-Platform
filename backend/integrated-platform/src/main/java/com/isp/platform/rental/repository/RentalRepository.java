
package com.isp.platform.rental.repository;

import com.isp.platform.rental.entity.RentalUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RentalRepository extends JpaRepository<RentalUser, Long> {

    Optional<RentalUser> findByEmail(String email);

    boolean existsByEmail(String email);

}

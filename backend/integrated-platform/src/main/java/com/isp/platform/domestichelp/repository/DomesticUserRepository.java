
package com.isp.platform.domestichelp.repository;

import com.isp.platform.domestichelp.entity.DomesticUser;
import com.isp.platform.domestichelp.entity.DomesticUser.AccountStatus;
import com.isp.platform.domestichelp.entity.DomesticUser.DomesticRole;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DomesticUserRepository extends JpaRepository<DomesticUser, Long> {

    Optional<DomesticUser> findByEmail(String email);

    boolean existsByEmail(String email);

    List<DomesticUser> findByRoleAndStatusOrderByCreatedAtDesc(
        DomesticRole role,
        AccountStatus status
    );

    List<DomesticUser> findByRoleOrderByCreatedAtDesc(
        DomesticRole role
    );

}

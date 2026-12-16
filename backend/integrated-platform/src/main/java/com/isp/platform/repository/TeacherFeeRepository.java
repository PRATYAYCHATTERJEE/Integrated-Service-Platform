
package com.isp.platform.repository;

import com.isp.platform.entity.TeacherFee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TeacherFeeRepository extends JpaRepository<TeacherFee, Long> {

    Optional<TeacherFee> findByTeacherEmail(String teacherEmail);

}

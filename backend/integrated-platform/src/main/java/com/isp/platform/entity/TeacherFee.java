
package com.isp.platform.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "teacher_fees",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = "teacher_email")
    }
)
public class TeacherFee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "teacher_email", nullable = false, unique = true)
    private String teacherEmail;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal monthlyFee;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal oneToOneFee;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal groupFee;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal onlineFee;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal offlineFee;

    @ElementCollection
    @CollectionTable(
        name = "teacher_subject_fees",
        joinColumns = @JoinColumn(name = "teacher_fee_id")
    )
    private List<SubjectFee> subjects = new ArrayList<>();

    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void updateTimestamp() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getTeacherEmail() {
        return teacherEmail;
    }

    public void setTeacherEmail(String teacherEmail) {
        this.teacherEmail = teacherEmail;
    }

    public BigDecimal getMonthlyFee() {
        return monthlyFee;
    }

    public void setMonthlyFee(BigDecimal monthlyFee) {
        this.monthlyFee = monthlyFee;
    }

    public BigDecimal getOneToOneFee() {
        return oneToOneFee;
    }

    public void setOneToOneFee(BigDecimal oneToOneFee) {
        this.oneToOneFee = oneToOneFee;
    }

    public BigDecimal getGroupFee() {
        return groupFee;
    }

    public void setGroupFee(BigDecimal groupFee) {
        this.groupFee = groupFee;
    }

    public BigDecimal getOnlineFee() {
        return onlineFee;
    }

    public void setOnlineFee(BigDecimal onlineFee) {
        this.onlineFee = onlineFee;
    }

    public BigDecimal getOfflineFee() {
        return offlineFee;
    }

    public void setOfflineFee(BigDecimal offlineFee) {
        this.offlineFee = offlineFee;
    }

    public List<SubjectFee> getSubjects() {
        return subjects;
    }

    public void setSubjects(List<SubjectFee> subjects) {
        this.subjects = subjects;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    @Embeddable
    public static class SubjectFee {

        @Column(name = "subject_name", nullable = false)
        private String subjectName;

        @Column(name = "subject_fee", nullable = false, precision = 10, scale = 2)
        private BigDecimal fee;

        public SubjectFee() {
        }

        public SubjectFee(String subjectName, BigDecimal fee) {
            this.subjectName = subjectName;
            this.fee = fee;
        }

        public String getSubjectName() {
            return subjectName;
        }

        public void setSubjectName(String subjectName) {
            this.subjectName = subjectName;
        }

        public BigDecimal getFee() {
            return fee;
        }

        public void setFee(BigDecimal fee) {
            this.fee = fee;
        }
    }
}

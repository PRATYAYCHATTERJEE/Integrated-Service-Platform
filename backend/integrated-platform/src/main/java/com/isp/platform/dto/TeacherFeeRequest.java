
package com.isp.platform.dto;

import java.math.BigDecimal;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class TeacherFeeRequest {

    @NotNull
    @DecimalMin("0.00")
    private BigDecimal monthlyFee;

    @NotNull
    @DecimalMin("0.00")
    private BigDecimal oneToOneFee;

    @NotNull
    @DecimalMin("0.00")
    private BigDecimal groupFee;

    @NotNull
    @DecimalMin("0.00")
    private BigDecimal onlineFee;

    @NotNull
    @DecimalMin("0.00")
    private BigDecimal offlineFee;

    @NotNull
    @Size(min = 1, max = 3)
    @Valid
    private List<SubjectFeeRequest> subjects;

    public static class SubjectFeeRequest {

        @NotBlank
        @Size(max = 100)
        private String subjectName;

        @NotNull
        @DecimalMin("0.00")
        private BigDecimal fee;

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

    public List<SubjectFeeRequest> getSubjects() {
        return subjects;
    }

    public void setSubjects(List<SubjectFeeRequest> subjects) {
        this.subjects = subjects;
    }
}

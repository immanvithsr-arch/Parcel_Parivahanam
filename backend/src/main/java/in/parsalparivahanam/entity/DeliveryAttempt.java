package in.parsalparivahanam.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "delivery_attempts")
public class DeliveryAttempt {

    public enum AttemptResult {
        SUCCESSFUL, CUSTOMER_UNAVAILABLE, INCORRECT_ADDRESS, CUSTOMER_REFUSED, OTHER
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "attempt_id")
    private Long attemptId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parcel_id", nullable = false)
    private Parcel parcel;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agent_id", nullable = false)
    private DeliveryAgent agent;

    @Column(name = "attempt_number", nullable = false)
    private Integer attemptNumber;

    @Column(name = "attempt_at", nullable = false)
    private LocalDateTime attemptAt = LocalDateTime.now();

    @Enumerated(EnumType.STRING)
    @Column(name = "attempt_result", nullable = false, length = 30)
    private AttemptResult attemptResult;

    @Column(name = "failure_reason", length = 255)
    private String failureReason;

    @Column(length = 500)
    private String remarks;

    @Column(name = "next_attempt_date")
    private LocalDate nextAttemptDate;

    public Long getAttemptId() { return attemptId; }
    public void setAttemptId(Long attemptId) { this.attemptId = attemptId; }
    public Parcel getParcel() { return parcel; }
    public void setParcel(Parcel parcel) { this.parcel = parcel; }
    public DeliveryAgent getAgent() { return agent; }
    public void setAgent(DeliveryAgent agent) { this.agent = agent; }
    public Integer getAttemptNumber() { return attemptNumber; }
    public void setAttemptNumber(Integer attemptNumber) { this.attemptNumber = attemptNumber; }
    public LocalDateTime getAttemptAt() { return attemptAt; }
    public void setAttemptAt(LocalDateTime attemptAt) { this.attemptAt = attemptAt; }
    public AttemptResult getAttemptResult() { return attemptResult; }
    public void setAttemptResult(AttemptResult attemptResult) { this.attemptResult = attemptResult; }
    public String getFailureReason() { return failureReason; }
    public void setFailureReason(String failureReason) { this.failureReason = failureReason; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public LocalDate getNextAttemptDate() { return nextAttemptDate; }
    public void setNextAttemptDate(LocalDate nextAttemptDate) { this.nextAttemptDate = nextAttemptDate; }
}

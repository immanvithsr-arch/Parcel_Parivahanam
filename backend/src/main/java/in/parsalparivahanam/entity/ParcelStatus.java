package in.parsalparivahanam.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "parcel_statuses")
public class ParcelStatus {

    @Id
    @Column(name = "status_code", length = 30)
    private String statusCode;

    @Column(name = "display_label", nullable = false, length = 60)
    private String displayLabel;

    @Column(nullable = false, length = 255)
    private String description;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;

    @Column(name = "is_terminal", nullable = false)
    private Boolean isTerminal = false;

    public ParcelStatus() {}

    public ParcelStatus(String statusCode, String displayLabel, String description, Integer sortOrder, Boolean isTerminal) {
        this.statusCode = statusCode;
        this.displayLabel = displayLabel;
        this.description = description;
        this.sortOrder = sortOrder;
        this.isTerminal = isTerminal;
    }

    public String getStatusCode() { return statusCode; }
    public void setStatusCode(String statusCode) { this.statusCode = statusCode; }
    public String getDisplayLabel() { return displayLabel; }
    public void setDisplayLabel(String displayLabel) { this.displayLabel = displayLabel; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
    public Boolean getIsTerminal() { return isTerminal; }
    public void setIsTerminal(Boolean isTerminal) { this.isTerminal = isTerminal; }
}

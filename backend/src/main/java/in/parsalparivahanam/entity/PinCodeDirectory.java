package in.parsalparivahanam.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "pin_code_directory")
public class PinCodeDirectory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "pin_id")
    private Long pinId;

    @Column(name = "pin_code", nullable = false, length = 10)
    private String pinCode;

    @Column(name = "post_office_name", nullable = false, length = 120)
    private String postOfficeName;

    @Column(name = "area_name", nullable = false, length = 120)
    private String areaName;

    @Column(nullable = false, length = 80)
    private String city;

    @Column(nullable = false, length = 80)
    private String district;

    @Column(nullable = false, length = 80)
    private String state;

    @Column(name = "is_serviceable", nullable = false)
    private Boolean isServiceable = true;

    public Long getPinId() { return pinId; }
    public void setPinId(Long pinId) { this.pinId = pinId; }
    public String getPinCode() { return pinCode; }
    public void setPinCode(String pinCode) { this.pinCode = pinCode; }
    public String getPostOfficeName() { return postOfficeName; }
    public void setPostOfficeName(String postOfficeName) { this.postOfficeName = postOfficeName; }
    public String getAreaName() { return areaName; }
    public void setAreaName(String areaName) { this.areaName = areaName; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public Boolean getIsServiceable() { return isServiceable; }
    public void setIsServiceable(Boolean isServiceable) { this.isServiceable = isServiceable; }
}

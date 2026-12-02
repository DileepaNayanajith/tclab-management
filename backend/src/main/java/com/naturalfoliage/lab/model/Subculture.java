package com.naturalfoliage.lab.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Entity
public class Subculture {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @NotBlank @Column(nullable = false, unique = true) private String barcode;
    @ManyToOne(optional = false) private MotherBottle parent;
    // The exact bottle scanned to produce this culture. Older rows may not have this link.
    private String sourceBarcode;
    @ManyToOne(optional = false) private MediaComposition media;
    @Min(0) private int plantCount;
    private int cycle;
    private int subcultureWeek;
    @NotBlank private String technician;
    private boolean rooting;
    private LocalDate createdDate = LocalDate.now();
    private String origin;
    private String laminaFlow;
    @Enumerated(EnumType.STRING) private BottleStatus status = BottleStatus.ACTIVE;
    public Long getId() { return id; }
    public String getBarcode() { return barcode; }
    public void setBarcode(String barcode) { this.barcode = barcode; }
    public MotherBottle getParent() { return parent; }
    public void setParent(MotherBottle parent) { this.parent = parent; }
    public String getSourceBarcode() { return sourceBarcode; }
    public void setSourceBarcode(String sourceBarcode) { this.sourceBarcode = sourceBarcode; }
    public MediaComposition getMedia() { return media; }
    public void setMedia(MediaComposition media) { this.media = media; }
    public int getPlantCount() { return plantCount; }
    public void setPlantCount(int plantCount) { this.plantCount = plantCount; }
    public int getCycle() { return cycle; }
    public void setCycle(int cycle) { this.cycle = cycle; }
    public int getSubcultureWeek() { return subcultureWeek; }
    public void setSubcultureWeek(int subcultureWeek) { this.subcultureWeek = subcultureWeek; }
    public String getTechnician() { return technician; }
    public void setTechnician(String technician) { this.technician = technician; }
    public boolean isRooting() { return rooting; }
    public void setRooting(boolean rooting) { this.rooting = rooting; }
    public LocalDate getCreatedDate() { return createdDate; }
    public void setCreatedDate(LocalDate createdDate) { this.createdDate = createdDate; }
    public String getOrigin() { return origin; }
    public void setOrigin(String origin) { this.origin = origin; }
    public String getLaminaFlow() { return laminaFlow; }
    public void setLaminaFlow(String laminaFlow) { this.laminaFlow = laminaFlow; }
    public BottleStatus getStatus() { return status; }
    public void setStatus(BottleStatus status) { this.status = status; }
}

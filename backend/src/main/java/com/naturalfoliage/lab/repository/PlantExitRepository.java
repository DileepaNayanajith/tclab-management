package com.naturalfoliage.lab.repository;

import com.naturalfoliage.lab.model.PlantExit;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlantExitRepository extends JpaRepository<PlantExit, Long> {
    java.util.List<PlantExit> findByBarcodeOrderByExitedAtAscIdAsc(String barcode);
}

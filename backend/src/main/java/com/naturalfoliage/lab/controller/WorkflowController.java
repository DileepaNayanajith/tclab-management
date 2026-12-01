package com.naturalfoliage.lab.controller;

import com.naturalfoliage.lab.model.*;
import com.naturalfoliage.lab.repository.*;
import com.naturalfoliage.lab.service.LabWorkflowService;
import com.naturalfoliage.lab.service.BarcodeResolverService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.*;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.time.temporal.WeekFields;

@RestController @RequestMapping("/api")
public class WorkflowController {
    private final LabWorkflowService workflow; private final DiscardRepository discards;
    private final PlantRepository plants; private final MediaCompositionRepository media; private final MotherBottleRepository mothers; private final SubcultureRepository subcultures; private final BarcodeResolverService barcodes;
    public WorkflowController(LabWorkflowService workflow, DiscardRepository discards, PlantRepository plants, MediaCompositionRepository media, MotherBottleRepository mothers, SubcultureRepository subcultures, BarcodeResolverService barcodes) {
        this.workflow = workflow; this.discards = discards; this.plants = plants; this.media = media; this.mothers = mothers; this.subcultures = subcultures; this.barcodes = barcodes;
    }
    public record DiscardRequest(@NotBlank String barcode, @NotBlank String reason) {}
    @GetMapping("/discards") @PreAuthorize("hasRole('ADMIN') or hasAuthority('ACCESS_DISCARDS')") List<DiscardRecord> discards(Authentication auth) {
        var all = discards.findAll();
        if (auth.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()))) return all;
        return all.stream().filter(item -> auth.getName().equals(item.getTechnician()))
            .sorted(Comparator.comparing(DiscardRecord::getId).reversed()).limit(20).toList();
    }
    @PostMapping("/discards") @PreAuthorize("hasRole('ADMIN') or hasAuthority('ACCESS_DISCARDS')") DiscardRecord discard(@Valid @RequestBody DiscardRequest request, Authentication auth) { return workflow.discard(request.barcode(), request.reason(), auth.getName()); }
    public record Option(Long id, String label) {}
    public record MediaOption(Long id, String label, int availableBottles) {}
    public record BarcodeOption(String value, String label) {}
    public record WorkflowOptions(List<Option> plants, List<MediaOption> media, List<Option> mothers, List<BarcodeOption> bottles) {}
    public record ScanDetails(String barcode, String plantCode, String plantName, int cycle,
        int nextCycle, int parentWeek, int currentYear, int currentWeek, String technician,
        String status, int plantCount, boolean rooting) {}
    @GetMapping("/workflow/options")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('ACCESS_MOTHER_BOTTLES','ACCESS_SUBCULTURES','ACCESS_DISCARDS','ACCESS_PLANT_EXIT')")
    WorkflowOptions workflowOptions() {
        var plantOptions = plants.findAll().stream().map(p -> new Option(p.getId(), p.getCode() + " — " + p.getName())).toList();
        var mediaOptions = media.findAll().stream().map(m -> new MediaOption(m.getId(), m.getCode() + " — " + m.getBasalMedia(), m.getAvailableBottles())).toList();
        var motherOptions = mothers.findAll().stream().filter(m -> m.getStatus() == BottleStatus.ACTIVE)
            .map(m -> new Option(m.getId(), m.getBarcode() + " — " + m.getPlant().getName())).toList();
        var bottleOptions = new ArrayList<BarcodeOption>();
        mothers.findAll().stream().filter(m -> m.getStatus() == BottleStatus.ACTIVE)
            .map(m -> new BarcodeOption(m.getBarcode(), m.getBarcode() + " — Plant initiation")).forEach(bottleOptions::add);
        subcultures.findAll().stream().filter(s -> s.getStatus() == BottleStatus.ACTIVE)
            .map(s -> new BarcodeOption(s.getBarcode(), s.getBarcode() + " — Subculture")) .forEach(bottleOptions::add);
        return new WorkflowOptions(plantOptions, mediaOptions, motherOptions, bottleOptions);
    }

    @GetMapping("/workflow/scan/{barcode}")
    @PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('ACCESS_SUBCULTURES','ACCESS_DISCARDS','ACCESS_PLANT_EXIT')")
    ScanDetails scan(@PathVariable String barcode) {
        var today = LocalDate.now();
        int currentWeek = today.get(WeekFields.ISO.weekOfWeekBasedYear());
        int currentYear = today.get(WeekFields.ISO.weekBasedYear());
        var subculture = barcodes.findSubculture(barcode);
        if (subculture.isPresent()) {
            var item = subculture.get(); var plant = item.getParent().getPlant();
            return new ScanDetails(item.getBarcode(), plant.getCode(), plant.getName(), item.getCycle(), item.getCycle() + 1,
                item.getSubcultureWeek(), currentYear, currentWeek, item.getTechnician(), item.getStatus().name(),
                item.getPlantCount(), item.isRooting());
        }
        var mother = barcodes.findMother(barcode).orElseThrow(() -> new IllegalArgumentException("Barcode not found"));
        return new ScanDetails(mother.getBarcode(), mother.getPlant().getCode(), mother.getPlant().getName(), mother.getCycle(),
            mother.getCycle() + 1, mother.getCultureWeek(), currentYear, currentWeek, mother.getTechnician(), mother.getStatus().name(),
            mother.getPlantCount(), false);
    }
    @GetMapping("/dashboard") @PreAuthorize("hasRole('ADMIN') or hasAuthority('ACCESS_DASHBOARD')") Map<String,Long> dashboard() {
        long availableMediaBottles = media.findAll().stream().mapToLong(MediaComposition::getAvailableBottles).sum();
        return Map.of("plants", plants.count(), "activeMothers", mothers.countByStatus(BottleStatus.ACTIVE),
            "activeSubcultures", subcultures.countByStatus(BottleStatus.ACTIVE), "availableMediaBottles", availableMediaBottles,
            "discards", discards.count());
    }

    public record AvailablePlant(String plantCode, String plantName, int initiation, int multiply, int rooting, int total) {}
    public record DashboardMediaStock(Long id, String code, int availableBottles) {}

    @GetMapping("/dashboard/media-stock") @PreAuthorize("hasRole('ADMIN') or hasAuthority('ACCESS_DASHBOARD')")
    List<DashboardMediaStock> dashboardMediaStock() {
        return media.findAll().stream()
            .map(item -> new DashboardMediaStock(item.getId(), item.getCode(), item.getAvailableBottles()))
            .sorted(Comparator.comparing(DashboardMediaStock::code)).toList();
    }
    public record OldCulture(String stage, int subcultureWeek, String plantCode, String variety,
        int bottles, int totalPlants, long ageWeeks, List<String> barcodes) {}
    public record DashboardDetails(List<AvailablePlant> availablePlants, List<OldCulture> oldCultures) {}

    @GetMapping("/dashboard/details") @PreAuthorize("hasRole('ADMIN') or hasAuthority('ACCESS_DASHBOARD')")
    DashboardDetails dashboardDetails() {
        // A discard record is authoritative even if an older bottle row still says ACTIVE.
        var discardedBarcodes = new HashSet<String>();
        discards.findAll().forEach(record -> discardedBarcodes.add(record.getBarcode()));
        var active = subcultures.findAll().stream()
            .filter(culture -> culture.getStatus() == BottleStatus.ACTIVE
                && !discardedBarcodes.contains(culture.getBarcode()))
            .toList();

        record AvailableKey(String code, String name) {}
        var availableGroups = new LinkedHashMap<AvailableKey, int[]>();
        for (var mother : mothers.findAll()) {
            if (mother.getStatus() != BottleStatus.ACTIVE || discardedBarcodes.contains(mother.getBarcode())) continue;
            var plant = mother.getPlant();
            var totals = availableGroups.computeIfAbsent(
                new AvailableKey(plant.getCode(), displayName(plant)), key -> new int[3]);
            totals[0] += mother.getPlantCount();
        }
        for (var culture : active) {
            var plant = culture.getParent().getPlant();
            var totals = availableGroups.computeIfAbsent(
                new AvailableKey(plant.getCode(), displayName(plant)), key -> new int[3]);
            totals[culture.isRooting() ? 2 : 1] += culture.getPlantCount();
        }
        var available = availableGroups.entrySet().stream()
            .map(entry -> new AvailablePlant(entry.getKey().code(), entry.getKey().name(),
                entry.getValue()[0], entry.getValue()[1], entry.getValue()[2],
                entry.getValue()[0] + entry.getValue()[1] + entry.getValue()[2]))
            .filter(item -> item.total() > 0)
            .sorted(Comparator.comparing(AvailablePlant::plantCode))
            .toList();

        record OldKey(String stage, int week, String code, String variety, long age) {}
        record OldBottle(String barcode, int plantCount) {}
        var oldGroups = new LinkedHashMap<OldKey, List<OldBottle>>();
        var today = LocalDate.now();
        var overdueBefore = today.minusWeeks(6);
        for (var mother : mothers.findAll()) {
            if (mother.getStatus() != BottleStatus.ACTIVE || discardedBarcodes.contains(mother.getBarcode()) ||
                mother.getCreatedDate() == null || !mother.getCreatedDate().isBefore(overdueBefore)) continue;
            long age = ChronoUnit.WEEKS.between(mother.getCreatedDate(), today);
            var plant = mother.getPlant();
            var key = new OldKey("Initiation", mother.getCultureWeek(), plant.getCode(), displayName(plant), age);
            oldGroups.computeIfAbsent(key, ignored -> new ArrayList<>())
                .add(new OldBottle(mother.getBarcode(), mother.getPlantCount()));
        }
        for (var culture : active) {
            if (culture.isRooting() || culture.getCreatedDate() == null ||
                !culture.getCreatedDate().isBefore(overdueBefore)) continue;
            long age = ChronoUnit.WEEKS.between(culture.getCreatedDate(), today);
            var plant = culture.getParent().getPlant();
            var key = new OldKey("Multiply", culture.getSubcultureWeek(), plant.getCode(), displayName(plant), age);
            oldGroups.computeIfAbsent(key, ignored -> new ArrayList<>())
                .add(new OldBottle(culture.getBarcode(), culture.getPlantCount()));
        }
        var oldCultures = oldGroups.entrySet().stream()
            .map(entry -> new OldCulture(entry.getKey().stage(), entry.getKey().week(), entry.getKey().code(),
                entry.getKey().variety(), entry.getValue().size(),
                entry.getValue().stream().mapToInt(OldBottle::plantCount).sum(), entry.getKey().age(),
                entry.getValue().stream().map(OldBottle::barcode).sorted().toList()))
            .sorted(Comparator.comparingLong(OldCulture::ageWeeks).reversed())
            .toList();
        return new DashboardDetails(available, oldCultures);
    }

    private String displayName(Plant plant) {
        return plant.getVariety() == null || plant.getVariety().isBlank()
            ? plant.getName() : plant.getName() + " — " + plant.getVariety();
    }
}

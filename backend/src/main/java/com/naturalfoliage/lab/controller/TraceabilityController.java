package com.naturalfoliage.lab.controller;

import com.naturalfoliage.lab.model.*;
import com.naturalfoliage.lab.repository.*;
import com.naturalfoliage.lab.service.BarcodeResolverService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/traceability")
@PreAuthorize("hasRole('ADMIN') or hasAuthority('ACCESS_TRACEABILITY')")
public class TraceabilityController {
    private final BarcodeResolverService barcodes;
    private final SubcultureRepository subcultures;
    private final DiscardRepository discards;
    private final PlantExitRepository exits;

    public TraceabilityController(BarcodeResolverService barcodes, SubcultureRepository subcultures,
                                  DiscardRepository discards, PlantExitRepository exits) {
        this.barcodes = barcodes;
        this.subcultures = subcultures;
        this.discards = discards;
        this.exits = exits;
    }

    public record Bottle(String barcode, String stage, String date, String technician, String mediaCode,
                         int plantsOnRecord, String status, String laminaFlow, String sourceBarcode) {}
    public record Event(String type, String date, String technician, int plants, String detail) {}
    public record Trace(String plantCode, String plantName, Bottle selected, List<Bottle> lineage,
                        List<Event> events, List<Bottle> children, String note) {}

    @GetMapping
    public Trace trace(@RequestParam String barcode) {
        if (barcode == null || barcode.isBlank()) throw new IllegalArgumentException("Scan or enter a bottle barcode");
        var selectedSubculture = barcodes.findSubculture(barcode);
        var root = selectedSubculture.map(Subculture::getParent)
            .orElseGet(() -> barcodes.findMother(barcode)
                .orElseThrow(() -> new IllegalArgumentException("Bottle barcode not found")));
        var plant = root.getPlant();
        var lineage = new ArrayList<Bottle>();
        lineage.add(bottle(root));
        boolean complete = true;

        if (selectedSubculture.isPresent()) {
            var reverse = new ArrayList<Subculture>();
            var visited = new HashSet<String>();
            Subculture cursor = selectedSubculture.get();
            while (cursor != null) {
                if (!visited.add(cursor.getBarcode())) { complete = false; break; }
                reverse.add(cursor);
                String source = cursor.getSourceBarcode();
                if (source == null || source.isBlank()) {
                    // The old schema saved the initiation bottle, but not every scanned parent.
                    if (cursor.getCycle() != root.getCycle() + 1) complete = false;
                    break;
                }
                if (source.equals(root.getBarcode())) {
                    if (cursor.getCycle() != root.getCycle() + 1) complete = false;
                    break;
                }
                var previous = subcultures.findByBarcode(source);
                if (previous.isEmpty() || !previous.get().getParent().getId().equals(root.getId())
                    || previous.get().getCycle() + 1 != cursor.getCycle()) {
                    complete = false;
                    break;
                }
                cursor = previous.get();
            }
            Collections.reverse(reverse);
            reverse.stream().map(this::bottle).forEach(lineage::add);
        }

        String selectedBarcode = selectedSubculture.map(Subculture::getBarcode).orElse(root.getBarcode());
        var events = new ArrayList<Event>();
        exits.findByBarcodeOrderByExitedAtAscIdAsc(selectedBarcode).forEach(exit -> events.add(
            new Event("Plant exit", exit.getExitedAt().toString(), exit.getTechnician(), exit.getQuantity(),
                exit.getDestination() + (exit.getReference() == null || exit.getReference().isBlank()
                    ? "" : " · " + exit.getReference()))));
        discards.findByBarcode(selectedBarcode).ifPresent(discard -> events.add(
            new Event("Discard", discard.getDiscardedDate().toString(), discard.getTechnician(),
                discard.getPlantCount(), discard.getReason())));
        events.sort(Comparator.comparing(Event::date));

        List<Subculture> childRows = selectedSubculture
            .map(item -> subcultures.findBySourceBarcodeOrderByCreatedDateAscIdAsc(item.getBarcode()))
            .orElseGet(() -> subcultures.findByParentIdAndCycleOrderByCreatedDateAscIdAsc(
                root.getId(), root.getCycle() + 1));
        var children = childRows.stream().map(this::bottle).toList();
        var selected = selectedSubculture.map(this::bottle).orElseGet(() -> bottle(root));
        String note = complete ? null : "Older bottles did not record every scanned parent, so intermediate steps may be missing.";
        if ("USED".equals(selected.status()) && children.isEmpty()) {
            note = (note == null ? "" : note + " ") + "This bottle was used for subculture, but its child barcodes were not recorded in the older workflow.";
        }
        return new Trace(plant.getCode(), plant.getName(), selected, lineage, events, children, note);
    }

    private Bottle bottle(MotherBottle item) {
        return new Bottle(item.getBarcode(), "Initiation", item.getCreatedDate().toString(),
            item.getTechnician(), item.getMedia().getCode(), item.getPlantCount(),
            item.getStatus().name(), item.getLaminaFlow(), null);
    }

    private Bottle bottle(Subculture item) {
        return new Bottle(item.getBarcode(), item.isRooting() ? "Rooting" : "Multiply",
            item.getCreatedDate().toString(), item.getTechnician(), item.getMedia().getCode(),
            item.getPlantCount(), item.getStatus().name(), item.getLaminaFlow(), item.getSourceBarcode());
    }
}

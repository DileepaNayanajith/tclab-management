package com.naturalfoliage.lab;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.naturalfoliage.lab.model.MotherBottle;
import com.naturalfoliage.lab.model.Subculture;
import com.naturalfoliage.lab.repository.MediaCompositionRepository;
import com.naturalfoliage.lab.repository.MotherBottleRepository;
import com.naturalfoliage.lab.repository.PlantRepository;
import com.naturalfoliage.lab.repository.SubcultureRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:traceability;MODE=MySQL;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class TraceabilityTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired PlantRepository plants;
    @Autowired MediaCompositionRepository media;
    @Autowired MotherBottleRepository mothers;
    @Autowired SubcultureRepository subcultures;

    @Test void scannedBarcodeShowsExactChainMediaChildrenAndExit() throws Exception {
        var plant = plants.findAll().getFirst();
        var composition = media.findAll().getFirst();
        composition.setAvailableBottles(10);
        media.saveAndFlush(composition);
        var root = new MotherBottle();
        root.setBarcode("TRACE-INIT-001");
        root.setPlant(plant);
        root.setMedia(composition);
        root.setPlantCount(8);
        root.setTechnician("initiator");
        root = mothers.saveAndFlush(root);

        var worker = user("worker").authorities(new SimpleGrantedAuthority("ROLE_TECHNICIAN"),
            new SimpleGrantedAuthority("ACCESS_SUBCULTURES"), new SimpleGrantedAuthority("ACCESS_PLANT_EXIT"));
        var first = json.readTree(mvc.perform(post("/api/subcultures").with(worker)
                .contentType(MediaType.APPLICATION_JSON)
                .content(subcultureRequest("91%08d".formatted(root.getId()), composition.getId())))
            .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()).get(0);
        var second = json.readTree(mvc.perform(post("/api/subcultures").with(worker)
                .contentType(MediaType.APPLICATION_JSON)
                .content(subcultureRequest("92%08d".formatted(first.get("id").asLong()), composition.getId())))
            .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()).get(0);
        var selected = subcultures.findById(second.get("id").asLong()).orElseThrow();
        assertThat(selected.getSourceBarcode()).isEqualTo(first.get("barcode").asText());

        mvc.perform(post("/api/plant-exits").with(worker).contentType(MediaType.APPLICATION_JSON)
                .content("{\"barcode\":\"" + second.get("barcode").asText()
                    + "\",\"quantity\":2,\"destination\":\"HARDENING\",\"reference\":\"Batch 1\"}"))
            .andExpect(status().isCreated());

        var traceUser = user("auditor").authorities(new SimpleGrantedAuthority("ROLE_TECHNICIAN"),
            new SimpleGrantedAuthority("ACCESS_TRACEABILITY"));
        mvc.perform(get("/api/traceability").param("barcode", "92%08d".formatted(selected.getId())).with(traceUser))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.selected.barcode").value(selected.getBarcode()))
            .andExpect(jsonPath("$.selected.mediaCode").value(composition.getCode()))
            .andExpect(jsonPath("$.selected.plantsOnRecord").value(2))
            .andExpect(jsonPath("$.lineage.length()").value(3))
            .andExpect(jsonPath("$.lineage[0].barcode").value(root.getBarcode()))
            .andExpect(jsonPath("$.lineage[1].barcode").value(first.get("barcode").asText()))
            .andExpect(jsonPath("$.lineage[2].barcode").value(selected.getBarcode()))
            .andExpect(jsonPath("$.events[0].type").value("Plant exit"))
            .andExpect(jsonPath("$.events[0].plants").value(2))
            .andExpect(jsonPath("$.note").doesNotExist());
        mvc.perform(get("/api/traceability").param("barcode", first.get("barcode").asText()).with(traceUser))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.children[0].barcode").value(selected.getBarcode()));
        mvc.perform(get("/api/traceability").param("barcode", selected.getBarcode()).with(
                user("other").authorities(new SimpleGrantedAuthority("ROLE_TECHNICIAN"))))
            .andExpect(status().isForbidden());
    }

    @Test void olderRecordDoesNotInventMissingIntermediateBottles() throws Exception {
        var root = new MotherBottle();
        root.setBarcode("TRACE-OLD-INIT");
        root.setPlant(plants.findAll().getFirst());
        root.setMedia(media.findAll().getFirst());
        root.setPlantCount(5);
        root.setTechnician("initiator");
        root = mothers.saveAndFlush(root);
        var old = new Subculture();
        old.setBarcode("TRACE-OLD-C3");
        old.setParent(root);
        old.setMedia(root.getMedia());
        old.setPlantCount(5);
        old.setCycle(3);
        old.setTechnician("worker");
        subcultures.saveAndFlush(old);
        mvc.perform(get("/api/traceability").param("barcode", old.getBarcode()).with(
                user("admin").authorities(new SimpleGrantedAuthority("ROLE_ADMIN"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.lineage.length()").value(2))
            .andExpect(jsonPath("$.note").isNotEmpty());
    }

    private String subcultureRequest(String parentBarcode, long mediaId) {
        return "{\"parentBarcode\":\"" + parentBarcode + "\",\"mediaId\":" + mediaId
            + ",\"laminaFlow\":\"LF-1\",\"lines\":[{\"bottleCount\":1,\"plantsPerBottle\":4,\"cultureType\":\"MULTIPLY\"}]}";
    }
}

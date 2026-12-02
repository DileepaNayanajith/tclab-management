package com.naturalfoliage.lab;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.naturalfoliage.lab.model.*;
import com.naturalfoliage.lab.repository.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class SalesCheckoutTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired PlantRepository plants;
    @Autowired MediaCompositionRepository media;
    @Autowired MotherBottleRepository mothers;
    @Autowired SubcultureRepository subcultures;
    @Autowired PriceItemRepository prices;
    @Autowired SaleInvoiceRepository invoices;

    @Test
    void sellingAcrossRootingBottlesSavesInvoiceAndClosesEmptyBottle() throws Exception {
        var code = "POS-" + UUID.randomUUID().toString().substring(0, 8);
        var plant = new Plant();
        plant.setCode(code); plant.setName("POS test plant");
        plant = plants.save(plant);
        var composition = new MediaComposition();
        composition.setCode("POS-MEDIA-" + UUID.randomUUID().toString().substring(0, 8));
        composition.setBasalMedia("MS");
        composition = media.save(composition);
        var parent = new MotherBottle();
        parent.setBarcode("POS-PARENT-" + UUID.randomUUID());
        parent.setPlant(plant); parent.setMedia(composition);
        parent.setPlantCount(10); parent.setTechnician("admin");
        parent = mothers.save(parent);

        var first = rootedBottle(parent, composition, 5, LocalDate.now().minusDays(1));
        var second = rootedBottle(parent, composition, 5, LocalDate.now());
        var price = new PriceItem();
        price.setPlantCode(code); price.setVarietyName(plant.getName()); price.setPrice(80.0);
        prices.save(price);
        long before = invoices.count();

        var response = mvc.perform(post("/api/sales").with(httpBasic("admin", "ChangeMe123!"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"customerName":"POS customer","customerContact":"0722222222",
                     "items":[{"plantCode":"%s","quantity":8}]}
                    """.formatted(code)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.totalAmount").value(640.0))
            .andExpect(jsonPath("$.items[0].quantity").value(8))
            .andReturn().getResponse().getContentAsString();

        assertThat(json.readTree(response).get("invoiceNumber").asText()).startsWith("INV-");
        assertThat(invoices.count()).isEqualTo(before + 1);
        assertThat(subcultures.findById(first.getId()).orElseThrow().getPlantCount()).isZero();
        assertThat(subcultures.findById(first.getId()).orElseThrow().getStatus()).isEqualTo(BottleStatus.EXITED);
        assertThat(subcultures.findById(second.getId()).orElseThrow().getPlantCount()).isEqualTo(2);
    }

    private Subculture rootedBottle(MotherBottle parent, MediaComposition composition, int quantity, LocalDate date) {
        var bottle = new Subculture();
        bottle.setBarcode("POS-ROOT-" + UUID.randomUUID());
        bottle.setParent(parent); bottle.setMedia(composition);
        bottle.setPlantCount(quantity); bottle.setTechnician("admin");
        bottle.setRooting(true); bottle.setCreatedDate(date);
        return subcultures.save(bottle);
    }
}

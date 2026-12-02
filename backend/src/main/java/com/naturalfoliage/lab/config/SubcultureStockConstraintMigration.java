package com.naturalfoliage.lab.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.core.Ordered;
import org.springframework.jdbc.core.JdbcTemplate;

import javax.sql.DataSource;
import java.util.List;
import java.util.Locale;

@Configuration
public class SubcultureStockConstraintMigration {
    private static final Logger log = LoggerFactory.getLogger(SubcultureStockConstraintMigration.class);
    private record CheckConstraint(String name, String clause) {}

    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    ApplicationRunner allowEmptyExitedSubcultureBottles(DataSource dataSource, JdbcTemplate jdbc) {
        return args -> {
            try (var connection = dataSource.getConnection()) {
                if (!connection.getMetaData().getDatabaseProductName().equalsIgnoreCase("MySQL")) return;
            }

            List<CheckConstraint> checks = jdbc.query("""
                SELECT tc.CONSTRAINT_NAME, cc.CHECK_CLAUSE
                FROM information_schema.TABLE_CONSTRAINTS tc
                JOIN information_schema.CHECK_CONSTRAINTS cc
                  ON cc.CONSTRAINT_SCHEMA = tc.CONSTRAINT_SCHEMA
                 AND cc.CONSTRAINT_NAME = tc.CONSTRAINT_NAME
                WHERE tc.TABLE_SCHEMA = DATABASE()
                  AND tc.TABLE_NAME = 'subculture'
                  AND tc.CONSTRAINT_TYPE = 'CHECK'
                """, (rs, row) -> new CheckConstraint(rs.getString(1), rs.getString(2)));

            var legacy = checks.stream()
                .filter(check -> normalized(check.clause()).equals("plant_count>=1"))
                .toList();
            if (legacy.isEmpty()) return;
            if (legacy.size() != 1) throw new IllegalStateException("Unexpected duplicate subculture plant-count constraints");

            var drop = "ALTER TABLE `subculture` DROP CHECK `" + legacy.getFirst().name().replace("`", "``") + "`";
            boolean hasNonnegative = checks.stream()
                .anyMatch(check -> normalized(check.clause()).equals("plant_count>=0"));
            jdbc.execute(hasNonnegative ? drop : drop
                + ", ADD CONSTRAINT `chk_subculture_plant_count_nonnegative` CHECK (`plant_count` >= 0)");
            log.info("Updated subculture stock constraint to allow empty exited bottles");
        };
    }

    private static String normalized(String clause) {
        return clause.toLowerCase(Locale.ROOT).replaceAll("[`\\s()]", "");
    }
}

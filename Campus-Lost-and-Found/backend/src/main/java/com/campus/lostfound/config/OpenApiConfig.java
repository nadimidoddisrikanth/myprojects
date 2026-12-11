package com.campus.lostfound.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Value("${campus.name:Campus Lost and Found}")
    private String campusName;

    @Bean
    public OpenAPI campusLostFoundOpenAPI() {
        final String securitySchemeName = "bearerAuth";

        return new OpenAPI()
                .info(new Info()
                        .title(campusName + " - Lost & Found Portal API")
                        .description("Production-ready REST APIs for Campus Lost & Found Portal. " +
                                "Provides automated item matching, real-time STOMP notifications, claims workflow, " +
                                "and administrative moderation.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Campus Lost & Found Support")
                                .email("support@vnrvjiet.in"))
                        .license(new License().name("Apache 2.0").url("https://springdoc.org")))
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName,
                                new SecurityScheme()
                                        .name(securitySchemeName)
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("Enter your JWT Bearer token in the format: Bearer <token>")));
    }
}

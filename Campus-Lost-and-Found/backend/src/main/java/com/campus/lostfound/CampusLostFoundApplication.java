package com.campus.lostfound;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CampusLostFoundApplication {

    private static final Logger log = LoggerFactory.getLogger(CampusLostFoundApplication.class);

    public static void main(String[] args) {
        SpringApplication.run(CampusLostFoundApplication.class, args);
        log.info("=================================================================");
        log.info("  Campus Lost & Found Portal backend started successfully!       ");
        log.info("  API Documentation: http://localhost:8080/swagger-ui.html      ");
        log.info("  WebSocket STOMP:  http://localhost:8080/ws                    ");
        log.info("=================================================================");
    }
}

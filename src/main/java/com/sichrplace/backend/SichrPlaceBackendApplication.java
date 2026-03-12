package com.sichrplace.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SichrPlaceBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(SichrPlaceBackendApplication.class, args);
    }
}

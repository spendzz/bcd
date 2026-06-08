package com.spendzz.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@EnableCaching
@ComponentScan(basePackages = "com.spendzz.backend")
public class SpendzAppApplication {

    public static void main(String[] args) {
        SpringApplication.run(SpendzAppApplication.class, args);
    }
}

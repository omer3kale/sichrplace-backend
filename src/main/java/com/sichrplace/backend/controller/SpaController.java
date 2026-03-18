package com.sichrplace.backend.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Serves index.html for all React SPA routes.
 * This ensures that non-API routes (e.g., /apartments, /apartments/1) are served
 * by the React application, which then uses React Router for client-side routing.
 */
@Controller
public class SpaController {

    /**
     * Root path - forward to index.html for React
     */
    @GetMapping("/")
    public String root() {
        return "forward:/index.html";
    }

    /**
     * Forward all non-API, non-static routes to index.html for React Router.
     * This matches single and multi-level routes like:
     * - /apartments
     * - /apartments/1
     * - /login
     * - /profile/settings
     * etc.
     * 
     * The pattern specifically excludes:
     * - Routes starting with "api/" (handled by @RestController endpoints)
     * - Static files (handled by Spring's static resource handling)
     */
    @GetMapping(value = "/{path:^(?!api|static|swagger|v3|actuator|debug).*}")
    public String forwardToIndex() {
        return "forward:/index.html";
    }
}

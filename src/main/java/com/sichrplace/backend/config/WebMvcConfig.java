package com.sichrplace.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Configures Spring MVC for Single Page Application (SPA) routing.
 *
 * <p>For a React SPA, all non-API, non-static routes should resolve to index.html.
 * React Router then handles client-side routing.
 *
 * <p>This configuration:
 * 1. Serves static resources (JS, CSS, images, fonts) with caching
 * 2. Routes all remaining requests to index.html for SPA routing
 * 3. Excludes API endpoints from the fallback
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // ── Static Resources with Caching ──────────────────────────────
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .setCachePeriod(3600) // Cache for 1 hour in development
                .resourceChain(true)
                .addResolver(new org.springframework.web.servlet.resource.PathResourceResolver());
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // ── SPA Fallback Handled by SpaController ────────────────────────────────
        // SpaController handles forwarding non-API routes to index.html
        // No view controller mappings needed here to avoid pattern validation errors
    }
}

package com.sichrplace.backend.model;

/**
 * Whether the advertised availability window is strict or open to negotiation.
 *
 * FIXED    — the landlord expects the tenant to move in and out on exactly
 *            the stated dates.
 * FLEXIBLE — dates are indicative; the landlord is willing to discuss.
 *
 * Displayed on the listing card as a "Flexible dates" chip.
 */
public enum TimeslotType {
    FIXED,
    FLEXIBLE
}

package com.sichrplace.backend.model;

/**
 * Describes what kind of rental unit is being offered.
 *
 * Teaching note: enums stored as STRING (@Enumerated(EnumType.STRING)) are
 * human-readable in the database and survive column reordering.  Never use
 * ORDINAL — adding a new value in the middle of the list would silently
 * corrupt all existing rows.
 */
public enum PropertyType {
    SHARED_ROOM,
    PRIVATE_ROOM,
    STUDIO,
    APARTMENT
}

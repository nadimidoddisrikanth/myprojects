package com.campus.lostfound.dto;

import com.campus.lostfound.entity.Item;
import com.campus.lostfound.entity.ItemStatus;
import com.campus.lostfound.entity.ItemType;
import com.campus.lostfound.entity.ModerationStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ItemResponse {
    private Long id;
    private ItemType itemType;
    private String name;
    private CategoryResponse category;
    private LocationResponse location;
    private String locationDetails;
    private String description;
    private LocalDate eventDate;
    private String eventTime;
    private String color;
    private String brand;
    private String identifyingCharacteristics;
    private String contactPreference;
    private String imageUrl;
    private ItemStatus status;
    private UserResponse reporter;
    private ModerationStatus moderationStatus;
    private String moderationNotes;
    private LocalDateTime resolvedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Integer matchCount = 0;

    public ItemResponse() {
    }

    public static ItemResponse fromEntity(Item item) {
        if (item == null) return null;
        ItemResponse response = new ItemResponse();
        response.setId(item.getId());
        response.setItemType(item.getItemType());
        response.setName(item.getName());
        response.setCategory(CategoryResponse.fromEntity(item.getCategory()));
        response.setLocation(LocationResponse.fromEntity(item.getLocation()));
        response.setLocationDetails(item.getLocationDetails());
        response.setDescription(item.getDescription());
        response.setEventDate(item.getEventDate());
        response.setEventTime(item.getEventTime());
        response.setColor(item.getColor());
        response.setBrand(item.getBrand());
        response.setIdentifyingCharacteristics(item.getIdentifyingCharacteristics());
        response.setContactPreference(item.getContactPreference());
        response.setImageUrl(item.getImageUrl());
        response.setStatus(item.getStatus());
        response.setReporter(UserResponse.fromEntity(item.getReporter()));
        response.setModerationStatus(item.getModerationStatus());
        response.setModerationNotes(item.getModerationNotes());
        response.setResolvedAt(item.getResolvedAt());
        response.setCreatedAt(item.getCreatedAt());
        response.setUpdatedAt(item.getUpdatedAt());
        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public ItemType getItemType() {
        return itemType;
    }

    public void setItemType(ItemType itemType) {
        this.itemType = itemType;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public CategoryResponse getCategory() {
        return category;
    }

    public void setCategory(CategoryResponse category) {
        this.category = category;
    }

    public LocationResponse getLocation() {
        return location;
    }

    public void setLocation(LocationResponse location) {
        this.location = location;
    }

    public String getLocationDetails() {
        return locationDetails;
    }

    public void setLocationDetails(String locationDetails) {
        this.locationDetails = locationDetails;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDate getEventDate() {
        return eventDate;
    }

    public void setEventDate(LocalDate eventDate) {
        this.eventDate = eventDate;
    }

    public String getEventTime() {
        return eventTime;
    }

    public void setEventTime(String eventTime) {
        this.eventTime = eventTime;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getIdentifyingCharacteristics() {
        return identifyingCharacteristics;
    }

    public void setIdentifyingCharacteristics(String identifyingCharacteristics) {
        this.identifyingCharacteristics = identifyingCharacteristics;
    }

    public String getContactPreference() {
        return contactPreference;
    }

    public void setContactPreference(String contactPreference) {
        this.contactPreference = contactPreference;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public ItemStatus getStatus() {
        return status;
    }

    public void setStatus(ItemStatus status) {
        this.status = status;
    }

    public UserResponse getReporter() {
        return reporter;
    }

    public void setReporter(UserResponse reporter) {
        this.reporter = reporter;
    }

    public ModerationStatus getModerationStatus() {
        return moderationStatus;
    }

    public void setModerationStatus(ModerationStatus moderationStatus) {
        this.moderationStatus = moderationStatus;
    }

    public String getModerationNotes() {
        return moderationNotes;
    }

    public void setModerationNotes(String moderationNotes) {
        this.moderationNotes = moderationNotes;
    }

    public LocalDateTime getResolvedAt() {
        return resolvedAt;
    }

    public void setResolvedAt(LocalDateTime resolvedAt) {
        this.resolvedAt = resolvedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Integer getMatchCount() {
        return matchCount;
    }

    public void setMatchCount(Integer matchCount) {
        this.matchCount = matchCount;
    }
}

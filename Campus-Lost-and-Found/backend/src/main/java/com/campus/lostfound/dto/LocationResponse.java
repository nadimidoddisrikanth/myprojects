package com.campus.lostfound.dto;

import com.campus.lostfound.entity.Location;

public class LocationResponse {
    private Long id;
    private String name;
    private String description;
    private String building;
    private Boolean active;

    public LocationResponse() {
    }

    public static LocationResponse fromEntity(Location location) {
        if (location == null) return null;
        LocationResponse response = new LocationResponse();
        response.setId(location.getId());
        response.setName(location.getName());
        response.setDescription(location.getDescription());
        response.setBuilding(location.getBuilding());
        response.setActive(location.getActive());
        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getBuilding() {
        return building;
    }

    public void setBuilding(String building) {
        this.building = building;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}

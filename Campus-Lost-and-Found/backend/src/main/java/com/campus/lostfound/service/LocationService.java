package com.campus.lostfound.service;

import com.campus.lostfound.dto.LocationRequest;
import com.campus.lostfound.dto.LocationResponse;
import com.campus.lostfound.entity.Location;
import com.campus.lostfound.exception.BadRequestException;
import com.campus.lostfound.exception.ResourceNotFoundException;
import com.campus.lostfound.repository.LocationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LocationService {

    private final LocationRepository locationRepository;

    public LocationService(LocationRepository locationRepository) {
        this.locationRepository = locationRepository;
    }

    @Transactional(readOnly = true)
    public List<LocationResponse> getAllLocations() {
        return locationRepository.findAllByActiveTrueOrderByNameAsc()
                .stream()
                .map(LocationResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LocationResponse> getAllLocationsForAdmin() {
        return locationRepository.findAll()
                .stream()
                .map(LocationResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public Location getLocationEntity(Long id) {
        return locationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Location not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public LocationResponse getLocationById(Long id) {
        return LocationResponse.fromEntity(getLocationEntity(id));
    }

    @Transactional
    public LocationResponse createLocation(LocationRequest request) {
        if (locationRepository.existsByNameIgnoreCase(request.getName())) {
            throw new BadRequestException("Location with name '" + request.getName() + "' already exists");
        }
        Location location = new Location();
        location.setName(request.getName().trim());
        location.setDescription(request.getDescription());
        location.setBuilding(request.getBuilding());
        location.setActive(request.getActive() != null ? request.getActive() : true);
        return LocationResponse.fromEntity(locationRepository.save(location));
    }

    @Transactional
    public LocationResponse updateLocation(Long id, LocationRequest request) {
        Location location = getLocationEntity(id);
        if (!location.getName().equalsIgnoreCase(request.getName()) && locationRepository.existsByNameIgnoreCase(request.getName())) {
            throw new BadRequestException("Location with name '" + request.getName() + "' already exists");
        }
        location.setName(request.getName().trim());
        location.setDescription(request.getDescription());
        location.setBuilding(request.getBuilding());
        if (request.getActive() != null) {
            location.setActive(request.getActive());
        }
        return LocationResponse.fromEntity(locationRepository.save(location));
    }

    @Transactional
    public void deleteLocation(Long id) {
        Location location = getLocationEntity(id);
        location.setActive(false); // Soft delete
        locationRepository.save(location);
    }
}

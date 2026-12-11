package com.campus.lostfound.dto;

import com.campus.lostfound.entity.Match;
import com.campus.lostfound.entity.MatchLevel;
import com.campus.lostfound.entity.MatchStatus;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class MatchResponse {
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private Long id;
    private ItemResponse lostItem;
    private ItemResponse foundItem;
    private Integer matchScore;
    private MatchLevel matchLevel;
    private List<String> matchingFactors = new ArrayList<>();
    private List<String> differentFactors = new ArrayList<>();
    private MatchStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public MatchResponse() {
    }

    public static MatchResponse fromEntity(Match match) {
        if (match == null) return null;
        MatchResponse response = new MatchResponse();
        response.setId(match.getId());
        response.setLostItem(ItemResponse.fromEntity(match.getLostItem()));
        response.setFoundItem(ItemResponse.fromEntity(match.getFoundItem()));
        response.setMatchScore(match.getMatchScore());
        response.setMatchLevel(match.getMatchLevel());
        response.setStatus(match.getStatus());
        response.setCreatedAt(match.getCreatedAt());
        response.setUpdatedAt(match.getUpdatedAt());

        try {
            if (match.getMatchingFactors() != null && !match.getMatchingFactors().isBlank()) {
                response.setMatchingFactors(MAPPER.readValue(match.getMatchingFactors(), new TypeReference<List<String>>() {}));
            }
        } catch (Exception e) {
            response.getMatchingFactors().add(match.getMatchingFactors());
        }

        try {
            if (match.getDifferentFactors() != null && !match.getDifferentFactors().isBlank()) {
                response.setDifferentFactors(MAPPER.readValue(match.getDifferentFactors(), new TypeReference<List<String>>() {}));
            }
        } catch (Exception e) {
            response.getDifferentFactors().add(match.getDifferentFactors());
        }

        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public ItemResponse getLostItem() {
        return lostItem;
    }

    public void setLostItem(ItemResponse lostItem) {
        this.lostItem = lostItem;
    }

    public ItemResponse getFoundItem() {
        return foundItem;
    }

    public void setFoundItem(ItemResponse foundItem) {
        this.foundItem = foundItem;
    }

    public Integer getMatchScore() {
        return matchScore;
    }

    public void setMatchScore(Integer matchScore) {
        this.matchScore = matchScore;
    }

    public MatchLevel getMatchLevel() {
        return matchLevel;
    }

    public void setMatchLevel(MatchLevel matchLevel) {
        this.matchLevel = matchLevel;
    }

    public List<String> getMatchingFactors() {
        return matchingFactors;
    }

    public void setMatchingFactors(List<String> matchingFactors) {
        this.matchingFactors = matchingFactors;
    }

    public List<String> getDifferentFactors() {
        return differentFactors;
    }

    public void setDifferentFactors(List<String> differentFactors) {
        this.differentFactors = differentFactors;
    }

    public MatchStatus getStatus() {
        return status;
    }

    public void setStatus(MatchStatus status) {
        this.status = status;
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
}

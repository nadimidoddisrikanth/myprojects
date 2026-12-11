package com.campus.lostfound.dto;

import com.campus.lostfound.entity.ModerationStatus;
import jakarta.validation.constraints.NotNull;

public class ModerationActionRequest {

    @NotNull(message = "Moderation status is required (APPROVED or REJECTED)")
    private ModerationStatus status;

    private String notes;

    public ModerationActionRequest() {
    }

    public ModerationActionRequest(ModerationStatus status, String notes) {
        this.status = status;
        this.notes = notes;
    }

    public ModerationStatus getStatus() {
        return status;
    }

    public void setStatus(ModerationStatus status) {
        this.status = status;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}

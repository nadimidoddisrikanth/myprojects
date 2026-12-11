package com.campus.lostfound.dto;

import com.campus.lostfound.entity.ClaimStatus;
import jakarta.validation.constraints.NotNull;

public class ClaimReviewRequest {

    @NotNull(message = "Review status is required (APPROVED or REJECTED)")
    private ClaimStatus status;

    private String reviewNotes;

    public ClaimReviewRequest() {
    }

    public ClaimReviewRequest(ClaimStatus status, String reviewNotes) {
        this.status = status;
        this.reviewNotes = reviewNotes;
    }

    public ClaimStatus getStatus() {
        return status;
    }

    public void setStatus(ClaimStatus status) {
        this.status = status;
    }

    public String getReviewNotes() {
        return reviewNotes;
    }

    public void setReviewNotes(String reviewNotes) {
        this.reviewNotes = reviewNotes;
    }
}

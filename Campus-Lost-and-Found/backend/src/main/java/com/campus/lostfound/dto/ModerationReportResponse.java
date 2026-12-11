package com.campus.lostfound.dto;

import com.campus.lostfound.entity.ModerationReport;
import com.campus.lostfound.entity.ModerationReportStatus;

import java.time.LocalDateTime;

public class ModerationReportResponse {
    private Long id;
    private UserResponse reporter;
    private ItemResponse reportedItem;
    private String reason;
    private String details;
    private ModerationReportStatus status;
    private String reviewedByName;
    private String moderationNotes;
    private LocalDateTime createdAt;

    public ModerationReportResponse() {
    }

    public static ModerationReportResponse fromEntity(ModerationReport report) {
        if (report == null) return null;
        ModerationReportResponse response = new ModerationReportResponse();
        response.setId(report.getId());
        response.setReporter(UserResponse.fromEntity(report.getReporter()));
        response.setReportedItem(ItemResponse.fromEntity(report.getReportedItem()));
        response.setReason(report.getReason());
        response.setDetails(report.getDetails());
        response.setStatus(report.getStatus());
        if (report.getReviewedBy() != null) {
            response.setReviewedByName(report.getReviewedBy().getFullName());
        }
        response.setModerationNotes(report.getModerationNotes());
        response.setCreatedAt(report.getCreatedAt());
        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public UserResponse getReporter() {
        return reporter;
    }

    public void setReporter(UserResponse reporter) {
        this.reporter = reporter;
    }

    public ItemResponse getReportedItem() {
        return reportedItem;
    }

    public void setReportedItem(ItemResponse reportedItem) {
        this.reportedItem = reportedItem;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }

    public ModerationReportStatus getStatus() {
        return status;
    }

    public void setStatus(ModerationReportStatus status) {
        this.status = status;
    }

    public String getReviewedByName() {
        return reviewedByName;
    }

    public void setReviewedByName(String reviewedByName) {
        this.reviewedByName = reviewedByName;
    }

    public String getModerationNotes() {
        return moderationNotes;
    }

    public void setModerationNotes(String moderationNotes) {
        this.moderationNotes = moderationNotes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}

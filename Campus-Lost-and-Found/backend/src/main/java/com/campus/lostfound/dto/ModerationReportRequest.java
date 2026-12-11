package com.campus.lostfound.dto;

import com.campus.lostfound.entity.ModerationReport;
import com.campus.lostfound.entity.ModerationReportStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public class ModerationReportRequest {

    @NotNull(message = "Reported item ID is required")
    private Long reportedItemId;

    @NotBlank(message = "Reason is required")
    private String reason;

    private String details;

    public ModerationReportRequest() {
    }

    public Long getReportedItemId() {
        return reportedItemId;
    }

    public void setReportedItemId(Long reportedItemId) {
        this.reportedItemId = reportedItemId;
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
}

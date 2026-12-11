package com.campus.lostfound.dto;

import com.campus.lostfound.entity.NotificationPreference;

public class NotificationPreferenceDto {
    private Boolean emailNotifications = true;
    private Boolean websocketNotifications = true;
    private Boolean matchAlerts = true;
    private Boolean claimUpdates = true;

    public NotificationPreferenceDto() {
    }

    public static NotificationPreferenceDto fromEntity(NotificationPreference entity) {
        if (entity == null) return new NotificationPreferenceDto();
        NotificationPreferenceDto dto = new NotificationPreferenceDto();
        dto.setEmailNotifications(entity.getEmailNotifications());
        dto.setWebsocketNotifications(entity.getWebsocketNotifications());
        dto.setMatchAlerts(entity.getMatchAlerts());
        dto.setClaimUpdates(entity.getClaimUpdates());
        return dto;
    }

    public Boolean getEmailNotifications() {
        return emailNotifications;
    }

    public void setEmailNotifications(Boolean emailNotifications) {
        this.emailNotifications = emailNotifications;
    }

    public Boolean getWebsocketNotifications() {
        return websocketNotifications;
    }

    public void setWebsocketNotifications(Boolean websocketNotifications) {
        this.websocketNotifications = websocketNotifications;
    }

    public Boolean getMatchAlerts() {
        return matchAlerts;
    }

    public void setMatchAlerts(Boolean matchAlerts) {
        this.matchAlerts = matchAlerts;
    }

    public Boolean getClaimUpdates() {
        return claimUpdates;
    }

    public void setClaimUpdates(Boolean claimUpdates) {
        this.claimUpdates = claimUpdates;
    }
}

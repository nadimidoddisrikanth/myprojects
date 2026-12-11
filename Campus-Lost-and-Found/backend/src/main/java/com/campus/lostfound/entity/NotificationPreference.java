package com.campus.lostfound.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notification_preferences")
public class NotificationPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "email_notifications")
    private Boolean emailNotifications = true;

    @Column(name = "websocket_notifications")
    private Boolean websocketNotifications = true;

    @Column(name = "match_alerts")
    private Boolean matchAlerts = true;

    @Column(name = "claim_updates")
    private Boolean claimUpdates = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public NotificationPreference() {
    }

    public NotificationPreference(User user) {
        this.user = user;
        this.emailNotifications = true;
        this.websocketNotifications = true;
        this.matchAlerts = true;
        this.claimUpdates = true;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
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

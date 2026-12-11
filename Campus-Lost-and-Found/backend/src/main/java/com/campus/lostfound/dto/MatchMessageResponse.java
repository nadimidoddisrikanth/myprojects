package com.campus.lostfound.dto;

import com.campus.lostfound.entity.MatchMessage;
import java.time.LocalDateTime;

public class MatchMessageResponse {
    private Long id;
    private Long matchId;
    private Long senderId;
    private String senderName;
    private Long recipientId;
    private String recipientName;
    private String content;
    private LocalDateTime sentAt;
    private Boolean isRead;

    public MatchMessageResponse() {
    }

    public static MatchMessageResponse fromEntity(MatchMessage msg) {
        if (msg == null) return null;
        MatchMessageResponse response = new MatchMessageResponse();
        response.setId(msg.getId());
        response.setMatchId(msg.getMatch() != null ? msg.getMatch().getId() : null);
        response.setSenderId(msg.getSender().getId());
        response.setSenderName(msg.getSender().getFullName());
        response.setRecipientId(msg.getRecipient().getId());
        response.setRecipientName(msg.getRecipient().getFullName());
        response.setContent(msg.getContent());
        response.setSentAt(msg.getSentAt());
        response.setIsRead(msg.getIsRead());
        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getMatchId() {
        return matchId;
    }

    public void setMatchId(Long matchId) {
        this.matchId = matchId;
    }

    public Long getSenderId() {
        return senderId;
    }

    public void setSenderId(Long senderId) {
        this.senderId = senderId;
    }

    public String getSenderName() {
        return senderName;
    }

    public void setSenderName(String senderName) {
        this.senderName = senderName;
    }

    public Long getRecipientId() {
        return recipientId;
    }

    public void setRecipientId(Long recipientId) {
        this.recipientId = recipientId;
    }

    public String getRecipientName() {
        return recipientName;
    }

    public void setRecipientName(String recipientName) {
        this.recipientName = recipientName;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public LocalDateTime getSentAt() {
        return sentAt;
    }

    public void setSentAt(LocalDateTime sentAt) {
        this.sentAt = sentAt;
    }

    public Boolean getIsRead() {
        return isRead;
    }

    public void setIsRead(Boolean isRead) {
        this.isRead = isRead;
    }
}

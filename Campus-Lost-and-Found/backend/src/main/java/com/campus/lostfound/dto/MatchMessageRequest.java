package com.campus.lostfound.dto;

import com.campus.lostfound.entity.MatchMessage;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

public class MatchMessageRequest {

    @NotBlank(message = "Message content cannot be empty")
    private String content;

    public MatchMessageRequest() {
    }

    public MatchMessageRequest(String content) {
        this.content = content;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }
}

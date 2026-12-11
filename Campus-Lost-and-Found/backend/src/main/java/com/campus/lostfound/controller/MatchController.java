package com.campus.lostfound.controller;

import com.campus.lostfound.dto.*;
import com.campus.lostfound.security.UserPrincipal;
import com.campus.lostfound.service.MatchMessageService;
import com.campus.lostfound.service.MatchingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
@Tag(name = "Matches", description = "Potential match management and Safe Contact messaging")
public class MatchController {

    private final MatchingService matchingService;
    private final MatchMessageService matchMessageService;

    public MatchController(MatchingService matchingService, MatchMessageService matchMessageService) {
        this.matchingService = matchingService;
        this.matchMessageService = matchMessageService;
    }

    @GetMapping
    @Operation(summary = "Get potential matches for the current user's items")
    public ResponseEntity<ApiResponse<PagedResponse<MatchResponse>>> getMyMatches(
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        Pageable pageable = PageRequest.of(page, size);
        PagedResponse<MatchResponse> response = matchingService.getMatchesForUser(currentUser.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get match details by ID")
    public ResponseEntity<ApiResponse<MatchResponse>> getMatchById(@PathVariable Long id) {
        MatchResponse response = matchingService.getMatchById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/{id}/reject")
    @Operation(summary = "Mark a potential match as 'Not a Match'")
    public ResponseEntity<ApiResponse<MatchResponse>> rejectMatch(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        MatchResponse response = matchingService.rejectMatch(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Match marked as rejected", response));
    }

    @PostMapping("/{id}/accept")
    @Operation(summary = "Confirm that a match is valid")
    public ResponseEntity<ApiResponse<MatchResponse>> acceptMatch(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        MatchResponse response = matchingService.acceptMatch(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Match confirmed", response));
    }

    @PostMapping("/{id}/messages")
    @Operation(summary = "Send safe internal message to the other reporter")
    public ResponseEntity<ApiResponse<MatchMessageResponse>> sendMessage(
            @PathVariable Long id,
            @Valid @RequestBody MatchMessageRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        MatchMessageResponse response = matchMessageService.sendMessage(id, currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Message sent securely", response));
    }

    @GetMapping("/{id}/messages")
    @Operation(summary = "Get conversation history for this match")
    public ResponseEntity<ApiResponse<List<MatchMessageResponse>>> getMessages(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        List<MatchMessageResponse> messages = matchMessageService.getMessages(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(messages));
    }
}

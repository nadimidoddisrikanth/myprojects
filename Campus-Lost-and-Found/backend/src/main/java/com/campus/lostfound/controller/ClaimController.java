package com.campus.lostfound.controller;

import com.campus.lostfound.dto.*;
import com.campus.lostfound.security.UserPrincipal;
import com.campus.lostfound.service.ClaimService;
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
@RequestMapping("/api/claims")
@Tag(name = "Claims", description = "Item ownership claim submission and review workflow")
public class ClaimController {

    private final ClaimService claimService;

    public ClaimController(ClaimService claimService) {
        this.claimService = claimService;
    }

    @PostMapping("/items/{itemId}")
    @Operation(summary = "Submit an ownership claim for an item")
    public ResponseEntity<ApiResponse<ClaimResponse>> submitClaim(
            @PathVariable Long itemId,
            @Valid @RequestBody ClaimRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        ClaimResponse response = claimService.createClaim(itemId, currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Ownership claim submitted successfully", response));
    }

    @PostMapping("/{claimId}/review")
    @Operation(summary = "Approve or reject an ownership claim")
    public ResponseEntity<ApiResponse<ClaimResponse>> reviewClaim(
            @PathVariable Long claimId,
            @Valid @RequestBody ClaimReviewRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        ClaimResponse response = claimService.reviewClaim(claimId, currentUser.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Claim review processed", response));
    }

    @GetMapping("/items/{itemId}")
    @Operation(summary = "Get all claims submitted for a specific item (reporter only)")
    public ResponseEntity<ApiResponse<List<ClaimResponse>>> getClaimsForItem(
            @PathVariable Long itemId,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        List<ClaimResponse> claims = claimService.getClaimsForItem(itemId, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(claims));
    }

    @GetMapping("/my-claims")
    @Operation(summary = "Get claims submitted by the current user")
    public ResponseEntity<ApiResponse<PagedResponse<ClaimResponse>>> getMyClaims(
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        Pageable pageable = PageRequest.of(page, size);
        PagedResponse<ClaimResponse> response = claimService.getMyClaims(currentUser.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/received")
    @Operation(summary = "Get claims received on items reported by current user")
    public ResponseEntity<ApiResponse<PagedResponse<ClaimResponse>>> getReceivedClaims(
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        Pageable pageable = PageRequest.of(page, size);
        PagedResponse<ClaimResponse> response = claimService.getClaimsReceived(currentUser.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}

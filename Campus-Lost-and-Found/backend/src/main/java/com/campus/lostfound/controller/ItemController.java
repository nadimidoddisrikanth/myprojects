package com.campus.lostfound.controller;

import com.campus.lostfound.dto.*;
import com.campus.lostfound.entity.ItemStatus;
import com.campus.lostfound.entity.ItemType;
import com.campus.lostfound.security.UserPrincipal;
import com.campus.lostfound.service.AdminService;
import com.campus.lostfound.service.ItemService;
import com.campus.lostfound.service.MatchingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/items")
@Tag(name = "Items", description = "Lost and Found item reporting, searching, filtering, and resolution")
public class ItemController {

    private final ItemService itemService;
    private final MatchingService matchingService;
    private final AdminService adminService;

    public ItemController(ItemService itemService, MatchingService matchingService, AdminService adminService) {
        this.itemService = itemService;
        this.matchingService = matchingService;
        this.adminService = adminService;
    }

    @PostMapping
    @Operation(summary = "Create a new Lost or Found item report")
    public ResponseEntity<ApiResponse<ItemResponse>> createItem(
            @Valid @RequestBody ItemRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        ItemResponse response = itemService.createItem(request, currentUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Item report created successfully", response));
    }

    @PostMapping("/lost-reports")
    @Operation(summary = "Report a lost item")
    public ResponseEntity<ApiResponse<ItemResponse>> createLostReport(
            @Valid @RequestBody ItemRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        request.setItemType(ItemType.LOST);
        ItemResponse response = itemService.createItem(request, currentUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Lost item report filed successfully", response));
    }

    @PostMapping("/found-reports")
    @Operation(summary = "Report a found item")
    public ResponseEntity<ApiResponse<ItemResponse>> createFoundReport(
            @Valid @RequestBody ItemRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        request.setItemType(ItemType.FOUND);
        ItemResponse response = itemService.createItem(request, currentUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Found item report filed successfully", response));
    }

    @GetMapping
    @Operation(summary = "Search and filter items with pagination and sorting")
    public ResponseEntity<ApiResponse<PagedResponse<ItemResponse>>> searchItems(
            @RequestParam(required = false) ItemType itemType,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long locationId,
            @RequestParam(required = false) ItemStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "newest") String sortBy,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "12") int size) {
        PagedResponse<ItemResponse> response = itemService.searchItems(
                itemType, categoryId, locationId, status, startDate, endDate, keyword, sortBy, page, size
        );
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get item report details by ID")
    public ResponseEntity<ApiResponse<ItemResponse>> getItemById(@PathVariable Long id) {
        ItemResponse response = itemService.getItemById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing item report")
    public ResponseEntity<ApiResponse<ItemResponse>> updateItem(
            @PathVariable Long id,
            @Valid @RequestBody ItemRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        ItemResponse response = itemService.updateItem(id, request, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Item report updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an item report")
    public ResponseEntity<ApiResponse<Void>> deleteItem(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        itemService.deleteItem(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Item report deleted successfully", null));
    }

    @PostMapping("/{id}/resolve")
    @Operation(summary = "Mark an item as resolved / recovered")
    public ResponseEntity<ApiResponse<ItemResponse>> resolveItem(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        ItemResponse response = itemService.resolveItem(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Item marked as resolved", response));
    }

    @GetMapping("/my-reports")
    @Operation(summary = "Get current user's submitted reports")
    public ResponseEntity<ApiResponse<PagedResponse<ItemResponse>>> getMyReports(
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        PagedResponse<ItemResponse> response = itemService.getUserReports(currentUser.getId(), page, size);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/dashboard-stats")
    @Operation(summary = "Get current user's personalized dashboard statistics")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboardStats(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        DashboardStatsResponse stats = itemService.getUserDashboardStats(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/{id}/matches")
    @Operation(summary = "Get potential matches for a specific item")
    public ResponseEntity<ApiResponse<List<MatchResponse>>> getItemMatches(@PathVariable Long id) {
        List<MatchResponse> matches = matchingService.getMatchesForItem(id);
        return ResponseEntity.ok(ApiResponse.success(matches));
    }

    @PostMapping("/{id}/flag")
    @Operation(summary = "Flag an item report as suspicious or inappropriate")
    public ResponseEntity<ApiResponse<ModerationReportResponse>> flagItem(
            @PathVariable Long id,
            @Valid @RequestBody ModerationReportRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        request.setReportedItemId(id);
        ModerationReportResponse response = adminService.flagItem(request, currentUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Item flagged for moderation review", response));
    }
}

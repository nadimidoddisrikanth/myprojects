package com.campus.lostfound.controller;

import com.campus.lostfound.dto.*;
import com.campus.lostfound.entity.ModerationReportStatus;
import com.campus.lostfound.entity.Role;
import com.campus.lostfound.security.UserPrincipal;
import com.campus.lostfound.service.AdminService;
import com.campus.lostfound.service.AuditLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN') or hasRole('STAFF')")
@Tag(name = "Admin & Moderation", description = "Administration, analytics, moderation, and audit logs")
public class AdminController {

    private final AdminService adminService;
    private final AuditLogService auditLogService;

    public AdminController(AdminService adminService, AuditLogService auditLogService) {
        this.adminService = adminService;
        this.auditLogService = auditLogService;
    }

    @GetMapping("/stats")
    @Operation(summary = "Get platform-wide analytics and statistics")
    public ResponseEntity<ApiResponse<AdminStatsResponse>> getStats() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAdminStats()));
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get registered users with pagination (Admin only)")
    public ResponseEntity<ApiResponse<PagedResponse<UserResponse>>> getUsers(
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "15") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllUsers(pageable)));
    }

    @PutMapping("/users/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update a user's role (Admin only)")
    public ResponseEntity<ApiResponse<UserResponse>> updateUserRole(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserPrincipal adminUser) {
        String roleStr = body.get("role");
        Role newRole = Role.valueOf(roleStr);
        UserResponse response = adminService.updateUserRole(id, newRole, adminUser.getId());
        return ResponseEntity.ok(ApiResponse.success("User role updated successfully", response));
    }

    @PutMapping("/items/{id}/moderate")
    @Operation(summary = "Approve or reject an item report")
    public ResponseEntity<ApiResponse<ItemResponse>> moderateItem(
            @PathVariable Long id,
            @Valid @RequestBody ModerationActionRequest request,
            @AuthenticationPrincipal UserPrincipal reviewer) {
        ItemResponse response = adminService.moderateItem(id, request, reviewer.getId());
        return ResponseEntity.ok(ApiResponse.success("Item moderation status updated", response));
    }

    @GetMapping("/reports")
    @Operation(summary = "Get flagged item reports for moderation")
    public ResponseEntity<ApiResponse<PagedResponse<ModerationReportResponse>>> getModerationReports(
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "15") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(adminService.getModerationReports(pageable)));
    }

    @PutMapping("/reports/{id}/approve")
    @Operation(summary = "Dismiss flag and keep item active")
    public ResponseEntity<ApiResponse<ModerationReportResponse>> approveReport(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body,
            @AuthenticationPrincipal UserPrincipal reviewer) {
        String notes = body != null ? body.get("notes") : "Item complies with campus guidelines";
        ModerationReportResponse response = adminService.reviewModerationReport(id, ModerationReportStatus.DISMISSED, notes, reviewer.getId());
        return ResponseEntity.ok(ApiResponse.success("Report dismissed", response));
    }

    @PutMapping("/reports/{id}/reject")
    @Operation(summary = "Confirm flag and deactivate reported item")
    public ResponseEntity<ApiResponse<ModerationReportResponse>> rejectReport(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body,
            @AuthenticationPrincipal UserPrincipal reviewer) {
        String notes = body != null ? body.get("notes") : "Inappropriate or fraudulent item content";
        ModerationReportResponse response = adminService.reviewModerationReport(id, ModerationReportStatus.REVIEWED, notes, reviewer.getId());
        return ResponseEntity.ok(ApiResponse.success("Report confirmed and item deactivated", response));
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get system audit logs (Admin only)")
    public ResponseEntity<ApiResponse<PagedResponse<AuditLogResponse>>> getAuditLogs(
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.success(auditLogService.getAuditLogs(pageable)));
    }
}

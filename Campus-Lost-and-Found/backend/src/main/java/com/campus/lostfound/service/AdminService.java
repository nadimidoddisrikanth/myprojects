package com.campus.lostfound.service;

import com.campus.lostfound.dto.*;
import com.campus.lostfound.entity.*;
import com.campus.lostfound.exception.BadRequestException;
import com.campus.lostfound.exception.ResourceNotFoundException;
import com.campus.lostfound.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final MatchRepository matchRepository;
    private final ClaimRepository claimRepository;
    private final ModerationReportRepository moderationReportRepository;
    private final AuditLogRepository auditLogRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public AdminService(UserRepository userRepository,
                        ItemRepository itemRepository,
                        MatchRepository matchRepository,
                        ClaimRepository claimRepository,
                        ModerationReportRepository moderationReportRepository,
                        AuditLogRepository auditLogRepository,
                        NotificationService notificationService,
                        AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.itemRepository = itemRepository;
        this.matchRepository = matchRepository;
        this.claimRepository = claimRepository;
        this.moderationReportRepository = moderationReportRepository;
        this.auditLogRepository = auditLogRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public AdminStatsResponse getAdminStats() {
        AdminStatsResponse stats = new AdminStatsResponse();
        stats.setTotalUsers(userRepository.count());
        stats.setStudentCount(userRepository.countByRole(Role.STUDENT));
        stats.setStaffCount(userRepository.countByRole(Role.STAFF));
        stats.setAdminCount(userRepository.countByRole(Role.ADMIN));

        stats.setTotalItems(itemRepository.count());
        stats.setLostItems(itemRepository.countByItemType(ItemType.LOST));
        stats.setFoundItems(itemRepository.countByItemType(ItemType.FOUND));
        stats.setActiveItems(itemRepository.countByStatus(ItemStatus.ACTIVE));
        stats.setResolvedItems(itemRepository.countByStatus(ItemStatus.RESOLVED));

        stats.setPendingModerationCount(itemRepository.countByModerationStatus(ModerationStatus.PENDING));
        stats.setTotalMatches(matchRepository.count());
        stats.setAcceptedMatches(matchRepository.countResolvedMatches());
        stats.setPendingClaims(claimRepository.countByStatus(ClaimStatus.PENDING));

        return stats;
    }

    @Transactional(readOnly = true)
    public PagedResponse<UserResponse> getAllUsers(Pageable pageable) {
        Page<User> page = userRepository.findAll(pageable);
        return PagedResponse.of(page, page.getContent().stream().map(UserResponse::fromEntity).toList());
    }

    @Transactional
    public UserResponse updateUserRole(Long targetUserId, Role newRole, Long adminId) {
        User targetUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + targetUserId));

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found with id: " + adminId));

        targetUser.setRole(newRole);
        User saved = userRepository.save(targetUser);

        auditLogService.log(admin.getId(), admin.getEmail(), "UPDATE_USER_ROLE",
                "USER", saved.getId().toString(), "Changed role of " + saved.getEmail() + " to " + newRole, null);

        return UserResponse.fromEntity(saved);
    }

    @Transactional
    public ItemResponse moderateItem(Long itemId, ModerationActionRequest request, Long reviewerId) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + itemId));

        User reviewer = userRepository.findById(reviewerId)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer not found with id: " + reviewerId));

        item.setModerationStatus(request.getStatus());
        item.setModerationNotes(request.getNotes());
        Item saved = itemRepository.save(item);

        auditLogService.log(reviewer.getId(), reviewer.getEmail(), "MODERATE_ITEM_" + request.getStatus(),
                "ITEM", saved.getId().toString(), "Moderation decision: " + request.getStatus() + ". Notes: " + request.getNotes(), null);

        // Notify reporter about moderation outcome
        NotificationType notifType = request.getStatus() == ModerationStatus.APPROVED
                ? NotificationType.REPORT_APPROVED
                : NotificationType.REPORT_REJECTED;

        notificationService.sendNotification(
                item.getReporter(),
                "Report Moderation Notice: " + request.getStatus(),
                "Your " + item.getItemType() + " report \"" + item.getName() + "\" was " + request.getStatus().name().toLowerCase() +
                        (request.getNotes() != null ? ". Reason: " + request.getNotes() : "."),
                notifType,
                saved,
                null
        );

        return ItemResponse.fromEntity(saved);
    }

    @Transactional
    public ModerationReportResponse flagItem(ModerationReportRequest request, Long reporterId) {
        User reporter = userRepository.findById(reporterId)
                .orElseThrow(() -> new ResourceNotFoundException("Reporter not found with id: " + reporterId));

        Item item = itemRepository.findById(request.getReportedItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + request.getReportedItemId()));

        ModerationReport report = new ModerationReport(reporter, item, request.getReason(), request.getDetails());
        ModerationReport saved = moderationReportRepository.save(report);

        auditLogService.log(reporter.getId(), reporter.getEmail(), "FLAG_INAPPROPRIATE_ITEM",
                "ITEM", item.getId().toString(), "Flagged item for: " + request.getReason(), null);

        return ModerationReportResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ModerationReportResponse> getModerationReports(Pageable pageable) {
        Page<ModerationReport> page = moderationReportRepository.findAll(pageable);
        return PagedResponse.of(page, page.getContent().stream().map(ModerationReportResponse::fromEntity).toList());
    }

    @Transactional
    public ModerationReportResponse reviewModerationReport(Long reportId, ModerationReportStatus status, String notes, Long reviewerId) {
        ModerationReport report = moderationReportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Moderation report not found with id: " + reportId));

        User reviewer = userRepository.findById(reviewerId)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer not found with id: " + reviewerId));

        report.setStatus(status);
        report.setReviewedBy(reviewer);
        report.setModerationNotes(notes);

        if (status == ModerationReportStatus.REVIEWED) {
            // Disable or reject reported item
            Item item = report.getReportedItem();
            item.setModerationStatus(ModerationStatus.REJECTED);
            itemRepository.save(item);
        }

        ModerationReport saved = moderationReportRepository.save(report);

        auditLogService.log(reviewer.getId(), reviewer.getEmail(), "RESOLVE_MODERATION_REPORT",
                "MODERATION_REPORT", saved.getId().toString(), "Action: " + status, null);

        return ModerationReportResponse.fromEntity(saved);
    }
}

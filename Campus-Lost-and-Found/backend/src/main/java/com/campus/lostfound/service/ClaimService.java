package com.campus.lostfound.service;

import com.campus.lostfound.dto.ClaimRequest;
import com.campus.lostfound.dto.ClaimResponse;
import com.campus.lostfound.dto.ClaimReviewRequest;
import com.campus.lostfound.dto.PagedResponse;
import com.campus.lostfound.entity.*;
import com.campus.lostfound.exception.BadRequestException;
import com.campus.lostfound.exception.ForbiddenException;
import com.campus.lostfound.exception.ResourceNotFoundException;
import com.campus.lostfound.repository.ClaimRepository;
import com.campus.lostfound.repository.ItemRepository;
import com.campus.lostfound.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ClaimService {

    private final ClaimRepository claimRepository;
    private final ItemRepository itemRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public ClaimService(ClaimRepository claimRepository,
                        ItemRepository itemRepository,
                        UserRepository userRepository,
                        NotificationService notificationService,
                        AuditLogService auditLogService) {
        this.claimRepository = claimRepository;
        this.itemRepository = itemRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public ClaimResponse createClaim(Long itemId, Long claimantId, ClaimRequest request) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + itemId));

        User claimant = userRepository.findById(claimantId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + claimantId));

        if (item.getReporter().getId().equals(claimantId)) {
            throw new BadRequestException("You cannot submit a claim on an item that you reported yourself");
        }

        if (item.getStatus() == ItemStatus.RESOLVED) {
            throw new BadRequestException("This item has already been marked as resolved");
        }

        Claim claim = new Claim(item, claimant, request.getProofDescription().trim(), request.getVerificationDetails());
        Claim saved = claimRepository.save(claim);

        auditLogService.log(claimant.getId(), claimant.getEmail(), "SUBMIT_CLAIM",
                "CLAIM", saved.getId().toString(), "Submitted claim for item: " + item.getName(), null);

        // Notify item reporter
        notificationService.sendNotification(
                item.getReporter(),
                "New Claim Submitted",
                claimant.getFullName() + " submitted an ownership claim for your reported item \"" + item.getName() + "\".",
                NotificationType.ITEM_CLAIMED,
                item,
                null
        );

        return ClaimResponse.fromEntity(saved);
    }

    @Transactional
    public ClaimResponse reviewClaim(Long claimId, Long reviewerId, ClaimReviewRequest request) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with id: " + claimId));

        User reviewer = userRepository.findById(reviewerId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + reviewerId));

        Item item = claim.getItem();

        boolean isReporter = item.getReporter().getId().equals(reviewerId);
        boolean isStaffOrAdmin = reviewer.getRole() == Role.ADMIN || reviewer.getRole() == Role.STAFF;

        if (!isReporter && !isStaffOrAdmin) {
            throw new ForbiddenException("You are not authorized to review this claim");
        }

        claim.setStatus(request.getStatus());
        claim.setReviewedBy(reviewer);
        claim.setReviewNotes(request.getReviewNotes());

        if (request.getStatus() == ClaimStatus.APPROVED) {
            item.setStatus(ItemStatus.CLAIMED);
            itemRepository.save(item);
        }

        Claim saved = claimRepository.save(claim);

        auditLogService.log(reviewer.getId(), reviewer.getEmail(), "REVIEW_CLAIM_" + request.getStatus().name(),
                "CLAIM", saved.getId().toString(), "Review result: " + request.getStatus() + " for item: " + item.getName(), null);

        // Notify claimant
        notificationService.sendNotification(
                claim.getClaimant(),
                "Claim " + (request.getStatus() == ClaimStatus.APPROVED ? "Approved!" : "Rejected"),
                "Your ownership claim for \"" + item.getName() + "\" was " + request.getStatus().name().toLowerCase() +
                        (request.getReviewNotes() != null ? ". Note: " + request.getReviewNotes() : "."),
                NotificationType.ITEM_CLAIMED,
                item,
                null
        );

        return ClaimResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getClaimsForItem(Long itemId, Long userId) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + itemId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (!item.getReporter().getId().equals(userId) && user.getRole() != Role.ADMIN && user.getRole() != Role.STAFF) {
            throw new ForbiddenException("You are not authorized to view claims for this item");
        }

        return claimRepository.findByItemId(itemId).stream().map(ClaimResponse::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public PagedResponse<ClaimResponse> getMyClaims(Long claimantId, Pageable pageable) {
        Page<Claim> page = claimRepository.findByClaimantIdOrderByCreatedAtDesc(claimantId, pageable);
        return PagedResponse.of(page, page.getContent().stream().map(ClaimResponse::fromEntity).toList());
    }

    @Transactional(readOnly = true)
    public PagedResponse<ClaimResponse> getClaimsReceived(Long reporterId, Pageable pageable) {
        Page<Claim> page = claimRepository.findByItemReporterId(reporterId, pageable);
        return PagedResponse.of(page, page.getContent().stream().map(ClaimResponse::fromEntity).toList());
    }
}

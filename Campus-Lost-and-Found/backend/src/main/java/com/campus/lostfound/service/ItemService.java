package com.campus.lostfound.service;

import com.campus.lostfound.dto.DashboardStatsResponse;
import com.campus.lostfound.dto.ItemRequest;
import com.campus.lostfound.dto.ItemResponse;
import com.campus.lostfound.dto.PagedResponse;
import com.campus.lostfound.entity.*;
import com.campus.lostfound.exception.ForbiddenException;
import com.campus.lostfound.exception.ResourceNotFoundException;
import com.campus.lostfound.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class ItemService {

    private static final Logger log = LoggerFactory.getLogger(ItemService.class);

    private final ItemRepository itemRepository;
    private final CategoryRepository categoryRepository;
    private final LocationRepository locationRepository;
    private final UserRepository userRepository;
    private final MatchRepository matchRepository;
    private final ClaimRepository claimRepository;
    private final NotificationRepository notificationRepository;
    private final MatchingService matchingService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public ItemService(ItemRepository itemRepository,
                       CategoryRepository categoryRepository,
                       LocationRepository locationRepository,
                       UserRepository userRepository,
                       MatchRepository matchRepository,
                       ClaimRepository claimRepository,
                       NotificationRepository notificationRepository,
                       MatchingService matchingService,
                       NotificationService notificationService,
                       AuditLogService auditLogService) {
        this.itemRepository = itemRepository;
        this.categoryRepository = categoryRepository;
        this.locationRepository = locationRepository;
        this.userRepository = userRepository;
        this.matchRepository = matchRepository;
        this.claimRepository = claimRepository;
        this.notificationRepository = notificationRepository;
        this.matchingService = matchingService;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public ItemResponse createItem(ItemRequest request, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        Location location = locationRepository.findById(request.getLocationId())
                .orElseThrow(() -> new ResourceNotFoundException("Location not found with id: " + request.getLocationId()));

        Item item = new Item();
        item.setItemType(request.getItemType());
        item.setName(request.getName().trim());
        item.setCategory(category);
        item.setLocation(location);
        item.setLocationDetails(request.getLocationDetails());
        item.setDescription(request.getDescription().trim());
        item.setEventDate(request.getEventDate());
        item.setEventTime(request.getEventTime());
        item.setColor(request.getColor());
        item.setBrand(request.getBrand());
        item.setIdentifyingCharacteristics(request.getIdentifyingCharacteristics());
        item.setContactPreference(request.getContactPreference() != null ? request.getContactPreference() : "PORTAL_MESSAGE");
        item.setImageUrl(request.getImageUrl());
        item.setStatus(ItemStatus.ACTIVE);
        item.setReporter(user);
        item.setModerationStatus(ModerationStatus.APPROVED); // Default approved for responsive experience

        Item savedItem = itemRepository.save(item);
        log.info("Created new {} item report id: {} by user: {}", savedItem.getItemType(), savedItem.getId(), user.getEmail());

        // Audit log
        auditLogService.log(user.getId(), user.getEmail(), "CREATE_" + savedItem.getItemType() + "_REPORT",
                "ITEM", savedItem.getId().toString(), "Reported item: " + savedItem.getName(), null);

        // Run automated matching algorithm
        try {
            matchingService.executeMatchingForItem(savedItem);
        } catch (Exception e) {
            log.error("Failed to run matching engine for item {}: {}", savedItem.getId(), e.getMessage());
        }

        ItemResponse response = ItemResponse.fromEntity(savedItem);
        response.setMatchCount((int) matchRepository.findByLostItemIdOrFoundItemId(savedItem.getId(), savedItem.getId()).size());
        return response;
    }

    @Transactional
    public ItemResponse updateItem(Long itemId, ItemRequest request, Long userId) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + itemId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (!item.getReporter().getId().equals(userId) && user.getRole() != Role.ADMIN && user.getRole() != Role.STAFF) {
            throw new ForbiddenException("You are not authorized to update this item report");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        Location location = locationRepository.findById(request.getLocationId())
                .orElseThrow(() -> new ResourceNotFoundException("Location not found with id: " + request.getLocationId()));

        item.setName(request.getName().trim());
        item.setCategory(category);
        item.setLocation(location);
        item.setLocationDetails(request.getLocationDetails());
        item.setDescription(request.getDescription().trim());
        item.setEventDate(request.getEventDate());
        item.setEventTime(request.getEventTime());
        item.setColor(request.getColor());
        item.setBrand(request.getBrand());
        item.setIdentifyingCharacteristics(request.getIdentifyingCharacteristics());
        if (request.getContactPreference() != null) {
            item.setContactPreference(request.getContactPreference());
        }
        if (request.getImageUrl() != null) {
            item.setImageUrl(request.getImageUrl());
        }

        Item savedItem = itemRepository.save(item);
        auditLogService.log(user.getId(), user.getEmail(), "UPDATE_ITEM_REPORT",
                "ITEM", savedItem.getId().toString(), "Updated item: " + savedItem.getName(), null);

        // Re-execute matching if active
        if (savedItem.getStatus() == ItemStatus.ACTIVE) {
            matchingService.executeMatchingForItem(savedItem);
        }

        ItemResponse response = ItemResponse.fromEntity(savedItem);
        response.setMatchCount((int) matchRepository.findByLostItemIdOrFoundItemId(savedItem.getId(), savedItem.getId()).size());
        return response;
    }

    @Transactional
    public void deleteItem(Long itemId, Long userId) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + itemId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (!item.getReporter().getId().equals(userId) && user.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You are not authorized to delete this item");
        }

        auditLogService.log(user.getId(), user.getEmail(), "DELETE_ITEM_REPORT",
                "ITEM", item.getId().toString(), "Deleted item: " + item.getName(), null);

        itemRepository.delete(item);
    }

    @Transactional
    public ItemResponse resolveItem(Long itemId, Long userId) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + itemId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (!item.getReporter().getId().equals(userId) && user.getRole() != Role.ADMIN && user.getRole() != Role.STAFF) {
            throw new ForbiddenException("You are not authorized to mark this item as resolved");
        }

        item.setStatus(ItemStatus.RESOLVED);
        item.setResolvedAt(LocalDateTime.now());
        item.setResolvedBy(user);

        Item savedItem = itemRepository.save(item);

        auditLogService.log(user.getId(), user.getEmail(), "RESOLVE_ITEM",
                "ITEM", savedItem.getId().toString(), "Resolved item: " + savedItem.getName(), null);

        // Send confirmation notification
        notificationService.sendNotification(
                item.getReporter(),
                "Item Successfully Resolved",
                "Your " + item.getItemType() + " item \"" + item.getName() + "\" has been marked as resolved.",
                NotificationType.ITEM_RESOLVED,
                savedItem,
                null
        );

        ItemResponse response = ItemResponse.fromEntity(savedItem);
        response.setMatchCount((int) matchRepository.findByLostItemIdOrFoundItemId(savedItem.getId(), savedItem.getId()).size());
        return response;
    }

    @Transactional(readOnly = true)
    public ItemResponse getItemById(Long itemId) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + itemId));
        ItemResponse response = ItemResponse.fromEntity(item);
        response.setMatchCount((int) matchRepository.findByLostItemIdOrFoundItemId(item.getId(), item.getId()).size());
        return response;
    }

    @Transactional(readOnly = true)
    public PagedResponse<ItemResponse> searchItems(ItemType itemType, Long categoryId, Long locationId,
                                                  ItemStatus status, LocalDate startDate, LocalDate endDate,
                                                  String keyword, String sortBy, int page, int size) {
        Sort sort;
        if ("oldest".equalsIgnoreCase(sortBy)) {
            sort = Sort.by(Sort.Direction.ASC, "createdAt");
        } else if ("updated".equalsIgnoreCase(sortBy)) {
            sort = Sort.by(Sort.Direction.DESC, "updatedAt");
        } else if ("date".equalsIgnoreCase(sortBy)) {
            sort = Sort.by(Sort.Direction.DESC, "eventDate");
        } else {
            sort = Sort.by(Sort.Direction.DESC, "createdAt"); // Default newest
        }

        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Item> itemPage = itemRepository.searchItems(
                itemType, categoryId, locationId, status, ModerationStatus.APPROVED,
                startDate, endDate, keyword, pageable
        );

        return PagedResponse.of(itemPage, itemPage.getContent().stream().map(item -> {
            ItemResponse resp = ItemResponse.fromEntity(item);
            resp.setMatchCount((int) matchRepository.findByLostItemIdOrFoundItemId(item.getId(), item.getId()).size());
            return resp;
        }).toList());
    }

    @Transactional(readOnly = true)
    public PagedResponse<ItemResponse> getUserReports(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Item> itemPage = itemRepository.findByReporterIdOrderByCreatedAtDesc(userId, pageable);
        return PagedResponse.of(itemPage, itemPage.getContent().stream().map(item -> {
            ItemResponse resp = ItemResponse.fromEntity(item);
            resp.setMatchCount((int) matchRepository.findByLostItemIdOrFoundItemId(item.getId(), item.getId()).size());
            return resp;
        }).toList());
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getUserDashboardStats(Long userId) {
        long lostCount = itemRepository.countByReporterIdAndItemType(userId, ItemType.LOST);
        long foundCount = itemRepository.countByReporterIdAndItemType(userId, ItemType.FOUND);
        long totalReports = lostCount + foundCount;
        long potentialMatches = matchRepository.countPendingMatchesForUser(userId);
        long resolvedCount = itemRepository.countResolvedByReporterId(userId);
        long unreadNotifications = notificationRepository.countByUserIdAndIsReadFalse(userId);
        long pendingClaims = claimRepository.countPendingClaimsForReporter(userId);

        return new DashboardStatsResponse(
                totalReports,
                lostCount,
                foundCount,
                potentialMatches,
                resolvedCount,
                unreadNotifications,
                pendingClaims
        );
    }
}

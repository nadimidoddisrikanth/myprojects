package com.campus.lostfound.service;

import com.campus.lostfound.dto.NotificationPreferenceDto;
import com.campus.lostfound.dto.NotificationResponse;
import com.campus.lostfound.dto.PagedResponse;
import com.campus.lostfound.entity.*;
import com.campus.lostfound.exception.ResourceNotFoundException;
import com.campus.lostfound.repository.NotificationPreferenceRepository;
import com.campus.lostfound.repository.NotificationRepository;
import com.campus.lostfound.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final NotificationPreferenceRepository preferenceRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public NotificationService(NotificationRepository notificationRepository,
                               NotificationPreferenceRepository preferenceRepository,
                               UserRepository userRepository,
                               SimpMessagingTemplate messagingTemplate) {
        this.notificationRepository = notificationRepository;
        this.preferenceRepository = preferenceRepository;
        this.userRepository = userRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional
    public NotificationResponse sendNotification(User recipient, String title, String message,
                                                 NotificationType type, Item relatedItem, Match relatedMatch) {
        if (recipient == null) {
            return null;
        }

        // Check user preferences
        NotificationPreference pref = preferenceRepository.findByUserId(recipient.getId())
                .orElse(new NotificationPreference(recipient));

        if (type == NotificationType.POTENTIAL_MATCH && Boolean.FALSE.equals(pref.getMatchAlerts())) {
            log.info("User {} has disabled match alerts", recipient.getEmail());
            return null;
        }

        if (type == NotificationType.ITEM_CLAIMED && Boolean.FALSE.equals(pref.getClaimUpdates())) {
            log.info("User {} has disabled claim updates", recipient.getEmail());
            return null;
        }

        Notification notification = new Notification(recipient, title, message, type, relatedItem, relatedMatch);
        Notification saved = notificationRepository.save(notification);
        NotificationResponse response = NotificationResponse.fromEntity(saved);

        // Push via WebSocket if enabled
        if (!Boolean.FALSE.equals(pref.getWebsocketNotifications())) {
            try {
                // Topic destination based on user ID for easy client subscription
                messagingTemplate.convertAndSend("/topic/notifications/" + recipient.getId(), response);

                // User queue destination
                messagingTemplate.convertAndSendToUser(recipient.getId().toString(), "/queue/notifications", response);

                // Send updated unread count
                long unreadCount = notificationRepository.countByUserIdAndIsReadFalse(recipient.getId());
                Map<String, Object> countPayload = new HashMap<>();
                countPayload.put("unreadCount", unreadCount);
                messagingTemplate.convertAndSend("/topic/notifications/" + recipient.getId() + "/count", countPayload);

                log.info("WebSocket notification sent to user {} ({})", recipient.getEmail(), response.getTitle());
            } catch (Exception e) {
                log.error("Failed to deliver WebSocket notification: {}", e.getMessage());
            }
        }

        return response;
    }

    @Transactional(readOnly = true)
    public PagedResponse<NotificationResponse> getUserNotifications(Long userId, Pageable pageable) {
        Page<Notification> page = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return PagedResponse.of(page, page.getContent().stream().map(NotificationResponse::fromEntity).toList());
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getRecentNotifications(Long userId) {
        return notificationRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(NotificationResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with id: " + notificationId));
        if (notification.getUser().getId().equals(userId)) {
            notification.setIsRead(true);
            notificationRepository.save(notification);
        }
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsReadForUser(userId);
    }

    @Transactional(readOnly = true)
    public NotificationPreferenceDto getPreferences(Long userId) {
        NotificationPreference pref = preferenceRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId).orElseThrow();
                    return preferenceRepository.save(new NotificationPreference(user));
                });
        return NotificationPreferenceDto.fromEntity(pref);
    }

    @Transactional
    public NotificationPreferenceDto updatePreferences(Long userId, NotificationPreferenceDto dto) {
        NotificationPreference pref = preferenceRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId).orElseThrow();
                    return new NotificationPreference(user);
                });
        pref.setEmailNotifications(dto.getEmailNotifications());
        pref.setWebsocketNotifications(dto.getWebsocketNotifications());
        pref.setMatchAlerts(dto.getMatchAlerts());
        pref.setClaimUpdates(dto.getClaimUpdates());
        return NotificationPreferenceDto.fromEntity(preferenceRepository.save(pref));
    }
}

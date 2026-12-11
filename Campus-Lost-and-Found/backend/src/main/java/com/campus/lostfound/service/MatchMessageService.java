package com.campus.lostfound.service;

import com.campus.lostfound.dto.MatchMessageRequest;
import com.campus.lostfound.dto.MatchMessageResponse;
import com.campus.lostfound.entity.*;
import com.campus.lostfound.exception.ForbiddenException;
import com.campus.lostfound.exception.ResourceNotFoundException;
import com.campus.lostfound.repository.MatchMessageRepository;
import com.campus.lostfound.repository.MatchRepository;
import com.campus.lostfound.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MatchMessageService {

    private final MatchMessageRepository matchMessageRepository;
    private final MatchRepository matchRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public MatchMessageService(MatchMessageRepository matchMessageRepository,
                               MatchRepository matchRepository,
                               UserRepository userRepository,
                               NotificationService notificationService) {
        this.matchMessageRepository = matchMessageRepository;
        this.matchRepository = matchRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public MatchMessageResponse sendMessage(Long matchId, Long senderId, MatchMessageRequest request) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found with id: " + matchId));

        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + senderId));

        User lostReporter = match.getLostItem().getReporter();
        User foundReporter = match.getFoundItem().getReporter();

        User recipient;
        if (lostReporter.getId().equals(senderId)) {
            recipient = foundReporter;
        } else if (foundReporter.getId().equals(senderId)) {
            recipient = lostReporter;
        } else {
            throw new ForbiddenException("You are not a participant in this item match");
        }

        MatchMessage message = new MatchMessage(match, sender, recipient, request.getContent().trim());
        MatchMessage saved = matchMessageRepository.save(message);

        // Notify recipient about new safe message
        notificationService.sendNotification(
                recipient,
                "New Message Regarding Potential Match",
                sender.getFullName() + " sent you a message regarding your match for \"" +
                        (lostReporter.getId().equals(recipient.getId()) ? match.getLostItem().getName() : match.getFoundItem().getName()) + "\"",
                NotificationType.NEW_MESSAGE,
                lostReporter.getId().equals(recipient.getId()) ? match.getLostItem() : match.getFoundItem(),
                match
        );

        return MatchMessageResponse.fromEntity(saved);
    }

    @Transactional
    public List<MatchMessageResponse> getMessages(Long matchId, Long currentUserId) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found with id: " + matchId));

        User lostReporter = match.getLostItem().getReporter();
        User foundReporter = match.getFoundItem().getReporter();

        if (!lostReporter.getId().equals(currentUserId) && !foundReporter.getId().equals(currentUserId)) {
            throw new ForbiddenException("You cannot view messages for this match");
        }

        List<MatchMessage> messages = matchMessageRepository.findByMatchIdOrderBySentAtAsc(matchId);

        // Mark incoming messages as read
        for (MatchMessage msg : messages) {
            if (msg.getRecipient().getId().equals(currentUserId) && Boolean.FALSE.equals(msg.getIsRead())) {
                msg.setIsRead(true);
            }
        }
        matchMessageRepository.saveAll(messages);

        return messages.stream().map(MatchMessageResponse::fromEntity).toList();
    }
}

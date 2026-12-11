package com.campus.lostfound.service;

import com.campus.lostfound.dto.MatchResponse;
import com.campus.lostfound.dto.PagedResponse;
import com.campus.lostfound.entity.*;
import com.campus.lostfound.exception.ResourceNotFoundException;
import com.campus.lostfound.repository.ItemRepository;
import com.campus.lostfound.repository.MatchRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class MatchingService {

    private static final Logger log = LoggerFactory.getLogger(MatchingService.class);
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final MatchRepository matchRepository;
    private final ItemRepository itemRepository;
    private final NotificationService notificationService;

    // Configurable weights from application.yml
    @Value("${campus.matching.weights.category:25}")
    private int weightCategory;

    @Value("${campus.matching.weights.location:20}")
    private int weightLocation;

    @Value("${campus.matching.weights.name:20}")
    private int weightName;

    @Value("${campus.matching.weights.color:10}")
    private int weightColor;

    @Value("${campus.matching.weights.brand:10}")
    private int weightBrand;

    @Value("${campus.matching.weights.date:10}")
    private int weightDate;

    @Value("${campus.matching.weights.description:5}")
    private int weightDescription;

    @Value("${campus.matching.thresholds.high:80}")
    private int thresholdHigh;

    @Value("${campus.matching.thresholds.possible:60}")
    private int thresholdPossible;

    @Value("${campus.matching.thresholds.low:40}")
    private int thresholdLow;

    public MatchingService(MatchRepository matchRepository,
                           ItemRepository itemRepository,
                           NotificationService notificationService) {
        this.matchRepository = matchRepository;
        this.itemRepository = itemRepository;
        this.notificationService = notificationService;
    }

    /**
     * Executes intelligent matching for a newly created or updated item against opposing active items.
     */
    @Transactional
    public List<Match> executeMatchingForItem(Item currentItem) {
        if (currentItem.getStatus() != ItemStatus.ACTIVE) {
            return Collections.emptyList();
        }

        List<Match> generatedMatches = new ArrayList<>();

        if (currentItem.getItemType() == ItemType.LOST) {
            // Compare with all ACTIVE FOUND items
            List<Item> foundItems = itemRepository.findByItemTypeAndStatus(ItemType.FOUND, ItemStatus.ACTIVE);
            for (Item found : foundItems) {
                if (!found.getReporter().getId().equals(currentItem.getReporter().getId())) {
                    Match match = evaluateAndSaveMatch(currentItem, found, true);
                    if (match != null) {
                        generatedMatches.add(match);
                    }
                }
            }
        } else if (currentItem.getItemType() == ItemType.FOUND) {
            // Compare with all ACTIVE LOST items
            List<Item> lostItems = itemRepository.findByItemTypeAndStatus(ItemType.LOST, ItemStatus.ACTIVE);
            for (Item lost : lostItems) {
                if (!lost.getReporter().getId().equals(currentItem.getReporter().getId())) {
                    Match match = evaluateAndSaveMatch(lost, currentItem, false);
                    if (match != null) {
                        generatedMatches.add(match);
                    }
                }
            }
        }

        log.info("Matching engine finished for item [{}: {}]. Identified {} potential matches.",
                currentItem.getItemType(), currentItem.getName(), generatedMatches.size());
        return generatedMatches;
    }

    private Match evaluateAndSaveMatch(Item lostItem, Item foundItem, boolean triggeredByLost) {
        List<String> matchingFactors = new ArrayList<>();
        List<String> differentFactors = new ArrayList<>();
        int score = 0;

        // 1. Category Matching (+25)
        if (lostItem.getCategory().getId().equals(foundItem.getCategory().getId())) {
            score += weightCategory;
            matchingFactors.add("Same category: " + lostItem.getCategory().getName() + " (+" + weightCategory + ")");
        } else {
            differentFactors.add("Different categories: " + lostItem.getCategory().getName() + " vs " + foundItem.getCategory().getName());
        }

        // 2. Location Similarity (+20)
        if (lostItem.getLocation().getId().equals(foundItem.getLocation().getId())) {
            score += weightLocation;
            matchingFactors.add("Same campus location: " + lostItem.getLocation().getName() + " (+" + weightLocation + ")");
        } else if (lostItem.getLocation().getBuilding() != null &&
                   lostItem.getLocation().getBuilding().equalsIgnoreCase(foundItem.getLocation().getBuilding())) {
            int partialLoc = weightLocation / 2;
            score += partialLoc;
            matchingFactors.add("Same building/area: " + lostItem.getLocation().getBuilding() + " (+" + partialLoc + ")");
        } else {
            differentFactors.add("Different locations: " + lostItem.getLocation().getName() + " vs " + foundItem.getLocation().getName());
        }

        // 3. Item Name Similarity (+20)
        double nameSim = calculateTextSimilarity(lostItem.getName(), foundItem.getName());
        if (nameSim >= 0.8) {
            score += weightName;
            matchingFactors.add("High item name similarity (" + Math.round(nameSim * 100) + "%) (+" + weightName + ")");
        } else if (nameSim >= 0.5) {
            int partialName = (int) (weightName * 0.75);
            score += partialName;
            matchingFactors.add("Moderate item name similarity (" + Math.round(nameSim * 100) + "%) (+" + partialName + ")");
        } else if (nameSim >= 0.3) {
            int partialName = (int) (weightName * 0.5);
            score += partialName;
            matchingFactors.add("Partial name similarity (" + Math.round(nameSim * 100) + "%) (+" + partialName + ")");
        } else {
            differentFactors.add("Different item names ('" + lostItem.getName() + "' vs '" + foundItem.getName() + "')");
        }

        // 4. Color Matching (+10)
        if (lostItem.getColor() != null && !lostItem.getColor().isBlank() &&
            foundItem.getColor() != null && !foundItem.getColor().isBlank()) {
            if (isWordContainedOrEqual(lostItem.getColor(), foundItem.getColor())) {
                score += weightColor;
                matchingFactors.add("Matching color: " + lostItem.getColor() + " (+" + weightColor + ")");
            } else {
                differentFactors.add("Different colors: " + lostItem.getColor() + " vs " + foundItem.getColor());
            }
        }

        // 5. Brand Matching (+10)
        if (lostItem.getBrand() != null && !lostItem.getBrand().isBlank() &&
            foundItem.getBrand() != null && !foundItem.getBrand().isBlank()) {
            if (isWordContainedOrEqual(lostItem.getBrand(), foundItem.getBrand())) {
                score += weightBrand;
                matchingFactors.add("Matching brand: " + lostItem.getBrand() + " (+" + weightBrand + ")");
            } else {
                differentFactors.add("Different brands: " + lostItem.getBrand() + " vs " + foundItem.getBrand());
            }
        }

        // 6. Date Proximity (+10)
        if (lostItem.getEventDate() != null && foundItem.getEventDate() != null) {
            long daysApart = Math.abs(ChronoUnit.DAYS.between(lostItem.getEventDate(), foundItem.getEventDate()));
            if (daysApart == 0) {
                score += weightDate;
                matchingFactors.add("Exact same date reported (" + lostItem.getEventDate() + ") (+" + weightDate + ")");
            } else if (daysApart <= 2) {
                int partialDate = (int) (weightDate * 0.8);
                score += partialDate;
                matchingFactors.add("Very close date (" + daysApart + " days apart) (+" + partialDate + ")");
            } else if (daysApart <= 5) {
                int partialDate = (int) (weightDate * 0.5);
                score += partialDate;
                matchingFactors.add("Date within 5 days (" + daysApart + " days apart) (+" + partialDate + ")");
            } else if (daysApart <= 10) {
                int partialDate = (int) (weightDate * 0.3);
                score += partialDate;
                matchingFactors.add("Date within 10 days (" + daysApart + " days apart) (+" + partialDate + ")");
            } else {
                differentFactors.add("Dates reported " + daysApart + " days apart (" + lostItem.getEventDate() + " vs " + foundItem.getEventDate() + ")");
            }
        }

        // 7. Description Similarity (+5)
        double descSim = calculateTextSimilarity(lostItem.getDescription(), foundItem.getDescription());
        if (descSim >= 0.25) {
            score += weightDescription;
            matchingFactors.add("Shared descriptive details (+" + weightDescription + ")");
        }

        // Cap score at 100
        score = Math.min(100, score);

        // Check against lowest threshold (40)
        if (score < thresholdLow) {
            return null;
        }

        MatchLevel level;
        if (score >= thresholdHigh) {
            level = MatchLevel.HIGH;
        } else if (score >= thresholdPossible) {
            level = MatchLevel.POSSIBLE;
        } else {
            level = MatchLevel.LOW;
        }

        try {
            String matchingJson = MAPPER.writeValueAsString(matchingFactors);
            String differentJson = MAPPER.writeValueAsString(differentFactors);

            Optional<Match> existingMatchOpt = matchRepository.findByLostItemIdAndFoundItemId(lostItem.getId(), foundItem.getId());
            Match match;
            boolean isNew = false;

            if (existingMatchOpt.isPresent()) {
                match = existingMatchOpt.get();
                match.setMatchScore(score);
                match.setMatchLevel(level);
                match.setMatchingFactors(matchingJson);
                match.setDifferentFactors(differentJson);
            } else {
                match = new Match(lostItem, foundItem, score, level, matchingJson, differentJson);
                isNew = true;
            }

            Match savedMatch = matchRepository.save(match);

            // Send Real-Time Notifications if newly identified or high confidence
            if (isNew) {
                // Notify Lost Item reporter
                String lostMsg = "Your lost \"" + lostItem.getName() + "\" may match a found item reported near " +
                        foundItem.getLocation().getName() + ". Match confidence: " + score + "%";
                notificationService.sendNotification(
                        lostItem.getReporter(),
                        "Potential Match Found (" + score + "%)",
                        lostMsg,
                        NotificationType.POTENTIAL_MATCH,
                        lostItem,
                        savedMatch
                );

                // Notify Found Item reporter
                String foundMsg = "A lost item \"" + lostItem.getName() + "\" was found to potentially match your reported found item at " +
                        foundItem.getLocation().getName() + ". (" + score + "% match)";
                notificationService.sendNotification(
                        foundItem.getReporter(),
                        "Potential Match Detected (" + score + "%)",
                        foundMsg,
                        NotificationType.POTENTIAL_MATCH,
                        foundItem,
                        savedMatch
                );
            }

            return savedMatch;

        } catch (Exception e) {
            log.error("Failed to serialize matching factors: {}", e.getMessage());
            return null;
        }
    }

    private double calculateTextSimilarity(String text1, String text2) {
        if (text1 == null || text2 == null) return 0.0;
        Set<String> tokens1 = tokenize(text1);
        Set<String> tokens2 = tokenize(text2);
        if (tokens1.isEmpty() || tokens2.isEmpty()) return 0.0;

        Set<String> intersection = new HashSet<>(tokens1);
        intersection.retainAll(tokens2);

        Set<String> union = new HashSet<>(tokens1);
        union.addAll(tokens2);

        return (double) intersection.size() / union.size();
    }

    private Set<String> tokenize(String text) {
        Set<String> stopWords = Set.of("the", "a", "an", "and", "or", "in", "on", "at", "to", "for", "with", "my", "lost", "found", "near", "has");
        return Arrays.stream(text.toLowerCase().replaceAll("[^a-zA-Z0-9\\s]", " ").split("\\s+"))
                .map(String::trim)
                .filter(s -> s.length() >= 2 && !stopWords.contains(s))
                .collect(Collectors.toSet());
    }

    private boolean isWordContainedOrEqual(String str1, String str2) {
        if (str1 == null || str2 == null) return false;
        String s1 = str1.toLowerCase().trim();
        String s2 = str2.toLowerCase().trim();
        return s1.contains(s2) || s2.contains(s1);
    }

    @Transactional(readOnly = true)
    public PagedResponse<MatchResponse> getMatchesForUser(Long userId, Pageable pageable) {
        Page<Match> page = matchRepository.findMatchesForUser(userId, pageable);
        return PagedResponse.of(page, page.getContent().stream().map(MatchResponse::fromEntity).toList());
    }

    @Transactional(readOnly = true)
    public List<MatchResponse> getMatchesForItem(Long itemId) {
        List<Match> matches = matchRepository.findByLostItemIdOrFoundItemId(itemId, itemId);
        return matches.stream().map(MatchResponse::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public MatchResponse getMatchById(Long matchId) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found with id: " + matchId));
        return MatchResponse.fromEntity(match);
    }

    @Transactional
    public MatchResponse rejectMatch(Long matchId, Long userId) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found with id: " + matchId));
        match.setStatus(MatchStatus.REJECTED);
        return MatchResponse.fromEntity(matchRepository.save(match));
    }

    @Transactional
    public MatchResponse acceptMatch(Long matchId, Long userId) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found with id: " + matchId));
        match.setStatus(MatchStatus.ACCEPTED);
        return MatchResponse.fromEntity(matchRepository.save(match));
    }
}

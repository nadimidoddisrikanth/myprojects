package com.campus.lostfound;

import com.campus.lostfound.entity.*;
import com.campus.lostfound.repository.ItemRepository;
import com.campus.lostfound.repository.MatchRepository;
import com.campus.lostfound.service.MatchingService;
import com.campus.lostfound.service.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class MatchingServiceTest {

    @Mock
    private MatchRepository matchRepository;

    @Mock
    private ItemRepository itemRepository;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private MatchingService matchingService;

    private User student1;
    private User student2;
    private Category laptopCategory;
    private Location libraryLocation;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(matchingService, "weightCategory", 25);
        ReflectionTestUtils.setField(matchingService, "weightLocation", 20);
        ReflectionTestUtils.setField(matchingService, "weightName", 20);
        ReflectionTestUtils.setField(matchingService, "weightColor", 10);
        ReflectionTestUtils.setField(matchingService, "weightBrand", 10);
        ReflectionTestUtils.setField(matchingService, "weightDate", 10);
        ReflectionTestUtils.setField(matchingService, "weightDescription", 5);
        ReflectionTestUtils.setField(matchingService, "thresholdHigh", 80);
        ReflectionTestUtils.setField(matchingService, "thresholdPossible", 60);
        ReflectionTestUtils.setField(matchingService, "thresholdLow", 40);

        student1 = new User(1L, "Alice", "alice@vnrvjiet.in", "22071A01", "pass", "CSE", Role.STUDENT);
        student2 = new User(2L, "Bob", "bob@vnrvjiet.in", "22071A02", "pass", "ECE", Role.STUDENT);

        laptopCategory = new Category(1L, "Laptops", "Notebooks", "Laptop");
        libraryLocation = new Location(1L, "Library", "Central library", "Central Block");
    }

    @Test
    void testHighConfidenceMatchIdentification() {
        // Lost HP Laptop
        Item lost = new Item();
        lost.setId(10L);
        lost.setItemType(ItemType.LOST);
        lost.setName("Black HP Pavilion Laptop");
        lost.setCategory(laptopCategory);
        lost.setLocation(libraryLocation);
        lost.setColor("Black");
        lost.setBrand("HP");
        lost.setEventDate(LocalDate.of(2026, 10, 1));
        lost.setDescription("Black laptop with sticker");
        lost.setReporter(student1);
        lost.setStatus(ItemStatus.ACTIVE);

        // Found HP Laptop
        Item found = new Item();
        found.setId(20L);
        found.setItemType(ItemType.FOUND);
        found.setName("Black HP Laptop");
        found.setCategory(laptopCategory);
        found.setLocation(libraryLocation);
        found.setColor("Black");
        found.setBrand("HP");
        found.setEventDate(LocalDate.of(2026, 10, 1));
        found.setDescription("Found black laptop");
        found.setReporter(student2);
        found.setStatus(ItemStatus.ACTIVE);

        when(itemRepository.findByItemTypeAndStatus(ItemType.FOUND, ItemStatus.ACTIVE))
                .thenReturn(List.of(found));
        when(matchRepository.findByLostItemIdAndFoundItemId(10L, 20L))
                .thenReturn(Optional.empty());
        when(matchRepository.save(any(Match.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        List<Match> matches = matchingService.executeMatchingForItem(lost);

        assertNotNull(matches);
        assertEquals(1, matches.size());
        Match match = matches.get(0);
        assertTrue(match.getMatchScore() >= 80, "Match score should be >= 80, got: " + match.getMatchScore());
        assertEquals(MatchLevel.HIGH, match.getMatchLevel());

        // Verify notification sent to reporter
        verify(notificationService, atLeastOnce()).sendNotification(
                eq(student1), anyString(), anyString(), eq(NotificationType.POTENTIAL_MATCH), eq(lost), any(Match.class)
        );
    }

    @Test
    void testLowSimilarityItemIsIgnored() {
        Item lost = new Item();
        lost.setId(10L);
        lost.setItemType(ItemType.LOST);
        lost.setName("Red Water Bottle");
        lost.setCategory(new Category(2L, "Accessories", "", ""));
        lost.setLocation(new Location(3L, "Cafeteria", "", ""));
        lost.setEventDate(LocalDate.of(2026, 10, 1));
        lost.setReporter(student1);
        lost.setStatus(ItemStatus.ACTIVE);

        Item found = new Item();
        found.setId(20L);
        found.setItemType(ItemType.FOUND);
        found.setName("Black HP Laptop");
        found.setCategory(laptopCategory);
        found.setLocation(libraryLocation);
        found.setColor("Black");
        found.setBrand("HP");
        found.setEventDate(LocalDate.of(2026, 10, 20));
        found.setReporter(student2);
        found.setStatus(ItemStatus.ACTIVE);

        when(itemRepository.findByItemTypeAndStatus(ItemType.FOUND, ItemStatus.ACTIVE))
                .thenReturn(List.of(found));

        List<Match> matches = matchingService.executeMatchingForItem(lost);

        assertTrue(matches.isEmpty(), "Low match under threshold (40) should not produce matches");
    }
}

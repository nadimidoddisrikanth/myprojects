package com.campus.lostfound;

import com.campus.lostfound.dto.ItemRequest;
import com.campus.lostfound.dto.ItemResponse;
import com.campus.lostfound.entity.*;
import com.campus.lostfound.repository.*;
import com.campus.lostfound.service.AuditLogService;
import com.campus.lostfound.service.ItemService;
import com.campus.lostfound.service.MatchingService;
import com.campus.lostfound.service.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ItemServiceTest {

    @Mock
    private ItemRepository itemRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private LocationRepository locationRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private MatchRepository matchRepository;

    @Mock
    private ClaimRepository claimRepository;

    @Mock
    private NotificationRepository notificationRepository;

    @Mock
    private MatchingService matchingService;

    @Mock
    private NotificationService notificationService;

    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private ItemService itemService;

    private User testUser;
    private Category testCategory;
    private Location testLocation;

    @BeforeEach
    void setUp() {
        testUser = new User(1L, "Alice", "alice@vnrvjiet.in", "22071A0501", "pass", "CSE", Role.STUDENT);
        testCategory = new Category(1L, "Electronics", "Devices", "Laptop");
        testLocation = new Location(1L, "Library", "Main Library", "Central");
    }

    @Test
    void testCreateLostItemSuccess() {
        ItemRequest request = new ItemRequest();
        request.setItemType(ItemType.LOST);
        request.setName("Black HP Laptop");
        request.setCategoryId(1L);
        request.setLocationId(1L);
        request.setDescription("Lost on 2nd floor");
        request.setEventDate(LocalDate.now());

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(testCategory));
        when(locationRepository.findById(1L)).thenReturn(Optional.of(testLocation));
        when(itemRepository.save(any(Item.class))).thenAnswer(invocation -> {
            Item item = invocation.getArgument(0);
            item.setId(101L);
            return item;
        });
        when(matchRepository.findByLostItemIdOrFoundItemId(101L, 101L)).thenReturn(Collections.emptyList());

        ItemResponse response = itemService.createItem(request, 1L);

        assertNotNull(response);
        assertEquals("Black HP Laptop", response.getName());
        assertEquals(ItemType.LOST, response.getItemType());
        assertEquals(ItemStatus.ACTIVE, response.getStatus());
        verify(matchingService, times(1)).executeMatchingForItem(any(Item.class));
    }

    @Test
    void testResolveItemSuccess() {
        Item item = new Item();
        item.setId(50L);
        item.setItemType(ItemType.LOST);
        item.setName("Wallet");
        item.setReporter(testUser);
        item.setStatus(ItemStatus.ACTIVE);

        when(itemRepository.findById(50L)).thenReturn(Optional.of(item));
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(itemRepository.save(any(Item.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(matchRepository.findByLostItemIdOrFoundItemId(50L, 50L)).thenReturn(Collections.emptyList());

        ItemResponse response = itemService.resolveItem(50L, 1L);

        assertNotNull(response);
        assertEquals(ItemStatus.RESOLVED, response.getStatus());
        assertNotNull(response.getResolvedAt());
        verify(notificationService).sendNotification(any(), anyString(), anyString(), eq(NotificationType.ITEM_RESOLVED), any(), any());
    }
}

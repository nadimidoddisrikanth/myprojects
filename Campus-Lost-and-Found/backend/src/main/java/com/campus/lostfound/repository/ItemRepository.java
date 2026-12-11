package com.campus.lostfound.repository;

import com.campus.lostfound.entity.Item;
import com.campus.lostfound.entity.ItemStatus;
import com.campus.lostfound.entity.ItemType;
import com.campus.lostfound.entity.ModerationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ItemRepository extends JpaRepository<Item, Long>, JpaSpecificationExecutor<Item> {

    Page<Item> findByReporterIdOrderByCreatedAtDesc(Long reporterId, Pageable pageable);

    List<Item> findByItemTypeAndStatus(ItemType itemType, ItemStatus status);

    List<Item> findByItemTypeAndStatusAndModerationStatus(ItemType itemType, ItemStatus status, ModerationStatus moderationStatus);

    @Query("SELECT i FROM Item i WHERE " +
           "(:itemType IS NULL OR i.itemType = :itemType) AND " +
           "(:categoryId IS NULL OR i.category.id = :categoryId) AND " +
           "(:locationId IS NULL OR i.location.id = :locationId) AND " +
           "(:status IS NULL OR i.status = :status) AND " +
           "(:moderationStatus IS NULL OR i.moderationStatus = :moderationStatus) AND " +
           "(:startDate IS NULL OR i.eventDate >= :startDate) AND " +
           "(:endDate IS NULL OR i.eventDate <= :endDate) AND " +
           "(:keyword IS NULL OR LOWER(i.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(i.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(i.brand) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(i.color) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(i.locationDetails) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Item> searchItems(
            @Param("itemType") ItemType itemType,
            @Param("categoryId") Long categoryId,
            @Param("locationId") Long locationId,
            @Param("status") ItemStatus status,
            @Param("moderationStatus") ModerationStatus moderationStatus,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("keyword") String keyword,
            Pageable pageable);

    long countByItemType(ItemType itemType);

    long countByStatus(ItemStatus status);

    long countByModerationStatus(ModerationStatus moderationStatus);

    @Query("SELECT COUNT(i) FROM Item i WHERE i.reporter.id = :userId AND i.itemType = :type")
    long countByReporterIdAndItemType(@Param("userId") Long userId, @Param("type") ItemType type);

    @Query("SELECT COUNT(i) FROM Item i WHERE i.reporter.id = :userId AND i.status = 'RESOLVED'")
    long countResolvedByReporterId(@Param("userId") Long userId);
}

package com.campus.lostfound.repository;

import com.campus.lostfound.entity.Claim;
import com.campus.lostfound.entity.ClaimStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClaimRepository extends JpaRepository<Claim, Long> {

    List<Claim> findByItemId(Long itemId);

    Page<Claim> findByClaimantIdOrderByCreatedAtDesc(Long claimantId, Pageable pageable);

    @Query("SELECT c FROM Claim c WHERE c.item.reporter.id = :reporterId ORDER BY c.createdAt DESC")
    Page<Claim> findByItemReporterId(@Param("reporterId") Long reporterId, Pageable pageable);

    long countByStatus(ClaimStatus status);

    @Query("SELECT COUNT(c) FROM Claim c WHERE c.item.reporter.id = :reporterId AND c.status = 'PENDING'")
    long countPendingClaimsForReporter(@Param("reporterId") Long reporterId);
}

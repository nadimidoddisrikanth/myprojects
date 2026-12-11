package com.campus.lostfound.repository;

import com.campus.lostfound.entity.Match;
import com.campus.lostfound.entity.MatchStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MatchRepository extends JpaRepository<Match, Long> {

    Optional<Match> findByLostItemIdAndFoundItemId(Long lostItemId, Long foundItemId);

    List<Match> findByLostItemIdOrFoundItemId(Long lostItemId, Long foundItemId);

    List<Match> findByLostItemId(Long lostItemId);

    List<Match> findByFoundItemId(Long foundItemId);

    @Query("SELECT m FROM Match m WHERE m.lostItem.reporter.id = :userId OR m.foundItem.reporter.id = :userId ORDER BY m.matchScore DESC, m.createdAt DESC")
    Page<Match> findMatchesForUser(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT COUNT(m) FROM Match m WHERE (m.lostItem.reporter.id = :userId OR m.foundItem.reporter.id = :userId) AND m.status = 'PENDING'")
    long countPendingMatchesForUser(@Param("userId") Long userId);

    long countByStatus(MatchStatus status);

    @Query("SELECT COUNT(m) FROM Match m WHERE m.status = 'ACCEPTED'")
    long countResolvedMatches();
}

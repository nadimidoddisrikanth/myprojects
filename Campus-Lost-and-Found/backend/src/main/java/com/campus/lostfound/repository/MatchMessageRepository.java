package com.campus.lostfound.repository;

import com.campus.lostfound.entity.MatchMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MatchMessageRepository extends JpaRepository<MatchMessage, Long> {
    List<MatchMessage> findByMatchIdOrderBySentAtAsc(Long matchId);
    long countByRecipientIdAndIsReadFalse(Long recipientId);
}

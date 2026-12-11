package com.campus.lostfound.repository;

import com.campus.lostfound.entity.ModerationReport;
import com.campus.lostfound.entity.ModerationReportStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ModerationReportRepository extends JpaRepository<ModerationReport, Long> {
    Page<ModerationReport> findByStatusOrderByCreatedAtDesc(ModerationReportStatus status, Pageable pageable);
    long countByStatus(ModerationReportStatus status);
}

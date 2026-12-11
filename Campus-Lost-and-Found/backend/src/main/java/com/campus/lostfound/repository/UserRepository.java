package com.campus.lostfound.repository;

import com.campus.lostfound.entity.Role;
import com.campus.lostfound.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByStudentEmployeeId(String studentEmployeeId);
    boolean existsByEmail(String email);
    boolean existsByStudentEmployeeId(String studentEmployeeId);
    long countByRole(Role role);
}

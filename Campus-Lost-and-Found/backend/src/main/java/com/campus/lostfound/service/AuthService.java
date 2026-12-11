package com.campus.lostfound.service;

import com.campus.lostfound.dto.*;
import com.campus.lostfound.entity.NotificationPreference;
import com.campus.lostfound.entity.Role;
import com.campus.lostfound.entity.User;
import com.campus.lostfound.exception.BadRequestException;
import com.campus.lostfound.exception.ResourceNotFoundException;
import com.campus.lostfound.repository.NotificationPreferenceRepository;
import com.campus.lostfound.repository.UserRepository;
import com.campus.lostfound.security.JwtUtils;
import com.campus.lostfound.security.UserPrincipal;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final NotificationPreferenceRepository preferenceRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final AuditLogService auditLogService;

    @Value("${campus.email-domain:@vnrvjiet.in}")
    private String allowedEmailDomain;

    public AuthService(UserRepository userRepository,
                       NotificationPreferenceRepository preferenceRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtUtils jwtUtils,
                       AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.preferenceRepository = preferenceRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtils = jwtUtils;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Password and confirmation password do not match");
        }

        String email = request.getEmail().trim().toLowerCase();

        // Configurable College Email Validation
        if (allowedEmailDomain != null && !allowedEmailDomain.isBlank()) {
            String domainCheck = allowedEmailDomain.startsWith("@") ? allowedEmailDomain.toLowerCase() : "@" + allowedEmailDomain.toLowerCase();
            if (!email.endsWith(domainCheck)) {
                throw new BadRequestException("Registration requires a valid campus email ending in " + domainCheck);
            }
        }

        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("Email is already registered. Please log in.");
        }

        if (userRepository.existsByStudentEmployeeId(request.getStudentEmployeeId().trim())) {
            throw new BadRequestException("Student/Employee ID is already registered.");
        }

        // Role assignment: Default to STUDENT; allow STAFF if specified; never allow self-registering as ADMIN
        Role role = Role.STUDENT;
        if (request.getRole() == Role.STAFF) {
            role = Role.STAFF;
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setStudentEmployeeId(request.getStudentEmployeeId().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setDepartment(request.getDepartment().trim());
        user.setRole(role);
        user.setAvatarUrl("https://api.dicebear.com/7.x/initials/svg?seed=" + user.getFullName());

        User savedUser = userRepository.save(user);

        // Create default notification preference
        preferenceRepository.save(new NotificationPreference(savedUser));

        UserPrincipal userPrincipal = UserPrincipal.create(savedUser);
        String token = jwtUtils.generateToken(userPrincipal);

        auditLogService.log(savedUser.getId(), savedUser.getEmail(), "USER_REGISTER",
                "USER", savedUser.getId().toString(), "Registered as " + role.name(), null);

        log.info("Registered new user: {} with role: {}", savedUser.getEmail(), role);

        return new AuthResponse(token, UserResponse.fromEntity(savedUser));
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
        );

        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        String token = jwtUtils.generateToken(userPrincipal);

        User user = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        auditLogService.log(user.getId(), user.getEmail(), "USER_LOGIN",
                "USER", user.getId().toString(), "Logged in successfully", null);

        log.info("User logged in: {}", user.getEmail());

        return new AuthResponse(token, UserResponse.fromEntity(user));
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        return UserResponse.fromEntity(user);
    }

    @Transactional
    public UserResponse updateProfile(Long userId, UserProfileUpdateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName().trim());
        }
        if (request.getDepartment() != null && !request.getDepartment().isBlank()) {
            user.setDepartment(request.getDepartment().trim());
        }
        if (request.getAvatarUrl() != null && !request.getAvatarUrl().isBlank()) {
            user.setAvatarUrl(request.getAvatarUrl());
        }

        User updated = userRepository.save(user);
        auditLogService.log(user.getId(), user.getEmail(), "UPDATE_PROFILE",
                "USER", user.getId().toString(), "Updated profile information", null);

        return UserResponse.fromEntity(updated);
    }
}

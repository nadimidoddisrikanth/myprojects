package com.campus.lostfound;

import com.campus.lostfound.dto.AuthResponse;
import com.campus.lostfound.dto.RegisterRequest;
import com.campus.lostfound.entity.NotificationPreference;
import com.campus.lostfound.entity.Role;
import com.campus.lostfound.entity.User;
import com.campus.lostfound.exception.BadRequestException;
import com.campus.lostfound.repository.NotificationPreferenceRepository;
import com.campus.lostfound.repository.UserRepository;
import com.campus.lostfound.security.JwtUtils;
import com.campus.lostfound.security.UserPrincipal;
import com.campus.lostfound.service.AuditLogService;
import com.campus.lostfound.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private NotificationPreferenceRepository preferenceRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtUtils jwtUtils;

    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private AuthService authService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(authService, "allowedEmailDomain", "@vnrvjiet.in");
    }

    @Test
    void testRegistrationSuccess() {
        RegisterRequest request = new RegisterRequest();
        request.setFullName("John Doe");
        request.setEmail("john@vnrvjiet.in");
        request.setStudentEmployeeId("22071A0599");
        request.setPassword("Secret123!");
        request.setConfirmPassword("Secret123!");
        request.setDepartment("Computer Science");

        when(userRepository.existsByEmail("john@vnrvjiet.in")).thenReturn(false);
        when(userRepository.existsByStudentEmployeeId("22071A0599")).thenReturn(false);
        when(passwordEncoder.encode("Secret123!")).thenReturn("encoded_pass");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(99L);
            return u;
        });
        when(jwtUtils.generateToken(any(UserPrincipal.class))).thenReturn("mock_jwt_token");

        AuthResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals("mock_jwt_token", response.getToken());
        assertEquals("john@vnrvjiet.in", response.getUser().getEmail());
        assertEquals(Role.STUDENT, response.getUser().getRole());
        verify(preferenceRepository).save(any(NotificationPreference.class));
    }

    @Test
    void testRegistrationRejectsInvalidCollegeDomain() {
        RegisterRequest request = new RegisterRequest();
        request.setFullName("Unauthorized");
        request.setEmail("hacker@gmail.com");
        request.setStudentEmployeeId("12345");
        request.setPassword("Secret123!");
        request.setConfirmPassword("Secret123!");
        request.setDepartment("CSE");

        BadRequestException ex = assertThrows(BadRequestException.class, () -> authService.register(request));
        assertTrue(ex.getMessage().contains("@vnrvjiet.in"));
    }

    @Test
    void testRegistrationRejectsMismatchedPasswords() {
        RegisterRequest request = new RegisterRequest();
        request.setFullName("Test User");
        request.setEmail("test@vnrvjiet.in");
        request.setStudentEmployeeId("54321");
        request.setPassword("PasswordA");
        request.setConfirmPassword("PasswordB");
        request.setDepartment("ECE");

        assertThrows(BadRequestException.class, () -> authService.register(request));
    }
}

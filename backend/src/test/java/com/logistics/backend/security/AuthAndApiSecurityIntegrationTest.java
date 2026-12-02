package com.logistics.backend.security;

import com.logistics.backend.TestMailConfig;
import com.logistics.backend.entity.enums.Role;
import com.logistics.backend.entity.user.User;
import com.logistics.backend.exception.BadRequestException;
import com.logistics.backend.payload.request.ForgotPasswordRequest;
import com.logistics.backend.payload.request.RegisterRequest;
import com.logistics.backend.payload.request.SetPasswordRequest;
import com.logistics.backend.payload.request.VerifyRequest;
import com.logistics.backend.repository.user.RoleRepository;
import com.logistics.backend.repository.user.UserRepository;
import com.logistics.backend.security.jwt.JwtUtils;
import com.logistics.backend.service.user.AuthService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(TestMailConfig.class)
class AuthAndApiSecurityIntegrationTest {

    private static final String PASSWORD = "Strong.Pass1";

    @Autowired private AuthService authService;
    @Autowired private UserRepository userRepository;
    @Autowired private RoleRepository roleRepository;
    @Autowired private JwtUtils jwtUtils;
    @Autowired private MockMvc mockMvc;

    @BeforeEach
    void clearCodes() {
        TestMailConfig.SENT_CODES.clear();
    }

    @AfterEach
    void cleanUp() {
        userRepository.deleteAll();
    }

    @Test
    void usedCodeCannotBeReusedToTakeOverAnAccount() {
        String code = registerVerifyAndSetPassword("victim@example.com");

        // Before the fix a verified account with a consumed (null) code accepted any code here.
        assertThrows(BadRequestException.class, () -> authService.setPassword(setPassword("victim@example.com", "000000")));
        assertThrows(BadRequestException.class, () -> authService.setPassword(setPassword("victim@example.com", code)));
    }

    @Test
    void forgotPasswordIssuesAFreshCodeThatResetsThePassword() {
        registerVerifyAndSetPassword("forgot@example.com");

        ForgotPasswordRequest forgot = new ForgotPasswordRequest();
        forgot.setEmail("forgot@example.com");
        authService.forgotPassword(forgot);
        String resetCode = TestMailConfig.SENT_CODES.get(TestMailConfig.SENT_CODES.size() - 1);

        assertNotNull(authService.setPassword(setPassword("forgot@example.com", resetCode)).getObject().getToken());
    }

    @Test
    void codeIsBurnedAfterTooManyWrongAttempts() {
        register("brute@example.com");
        String code = TestMailConfig.SENT_CODES.get(0);
        String wrong = code.equals("123456") ? "654321" : "123456";

        for (int i = 0; i < 5; i++) {
            assertThrows(BadRequestException.class, () -> authService.verify(verify("brute@example.com", wrong)));
        }

        assertThrows(BadRequestException.class, () -> authService.verify(verify("brute@example.com", code)));
        assertNull(userRepository.findByEmail("brute@example.com").orElseThrow().getVerificationCode());
    }

    @Test
    void unauthenticatedRequestsGetJsonErrorBody() throws Exception {
        mockMvc.perform(get("/loads"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("UNAUTHORIZED"))
                .andExpect(jsonPath("$.path").value("/loads"));
    }

    @Test
    void openLoadsArePaginatedAndOwnershipErrorsAre403() throws Exception {
        User user = userRepository.save(User.builder()
                .email("page@example.com")
                .name("Page")
                .enabled(true)
                .emailVerified(true)
                .role(roleRepository.findByRole(Role.CUSTOMER).orElseThrow())
                .build());
        String token = "Bearer " + jwtUtils.generateTokenFromEmailAndId(user.getEmail(), user.getId());

        mockMvc.perform(get("/loads").param("page", "0").param("size", "5").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.size").value(5))
                .andExpect(jsonPath("$.page").value(0));

        mockMvc.perform(get("/vehicles").header("Authorization", token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error").value("FORBIDDEN"));

        mockMvc.perform(patch("/loads/999999/cancel").header("Authorization", token))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("NOT_FOUND"));
    }

    @Test
    void disabledUsersTokensStopWorking() throws Exception {
        User user = userRepository.save(User.builder()
                .email("disabled@example.com")
                .name("Disabled")
                .enabled(false)
                .emailVerified(true)
                .role(roleRepository.findByRole(Role.CUSTOMER).orElseThrow())
                .build());
        String token = "Bearer " + jwtUtils.generateTokenFromEmailAndId(user.getEmail(), user.getId());

        mockMvc.perform(get("/user/profile").header("Authorization", token))
                .andExpect(status().isUnauthorized());
    }

    private String registerVerifyAndSetPassword(String email) {
        register(email);
        String code = TestMailConfig.SENT_CODES.get(TestMailConfig.SENT_CODES.size() - 1);
        authService.verify(verify(email, code));
        authService.setPassword(setPassword(email, code));
        return code;
    }

    private void register(String email) {
        RegisterRequest request = new RegisterRequest();
        request.setEmail(email);
        authService.register(request);
    }

    private VerifyRequest verify(String email, String code) {
        VerifyRequest request = new VerifyRequest();
        request.setEmail(email);
        request.setCode(code);
        return request;
    }

    private SetPasswordRequest setPassword(String email, String code) {
        SetPasswordRequest request = new SetPasswordRequest();
        request.setEmail(email);
        request.setCode(code);
        request.setPassword(PASSWORD);
        return request;
    }
}

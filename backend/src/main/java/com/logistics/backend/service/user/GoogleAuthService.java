package com.logistics.backend.service.user;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.logistics.backend.entity.enums.Role;
import com.logistics.backend.entity.user.User;
import com.logistics.backend.mapper.UserMapper;
import com.logistics.backend.payload.messages.SuccessMessages;
import com.logistics.backend.payload.response.ResponseMessage;
import com.logistics.backend.payload.response.UserResponse;
import com.logistics.backend.repository.user.RoleRepository;
import com.logistics.backend.repository.user.UserRepository;
import com.logistics.backend.security.jwt.JwtUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class GoogleAuthService {

    private static final Logger LOGGER = LoggerFactory.getLogger(GoogleAuthService.class);

    private final UserRepository userRepository;
    private final JwtUtils jwtUtils;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserMapper userMapper;
    private final GoogleIdTokenVerifier verifier;

    public GoogleAuthService(UserRepository userRepository,
                             JwtUtils jwtUtils,
                             RoleRepository roleRepository,
                             PasswordEncoder passwordEncoder,
                             UserMapper userMapper,
                             @Value("${app.google.client-ids:}") List<String> clientIds) {
        this.userRepository = userRepository;
        this.jwtUtils = jwtUtils;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.userMapper = userMapper;
        this.verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), new GsonFactory())
                .setAudience(clientIds.stream().map(String::trim).filter(id -> !id.isEmpty()).toList())
                .build();
    }

    /** Verifies a Google ID token (from Expo / web / native sign-in) and returns the same body as /auth/login. */
    public ResponseMessage<UserResponse> authenticateWithGoogle(String idTokenString) {
        GoogleIdToken idToken;
        try {
            idToken = idTokenString == null ? null : verifier.verify(idTokenString);
        } catch (Exception e) {
            LOGGER.warn("Google token verification failed: {}", e.getMessage());
            idToken = null;
        }

        if (idToken == null || !Boolean.TRUE.equals(idToken.getPayload().getEmailVerified())) {
            throw new BadCredentialsException("Geçersiz Google kimlik jetonu");
        }

        GoogleIdToken.Payload payload = idToken.getPayload();
        String email = payload.getEmail();
        String name = (String) payload.get("given_name");
        String lastName = (String) payload.get("family_name");

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = new User();
            newUser.setEmail(email);
            newUser.setName(name != null ? name : (String) payload.get("name"));
            newUser.setLastName(lastName);
            newUser.setUsername(email);
            // Google users never log in with a password; store an unguessable one to satisfy the schema.
            newUser.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
            newUser.setEmailVerified(true);
            newUser.setEnabled(true);
            newUser.setVerificationAttempts(0);
            newUser.setRole(roleRepository.findByRole(Role.CUSTOMER)
                    .orElseThrow(() -> new IllegalStateException("CUSTOMER rolü bulunamadı.")));
            return userRepository.save(newUser);
        });

        if (Boolean.FALSE.equals(user.getEnabled())) {
            throw new DisabledException("Hesabınız devre dışı bırakılmış");
        }

        UserResponse response = userMapper.toUserResponse(user);
        response.setToken(jwtUtils.generateTokenFromEmailAndId(user.getEmail(), user.getId()));

        return ResponseMessage.<UserResponse>builder()
                .message(SuccessMessages.LOGIN_SUCCESS)
                .httpStatus(HttpStatus.OK)
                .object(response)
                .build();
    }
}

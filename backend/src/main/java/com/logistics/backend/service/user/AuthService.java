package com.logistics.backend.service.user;

import com.logistics.backend.entity.enums.Role;
import com.logistics.backend.entity.user.RoleType;
import com.logistics.backend.payload.request.CompleteProfileRequest;
import com.logistics.backend.payload.request.LoginRequest;
import com.logistics.backend.payload.request.RegisterRequest;
import com.logistics.backend.payload.request.SetPasswordRequest;
import com.logistics.backend.payload.request.VerifyRequest;
import com.logistics.backend.entity.user.User;
import com.logistics.backend.mapper.UserMapper;
import com.logistics.backend.payload.messages.SuccessMessages;
import com.logistics.backend.payload.response.ResponseMessage;
import com.logistics.backend.payload.response.UserResponse;
import com.logistics.backend.repository.user.RoleRepository;
import com.logistics.backend.repository.user.UserRepository;
import com.logistics.backend.security.jwt.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.logistics.backend.exception.BadRequestException;
import com.logistics.backend.exception.ConflictException;
import com.logistics.backend.exception.ResourceNotFoundException;
import com.logistics.backend.payload.request.ForgotPasswordRequest;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final RoleRepository roleRepository;
    private final UserMapper userMapper;

    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int CODE_VALID_MINUTES = 10;
    private static final int MAX_CODE_ATTEMPTS = 5;

    private static final String PASSWORD_PATTERN = "^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[.@#$%^&+=!])(?=\\S+$).{8,}$";

    public ResponseMessage<UserResponse> register(RegisterRequest request) {
        String code = generateCode();
        Optional<User> existingUserOpt = userRepository.findByEmail(request.getEmail());
        User savedUser;

        if (existingUserOpt.isPresent()) {
            User existingUser = existingUserOpt.get();
            if (existingUser.isEmailVerified()) {
                throw new ConflictException("Bu email ile zaten kayıtlı ve doğrulanmış bir hesap var. Lütfen giriş yapın.");
            }
            issueCode(existingUser, code);
            savedUser = userRepository.save(existingUser);
        } else {
            User newUser = userMapper.toUser(request, code, LocalDateTime.now().plusMinutes(CODE_VALID_MINUTES));
            newUser.setVerificationAttempts(0);
            RoleType customerRole = roleRepository.findByRole(Role.CUSTOMER)
                    .orElseThrow(() -> new IllegalStateException("CUSTOMER rolü bulunamadı."));
            newUser.setRole(customerRole);
            savedUser = userRepository.save(newUser);
        }

        emailService.sendVerificationMail(request.getEmail(), code);

        return ResponseMessage.<UserResponse>builder()
                .message(SuccessMessages.MAIL_VERIFICATION_CODE_SENT)
                .httpStatus(HttpStatus.OK)
                .object(userMapper.toUserResponse(savedUser))
                .build();
    }

    /** Starts the "forgot password" flow; the user then calls /auth/set-password with the e-mailed code. */
    public ResponseMessage<UserResponse> forgotPassword(ForgotPasswordRequest request) {
        // Same answer whether or not the account exists, so the endpoint cannot be used to discover e-mails.
        userRepository.findByEmail(request.getEmail())
                .filter(User::isEmailVerified)
                .filter(user -> !Boolean.FALSE.equals(user.getEnabled()))
                .ifPresent(user -> {
                    String code = generateCode();
                    issueCode(user, code);
                    userRepository.save(user);
                    emailService.sendVerificationMail(user.getEmail(), code);
                });

        return ResponseMessage.<UserResponse>builder()
                .message(SuccessMessages.PASSWORD_RESET_CODE_SENT)
                .httpStatus(HttpStatus.OK)
                .build();
    }

    private String generateCode() {
        return String.valueOf(100000 + RANDOM.nextInt(900000));
    }

    private void issueCode(User user, String code) {
        user.setVerificationCode(code);
        user.setVerificationCodeExpire(LocalDateTime.now().plusMinutes(CODE_VALID_MINUTES));
        user.setVerificationAttempts(0);
    }

    /** Checks the e-mailed code: must exist, not be expired, match, and not be brute-forced. */
    private void checkCode(User user, String code) {
        if (user.getVerificationCode() == null || user.getVerificationCodeExpire() == null
                || user.getVerificationCodeExpire().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Kodun süresi doldu veya geçersiz. Lütfen yeni kod isteyin.");
        }

        int attempts = user.getVerificationAttempts() == null ? 0 : user.getVerificationAttempts();
        if (attempts >= MAX_CODE_ATTEMPTS) {
            throw new BadRequestException("Çok fazla hatalı deneme. Lütfen yeni kod isteyin.");
        }

        if (!MessageDigest.isEqual(user.getVerificationCode().getBytes(StandardCharsets.UTF_8),
                String.valueOf(code).getBytes(StandardCharsets.UTF_8))) {
            user.setVerificationAttempts(attempts + 1);
            if (attempts + 1 >= MAX_CODE_ATTEMPTS) {
                user.setVerificationCode(null);
                user.setVerificationCodeExpire(null);
            }
            userRepository.save(user);
            throw new BadRequestException("Doğrulama kodu hatalı");
        }
    }

    public ResponseMessage<UserResponse> verify(VerifyRequest request) {
        User user = userRepository
                .findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("Doğrulama kodu hatalı"));

        if (user.isEmailVerified()) {
            throw new ConflictException("E-posta zaten doğrulanmış.");
        }

        checkCode(user, request.getCode());

        // The same code is used once more by /auth/set-password, so give the user time to choose a password.
        user.setEmailVerified(true);
        user.setVerificationCodeExpire(LocalDateTime.now().plusMinutes(CODE_VALID_MINUTES));
        User savedUser = userRepository.save(user);

        return ResponseMessage.<UserResponse>builder()
                .message(SuccessMessages.MAIL_VERIFIED)
                .httpStatus(HttpStatus.OK)
                .object(userMapper.toUserResponse(savedUser))
                .build();
    }

    public ResponseMessage<UserResponse> setPassword(SetPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("Doğrulama kodu hatalı"));

        if (!user.isEmailVerified()) {
            throw new BadRequestException("Önce e-postanızı doğrulamanız gerekmektedir.");
        }

        // A valid, unexpired code is ALWAYS required. Before this fix a used (null) code let anyone
        // set a new password for any verified e-mail.
        checkCode(user, request.getCode());

        if (request.getPassword() == null || !Pattern.matches(PASSWORD_PATTERN, request.getPassword())) {
            throw new BadRequestException("Şifre en az 8 karakter uzunluğunda olmalı, en az bir büyük harf, bir küçük harf, bir rakam ve bir özel karakter içermelidir.");
        }

        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setVerificationCode(null);
        user.setVerificationCodeExpire(null);
        user.setVerificationAttempts(0);


        if (user.getRole() == null) {
             RoleType customerRole = roleRepository.findByRole(Role.CUSTOMER)
                .orElseThrow(() -> new IllegalStateException("CUSTOMER rolü bulunamadı."));
             user.setRole(customerRole);
        }

        User savedUser = userRepository.save(user);

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = jwtUtils.generateJwtToken(authentication);

        UserResponse userResponse = userMapper.toUserResponse(savedUser);
        userResponse.setToken(token);

        return ResponseMessage.<UserResponse>builder()
                .message(SuccessMessages.PASSWORD_SET_SUCCESS)
                .httpStatus(HttpStatus.OK)
                .object(userResponse)
                .build();
    }

    public ResponseMessage<UserResponse> login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = jwtUtils.generateJwtToken(authentication);

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı."));

        UserResponse userResponse = userMapper.toUserResponse(user);
        userResponse.setToken(token);

        return ResponseMessage.<UserResponse>builder()
                .message(SuccessMessages.LOGIN_SUCCESS)
                .httpStatus(HttpStatus.OK)
                .object(userResponse)
                .build();
    }

    public ResponseMessage<UserResponse> completeProfile(CompleteProfileRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Kullanıcı bulunamadı."));

        user.setName(request.getName());
        user.setLastName(request.getLastName());
        if (request.getUsername() != null && !request.getUsername().isEmpty()) {
            user.setUsername(request.getUsername());
        }
        user.setAddress(request.getAddress());
        user.setPhone(request.getPhone());

        User savedUser = userRepository.save(user);

        return ResponseMessage.<UserResponse>builder()
                .message(SuccessMessages.USER_UPDATED)
                .httpStatus(HttpStatus.OK)
                .object(userMapper.toUserResponse(savedUser))
                .build();
    }
}

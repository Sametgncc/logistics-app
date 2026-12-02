package com.logistics.backend.controller.user;

import com.logistics.backend.payload.request.*;
import com.logistics.backend.payload.response.ResponseMessage;
import com.logistics.backend.payload.response.UserResponse;
import com.logistics.backend.service.user.AuthService;
import com.logistics.backend.service.user.GoogleAuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/auth")
public class AuthController {
    private final AuthService authService;
    private final GoogleAuthService googleAuthService;

    /** Body: {"token": "<Google ID token>"}. Response has the same shape as /auth/login (object.token = JWT). */
    @PostMapping("/google")
    public ResponseEntity<ResponseMessage<UserResponse>> googleLogin(@RequestBody TokenRequest request) {
        return ResponseEntity.ok(googleAuthService.authenticateWithGoogle(request.getToken()));
    }

    /** Sends a reset code to the e-mail (if the account exists). Then call /auth/set-password with that code. */
    @PostMapping("/forgot-password")
    public ResponseEntity<ResponseMessage<UserResponse>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return ResponseEntity.ok(authService.forgotPassword(request));
    }

    @PostMapping("/register")
    public ResponseEntity<ResponseMessage<UserResponse>> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/verify")
    public ResponseEntity<ResponseMessage<UserResponse>> verify(@Valid @RequestBody VerifyRequest request) {
        return ResponseEntity.ok(authService.verify(request));
    }

    @PostMapping("/set-password")
    public ResponseEntity<ResponseMessage<UserResponse>> setPassword(@Valid @RequestBody SetPasswordRequest request) {
        return ResponseEntity.ok(authService.setPassword(request));
    }

    @PostMapping("/login")
    public ResponseEntity<ResponseMessage<UserResponse>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/complete-profile")
    public ResponseEntity<ResponseMessage<UserResponse>> completeProfile(@Valid @RequestBody CompleteProfileRequest request, @AuthenticationPrincipal UserDetails userDetails) {
        // Not in the public white list, so userDetails is always present here.
        return ResponseEntity.ok(authService.completeProfile(request, userDetails.getUsername()));
    }
}

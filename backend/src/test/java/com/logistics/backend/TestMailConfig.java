package com.logistics.backend;

import com.logistics.backend.service.user.EmailService;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

import java.util.ArrayList;
import java.util.List;

/** Replaces the SMTP sender in tests and remembers the codes that would have been e-mailed. */
@TestConfiguration
public class TestMailConfig {

    public static final List<String> SENT_CODES = new ArrayList<>();

    @Bean
    @Primary
    public EmailService recordingEmailService() {
        return new EmailService(null) {
            @Override
            public void sendVerificationMail(String to, String code) {
                SENT_CODES.add(code);
            }
        };
    }
}

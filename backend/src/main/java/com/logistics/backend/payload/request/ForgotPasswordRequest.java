package com.logistics.backend.payload.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ForgotPasswordRequest {
    @NotBlank(message = "Email alanı boş olamaz")
    @Email(message = "Lütfen geçerli bir e-posta adresi giriniz")
    private String email;
}

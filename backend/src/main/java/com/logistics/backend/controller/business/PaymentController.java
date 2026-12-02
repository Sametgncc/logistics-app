package com.logistics.backend.controller.business;

import com.logistics.backend.entity.enums.PaymentStatus;
import com.logistics.backend.payload.request.CreateCheckoutPaymentRequest;
import com.logistics.backend.payload.response.CheckoutPaymentResponse;
import jakarta.validation.Valid;
import com.logistics.backend.security.service.UserDetailsImpl;
import com.logistics.backend.service.business.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.view.RedirectView;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    /** Expo deep link (e.g. nakliyeciniz://payment) or web URL; "/success" or "/failed" is appended. */
    @Value("${app.payment.redirect-base-url:http://localhost:8081/payment}")
    private String redirectBaseUrl;

    @PostMapping("/checkout")
    public CheckoutPaymentResponse startCheckout(
            @Valid @RequestBody CreateCheckoutPaymentRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        return paymentService.startCheckout(request, userDetails.getId());
    }

    @PostMapping(value = "/iyzico/callback", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    public RedirectView iyzicoCallback(@RequestParam String token) {
        CheckoutPaymentResponse response = paymentService.verifyCheckout(token);

        String base = redirectBaseUrl.endsWith("/") ? redirectBaseUrl.substring(0, redirectBaseUrl.length() - 1) : redirectBaseUrl;
        String paymentId = String.valueOf(response.getPaymentId());

        RedirectView redirect = response.getStatus() == PaymentStatus.PAID
                ? new RedirectView(base + "/success?paymentId=" + paymentId)
                : new RedirectView(base + "/failed?paymentId=" + paymentId);
        redirect.setContextRelative(false);
        redirect.setHttp10Compatible(false);
        return redirect;
    }
}

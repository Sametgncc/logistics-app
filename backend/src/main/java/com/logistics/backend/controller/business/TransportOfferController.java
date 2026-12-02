package com.logistics.backend.controller.business;

import com.logistics.backend.payload.request.CreateTransportOfferRequest;
import com.logistics.backend.payload.request.CounterTransportOfferRequest;
import com.logistics.backend.payload.response.TransportOfferResponse;
import com.logistics.backend.security.service.UserDetailsImpl;
import com.logistics.backend.service.business.TransportOfferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/transport-offers")
@RequiredArgsConstructor
public class TransportOfferController {

    private final TransportOfferService transportOfferService;

    @PreAuthorize("hasAnyAuthority('DRIVER', 'ROLE_DRIVER', 'CUSTOMER', 'ROLE_CUSTOMER')")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TransportOfferResponse createOffer(
            @Valid @RequestBody CreateTransportOfferRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        return transportOfferService.createOffer(request, userDetails.getId());
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/{offerId}")
    public TransportOfferResponse getOfferById(
            @PathVariable Long offerId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        return transportOfferService.getOfferById(offerId, userDetails.getId());
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/loads/{loadId}")
    public List<TransportOfferResponse> getOffersByLoadId(
            @PathVariable Long loadId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        return transportOfferService.getOffersByLoadId(loadId, userDetails.getId());
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/route-plans/{routePlanId}")
    public List<TransportOfferResponse> getOffersByRoutePlanId(
            @PathVariable Long routePlanId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        return transportOfferService.getOffersByRoutePlanId(routePlanId, userDetails.getId());
    }

    /** Kept for older clients; prefer /my-offers/driver. Only your own id (or ADMIN) is allowed. */
    @PreAuthorize("hasAuthority('ADMIN') or (hasAuthority('DRIVER') and #driverId == authentication.principal.id)")
    @GetMapping("/drivers/{driverId}")
    public List<TransportOfferResponse> getOffersByDriverId(@PathVariable Long driverId) {
        return transportOfferService.getOffersByDriverId(driverId);
    }

    /** Kept for older clients; prefer /my-offers/customer. Only your own id (or ADMIN) is allowed. */
    @PreAuthorize("hasAuthority('ADMIN') or #customerId == authentication.principal.id")
    @GetMapping("/customers/{customerId}")
    public List<TransportOfferResponse> getOffersByCustomerId(@PathVariable Long customerId) {
        return transportOfferService.getOffersByCustomerId(customerId);
    }

    @PreAuthorize("hasAnyAuthority('DRIVER', 'ROLE_DRIVER', 'CUSTOMER', 'ROLE_CUSTOMER')")
    @PostMapping("/{offerId}/counter")
    @ResponseStatus(HttpStatus.CREATED)
    public TransportOfferResponse counterOffer(
            @PathVariable Long offerId,
            @Valid @RequestBody CounterTransportOfferRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        return transportOfferService.counterOffer(offerId, request, userDetails.getId());
    }

    @PreAuthorize("hasAnyAuthority('DRIVER', 'ROLE_DRIVER', 'CUSTOMER', 'ROLE_CUSTOMER')")
    @PatchMapping("/{offerId}/accept")
    public TransportOfferResponse acceptOffer(
            @PathVariable Long offerId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        return transportOfferService.acceptOffer(offerId, userDetails.getId());
    }

    @PreAuthorize("hasAnyAuthority('DRIVER', 'ROLE_DRIVER', 'CUSTOMER', 'ROLE_CUSTOMER')")
    @PatchMapping("/{offerId}/reject")
    public TransportOfferResponse rejectOffer(
            @PathVariable Long offerId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        return transportOfferService.rejectOffer(offerId, userDetails.getId());
    }

    @PreAuthorize("hasAnyAuthority('DRIVER', 'ROLE_DRIVER', 'CUSTOMER', 'ROLE_CUSTOMER')")
    @PatchMapping("/{offerId}/cancel")
    public TransportOfferResponse cancelOffer(
            @PathVariable Long offerId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        return transportOfferService.cancelOffer(offerId, userDetails.getId());
    }

    @PreAuthorize("hasAnyAuthority('DRIVER', 'ROLE_DRIVER') or authentication.principal.driverApproved == true")
    @PatchMapping("/{offerId}/start-transit")
    public TransportOfferResponse startTransit(
            @PathVariable Long offerId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        return transportOfferService.startTransit(offerId, userDetails.getId());
    }

    @PreAuthorize("hasAnyAuthority('DRIVER', 'ROLE_DRIVER') or authentication.principal.driverApproved == true")
    @PatchMapping("/{offerId}/complete-delivery")
    public TransportOfferResponse completeDelivery(
            @PathVariable Long offerId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        return transportOfferService.completeDelivery(offerId, userDetails.getId());
    }

    @PreAuthorize("hasAnyAuthority('DRIVER', 'ROLE_DRIVER')")
    @GetMapping("/my-offers/driver")
    public List<TransportOfferResponse> getMyOffersAsDriver(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return transportOfferService.getOffersByDriverId(userDetails.getId());
    }

    @PreAuthorize("hasAnyAuthority('CUSTOMER', 'ROLE_CUSTOMER')")
    @GetMapping("/my-offers/customer")
    public List<TransportOfferResponse> getMyOffersAsCustomer(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return transportOfferService.getOffersByCustomerId(userDetails.getId());
    }

    @PreAuthorize("hasAnyAuthority('DRIVER', 'ROLE_DRIVER', 'CUSTOMER', 'ROLE_CUSTOMER')")
    @GetMapping("/recent-operations/customer")
    public List<TransportOfferResponse> getRecentCustomerOperations(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return transportOfferService.getRecentAcceptedOffersAsCustomer(userDetails.getId());
    }

    @PreAuthorize("hasAnyAuthority('DRIVER', 'ROLE_DRIVER', 'CUSTOMER', 'ROLE_CUSTOMER')")
    @GetMapping("/recent-operations/driver")
    public List<TransportOfferResponse> getRecentDriverOperations(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return transportOfferService.getRecentAcceptedOffersAsDriver(userDetails.getId());
    }
}

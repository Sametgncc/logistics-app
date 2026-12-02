package com.logistics.backend.controller.business;

import com.logistics.backend.payload.request.CreateRoutePlanRequest;
import com.logistics.backend.payload.request.UpdateDriverLocationRequest;
import com.logistics.backend.payload.request.UpdateRoutePlanRequest;
import com.logistics.backend.payload.response.DriverLocationResponse;
import com.logistics.backend.payload.response.PageResponse;
import com.logistics.backend.payload.response.RoutePlanResponse;
import com.logistics.backend.security.service.UserDetailsImpl;
import com.logistics.backend.service.business.DriverTrackingService;
import com.logistics.backend.service.business.RoutePlanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/route-plans")
@RequiredArgsConstructor
public class RoutePlanController {

    private final RoutePlanService routePlanService;
    private final DriverTrackingService driverTrackingService;

    @PreAuthorize("authentication.principal.driverApproved == true")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoutePlanResponse createRoutePlan(
            @Valid @RequestBody CreateRoutePlanRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return routePlanService.createRoutePlan(request, currentUser.getId());
    }

    /** Route plans of the signed-in driver. The old {@code driverId} query parameter is ignored. */
    @GetMapping("/my")
    public List<RoutePlanResponse> getMyRoutePlans(@AuthenticationPrincipal UserDetailsImpl currentUser) {
        return routePlanService.getMyRoutePlans(currentUser.getId());
    }

    @GetMapping("/{id}")
    public RoutePlanResponse getRoutePlanById(@PathVariable Long id) {
        return routePlanService.getRoutePlanById(id);
    }

    @PostMapping("/{routePlanId}/location")
    @PreAuthorize("hasAuthority('DRIVER')")
    public DriverLocationResponse updateDriverLocation(
            @PathVariable Long routePlanId,
            @Valid @RequestBody UpdateDriverLocationRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return driverTrackingService.recordLocation(routePlanId, currentUser.getId(), request);
    }

    /** Open route plans, paginated: {@code ?page=0&size=20&sort=departureTime,asc}. */
    @GetMapping
    public PageResponse<RoutePlanResponse> getOpenRoutePlans(
            @PageableDefault(size = 20, sort = "departureTime", direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return routePlanService.getOpenRoutePlans(pageable);
    }

    @PutMapping("/{id}")
    public RoutePlanResponse updateRoutePlan(
            @PathVariable Long id,
            @Valid @RequestBody UpdateRoutePlanRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return routePlanService.updateRoutePlan(id, request, currentUser.getId());
    }

    @PatchMapping("/{id}/cancel")
    public RoutePlanResponse cancelRoutePlan(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return routePlanService.cancelRoutePlan(id, currentUser.getId());
    }
}

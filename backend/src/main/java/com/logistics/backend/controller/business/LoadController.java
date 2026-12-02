package com.logistics.backend.controller.business;

import com.logistics.backend.payload.request.CreateLoadRequest;
import com.logistics.backend.payload.request.UpdateLoadRequest;
import com.logistics.backend.payload.response.LoadResponse;
import com.logistics.backend.payload.response.LoadTrackingResponse;
import com.logistics.backend.payload.response.PageResponse;
import com.logistics.backend.security.service.UserDetailsImpl;
import com.logistics.backend.service.business.DriverTrackingService;
import com.logistics.backend.service.business.LoadService;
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
@RequestMapping("/loads")
@RequiredArgsConstructor
public class LoadController {

    private final LoadService loadService;
    private final DriverTrackingService driverTrackingService;

    @PreAuthorize("hasAuthority('CUSTOMER')")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LoadResponse createLoad(
            @Valid @RequestBody CreateLoadRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return loadService.createLoad(request, currentUser.getId());
    }

    /** Loads of the signed-in customer. The old {@code customerId} query parameter is ignored. */
    @GetMapping("/my")
    public List<LoadResponse> getMyLoads(@AuthenticationPrincipal UserDetailsImpl currentUser) {
        return loadService.getMyLoads(currentUser.getId());
    }

    @GetMapping("/{id}")
    public LoadResponse getLoadById(@PathVariable Long id) {
        return loadService.getLoadById(id);
    }

    @GetMapping("/{loadId}/tracking")
    @PreAuthorize("hasAuthority('CUSTOMER')")
    public LoadTrackingResponse getLiveTracking(
            @PathVariable Long loadId,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return driverTrackingService.getLatestLocationForLoad(loadId, currentUser.getId());
    }

    /** Open loads, paginated: {@code ?page=0&size=20&sort=pickupTime,asc}. */
    @GetMapping
    public PageResponse<LoadResponse> getOpenLoads(
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return loadService.getOpenLoads(pageable);
    }

    @PutMapping("/{id}")
    public LoadResponse updateLoad(
            @PathVariable Long id,
            @Valid @RequestBody UpdateLoadRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return loadService.updateLoad(id, request, currentUser.getId());
    }

    @PatchMapping("/{id}/cancel")
    public LoadResponse cancelLoad(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return loadService.cancelLoad(id, currentUser.getId());
    }
}

package com.logistics.backend.controller.business;

import com.logistics.backend.payload.request.CreateVehicleRequest;
import com.logistics.backend.payload.request.UpdateVehicleRequest;
import com.logistics.backend.payload.response.VehicleResponse;
import com.logistics.backend.security.service.UserDetailsImpl;
import com.logistics.backend.service.business.VehicleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/vehicles")
@RequiredArgsConstructor
public class VehicleController {

    private final VehicleService vehicleService;

    /** Creates a vehicle for the signed-in driver. Only ADMIN may pass {@code ownerId} for someone else. */
    @PreAuthorize("hasAuthority('ADMIN') or (authentication.principal.driverApproved == true)")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VehicleResponse createVehicle(
            @Valid @RequestBody CreateVehicleRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        Long ownerId = currentUser.isAdmin() && request.getOwnerId() != null
                ? request.getOwnerId()
                : currentUser.getId();
        return vehicleService.createVehicle(request, ownerId);
    }

    /** Vehicles of the signed-in user. The old {@code ownerId} query parameter is only honoured for ADMIN. */
    @GetMapping("/my")
    public List<VehicleResponse> getMyVehicles(
            @RequestParam(required = false) Long ownerId,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        Long effectiveOwnerId = currentUser.isAdmin() && ownerId != null ? ownerId : currentUser.getId();
        return vehicleService.getVehiclesByOwnerId(effectiveOwnerId);
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/{id}")
    public VehicleResponse getVehicleById(@PathVariable Long id) {
        return vehicleService.getVehicleById(id);
    }

    @PreAuthorize("hasAuthority('ADMIN')")
    @GetMapping
    public List<VehicleResponse> getAllVehicles() {
        return vehicleService.getAllVehicles();
    }

    @PreAuthorize("hasAuthority('ADMIN') or (authentication.principal.driverApproved == true)")
    @PutMapping("/{id}")
    public VehicleResponse updateVehicle(
            @PathVariable Long id,
            @Valid @RequestBody UpdateVehicleRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return vehicleService.updateVehicle(id, request, currentUser.getId(), currentUser.isAdmin());
    }

    @PreAuthorize("hasAuthority('ADMIN') or (authentication.principal.driverApproved == true)")
    @PatchMapping("/{id}/deactivate")
    public VehicleResponse deactivateVehicle(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return vehicleService.deactivateVehicle(id, currentUser.getId(), currentUser.isAdmin());
    }

    @PreAuthorize("hasAuthority('ADMIN') or (authentication.principal.driverApproved == true)")
    @PatchMapping("/{id}/activate")
    public VehicleResponse activateVehicle(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return vehicleService.activateVehicle(id, currentUser.getId(), currentUser.isAdmin());
    }
}

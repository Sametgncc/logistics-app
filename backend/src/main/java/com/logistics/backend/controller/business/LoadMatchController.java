package com.logistics.backend.controller.business;

import com.logistics.backend.payload.response.LoadMatchResponse;
import com.logistics.backend.payload.response.MatchDebugResponse;
import com.logistics.backend.security.service.UserDetailsImpl;
import com.logistics.backend.service.business.LoadMatchingService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Match suggestions between loads and route plans.
 * Starting / completing a delivery is done through the transport offer endpoints
 * ({@code PATCH /transport-offers/{offerId}/start-transit}) so that the payment check cannot be skipped.
 */
@RestController
@RequestMapping("/load-matches")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class LoadMatchController {

    private final LoadMatchingService loadMatchingService;

    @PostMapping("/loads/{loadId}/find-route-plans")
    public List<LoadMatchResponse> findSuitableRoutePlansForLoad(
            @PathVariable Long loadId,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        loadMatchingService.requireLoadOwner(loadId, currentUser.getId());
        return loadMatchingService.findSuitableRoutePlansForLoad(loadId);
    }

    @PostMapping("/route-plans/{routePlanId}/find-loads")
    public List<LoadMatchResponse> findSuitableLoadsForRoutePlan(
            @PathVariable Long routePlanId,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        loadMatchingService.requireRoutePlanOwner(routePlanId, currentUser.getId());
        return loadMatchingService.findSuitableLoadsForRoutePlan(routePlanId);
    }

    @GetMapping("/route-plans/{routePlanId}/suitable-loads/preview")
    public List<LoadMatchResponse> previewSuitableLoadsForRoutePlan(
            @PathVariable Long routePlanId,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        loadMatchingService.requireRoutePlanOwner(routePlanId, currentUser.getId());
        return loadMatchingService.previewSuitableLoadsForRoutePlan(routePlanId);
    }

    @GetMapping("/loads/{loadId}")
    public List<LoadMatchResponse> getMatchesByLoadId(
            @PathVariable Long loadId,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        loadMatchingService.requireLoadOwner(loadId, currentUser.getId());
        return loadMatchingService.getMatchesByLoadId(loadId);
    }

    @GetMapping("/loads/{loadId}/accepted")
    public LoadMatchResponse getAcceptedMatchForLoad(
            @PathVariable Long loadId,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return loadMatchingService.getAcceptedMatchForLoad(loadId, currentUser.getId());
    }

    @GetMapping("/route-plans/{routePlanId}")
    public List<LoadMatchResponse> getMatchesByRoutePlanId(
            @PathVariable Long routePlanId,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        loadMatchingService.requireRoutePlanOwner(routePlanId, currentUser.getId());
        return loadMatchingService.getMatchesByRoutePlanId(routePlanId);
    }

    @PatchMapping("/{matchId}/accept")
    public LoadMatchResponse acceptMatch(
            @PathVariable Long matchId,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return loadMatchingService.acceptMatch(matchId, currentUser.getId());
    }

    @PatchMapping("/{matchId}/reject")
    public LoadMatchResponse rejectMatch(
            @PathVariable Long matchId,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return loadMatchingService.rejectMatch(matchId, currentUser.getId());
    }

    @GetMapping("/loads/{loadId}/debug")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<MatchDebugResponse> debugSuitableRoutePlansForLoad(@PathVariable Long loadId) {
        return loadMatchingService.debugSuitableRoutePlansForLoad(loadId);
    }
}

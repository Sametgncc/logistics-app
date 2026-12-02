package com.logistics.backend.controller.business;

import com.logistics.backend.payload.request.CreateDriverDocumentRequest;
import com.logistics.backend.payload.request.RejectDriverDocumentRequest;
import com.logistics.backend.payload.response.DriverDocumentResponse;
import com.logistics.backend.security.service.UserDetailsImpl;
import com.logistics.backend.service.business.DriverDocumentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/driver-documents")
@RequiredArgsConstructor
public class DriverDocumentController {

    private final DriverDocumentService driverDocumentService;

    /** Uploads a document for the signed-in user. Any {@code driverId} in the body is ignored. */
    @PreAuthorize("isAuthenticated()")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DriverDocumentResponse uploadDocument(
            @Valid @RequestBody CreateDriverDocumentRequest request,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return driverDocumentService.uploadDocument(request, currentUser.getId());
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/my")
    public List<DriverDocumentResponse> getMyDocuments(@AuthenticationPrincipal UserDetailsImpl currentUser) {
        return driverDocumentService.getDocumentsByDriverId(currentUser.getId());
    }

    @PreAuthorize("hasAuthority('ADMIN') or #driverId == authentication.principal.id")
    @GetMapping("/driver/{driverId}")
    public List<DriverDocumentResponse> getDocumentsByDriverId(@PathVariable Long driverId) {
        return driverDocumentService.getDocumentsByDriverId(driverId);
    }

    @PreAuthorize("hasAuthority('ADMIN')")
    @GetMapping("/pending")
    public List<DriverDocumentResponse> getPendingDocuments() {
        return driverDocumentService.getPendingDocuments();
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/{documentId}")
    public DriverDocumentResponse getDocumentById(
            @PathVariable Long documentId,
            @AuthenticationPrincipal UserDetailsImpl currentUser
    ) {
        return driverDocumentService.getDocumentById(documentId, currentUser.getId(), currentUser.isAdmin());
    }

    @PreAuthorize("hasAuthority('ADMIN')")
    @PatchMapping("/{documentId}/approve")
    public DriverDocumentResponse approveDocument(@PathVariable Long documentId) {
        return driverDocumentService.approveDocument(documentId);
    }

    @PreAuthorize("hasAuthority('ADMIN')")
    @PatchMapping("/{documentId}/reject")
    public DriverDocumentResponse rejectDocument(
            @PathVariable Long documentId,
            @Valid @RequestBody RejectDriverDocumentRequest request
    ) {
        return driverDocumentService.rejectDocument(documentId, request);
    }
}

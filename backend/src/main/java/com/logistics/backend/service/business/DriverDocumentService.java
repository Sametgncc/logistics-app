package com.logistics.backend.service.business;

import com.logistics.backend.entity.enums.DriverDocumentStatus;
import com.logistics.backend.entity.enums.NotificationType;
import com.logistics.backend.entity.enums.Role;
import com.logistics.backend.entity.user.DriverDocument;
import com.logistics.backend.entity.user.User;
import com.logistics.backend.exception.BadRequestException;
import com.logistics.backend.exception.ForbiddenException;
import com.logistics.backend.exception.ResourceNotFoundException;
import com.logistics.backend.mapper.DriverDocumentMapper;
import com.logistics.backend.payload.request.CreateDriverDocumentRequest;
import com.logistics.backend.payload.request.RejectDriverDocumentRequest;
import com.logistics.backend.payload.response.DriverDocumentResponse;
import com.logistics.backend.repository.business.DriverDocumentRepository;
import com.logistics.backend.repository.user.UserRepository;
import com.logistics.backend.service.user.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class DriverDocumentService {

    private final DriverDocumentRepository driverDocumentRepository;
    private final UserRepository userRepository;
    private final DriverDocumentMapper driverDocumentMapper;
    private final NotificationService notificationService;

    public DriverDocumentResponse uploadDocument(CreateDriverDocumentRequest request, Long driverId) {
        User driver = userRepository.findById(driverId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with id: " + driverId));

        validateDriver(driver);
        validateDocumentDoesNotExist(driverId, request);

        DriverDocument document = DriverDocument.builder()
                .driver(driver)
                .documentType(request.getDocumentType())
                .fileUrl(request.getFileUrl())
                .description(request.getDescription())
                .status(DriverDocumentStatus.PENDING)
                .uploadedAt(LocalDateTime.now())
                .build();

        return driverDocumentMapper.toResponse(driverDocumentRepository.save(document));
    }

    public List<DriverDocumentResponse> getDocumentsByDriverId(Long driverId) {
        userRepository.findById(driverId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with id: " + driverId));

        return driverDocumentRepository.findByDriverId(driverId)
                .stream()
                .map(driverDocumentMapper::toResponse)
                .toList();
    }

    public List<DriverDocumentResponse> getPendingDocuments() {
        return driverDocumentRepository.findByStatus(DriverDocumentStatus.PENDING)
                .stream()
                .map(driverDocumentMapper::toResponse)
                .toList();
    }

    public DriverDocumentResponse approveDocument(Long documentId) {
        DriverDocument document = findDocumentById(documentId);

        if (document.getStatus() == DriverDocumentStatus.APPROVED) {
            throw new BadRequestException("Document is already approved");
        }

        document.setStatus(DriverDocumentStatus.APPROVED);
        document.setRejectionReason(null);
        document.setReviewedAt(LocalDateTime.now());

        DriverDocument savedDocument = driverDocumentRepository.save(document);
        notificationService.createNotification(
                savedDocument.getDriver().getId(),
                NotificationType.DRIVER_DOCUMENT_APPROVED,
                "Document approved",
                "Your driver document was approved.",
                "DRIVER_DOCUMENT",
                savedDocument.getId()
        );

        return driverDocumentMapper.toResponse(savedDocument);
    }

    public DriverDocumentResponse rejectDocument(Long documentId, RejectDriverDocumentRequest request) {
        DriverDocument document = findDocumentById(documentId);

        if (document.getStatus() == DriverDocumentStatus.REJECTED) {
            throw new BadRequestException("Document is already rejected");
        }

        document.setStatus(DriverDocumentStatus.REJECTED);
        document.setRejectionReason(request.getRejectionReason());
        document.setReviewedAt(LocalDateTime.now());

        DriverDocument savedDocument = driverDocumentRepository.save(document);
        notificationService.createNotification(
                savedDocument.getDriver().getId(),
                NotificationType.DRIVER_DOCUMENT_REJECTED,
                "Document rejected",
                "Your driver document was rejected.",
                "DRIVER_DOCUMENT",
                savedDocument.getId()
        );

        return driverDocumentMapper.toResponse(savedDocument);
    }

    public DriverDocumentResponse getDocumentById(Long documentId, Long userId, boolean admin) {
        DriverDocument document = findDocumentById(documentId);
        if (!admin && !document.getDriver().getId().equals(userId)) {
            throw new ForbiddenException("You can only view your own documents");
        }
        return driverDocumentMapper.toResponse(document);
    }

    private DriverDocument findDocumentById(Long documentId) {
        return driverDocumentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found with id: " + documentId));
    }

    private void validateDriver(User driver) {
        if (Boolean.FALSE.equals(driver.getEnabled())) {
            throw new BadRequestException("Driver account is disabled");
        }
    }

    private void validateDocumentDoesNotExist(Long driverId, CreateDriverDocumentRequest request) {
        boolean exists = driverDocumentRepository.existsByDriverIdAndDocumentType(
                driverId,
                request.getDocumentType()
        );

        if (exists) {
            throw new BadRequestException("This document type has already been uploaded by this driver");
        }
    }
}

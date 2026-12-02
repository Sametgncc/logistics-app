package com.logistics.backend.service.business;

import com.logistics.backend.entity.business.Load;
import com.logistics.backend.entity.business.LoadMatch;
import com.logistics.backend.entity.business.Payment;
import com.logistics.backend.entity.business.RoutePlan;
import com.logistics.backend.entity.business.TransportOffer;
import com.logistics.backend.entity.enums.LoadStatus;
import com.logistics.backend.entity.enums.MatchStatus;
import com.logistics.backend.entity.enums.NotificationType;
import com.logistics.backend.entity.enums.OfferDirection;
import com.logistics.backend.entity.enums.OfferStatus;
import com.logistics.backend.entity.enums.PaymentStatus;
import com.logistics.backend.entity.enums.Role;
import com.logistics.backend.entity.enums.RoutePlanStatus;
import com.logistics.backend.entity.user.User;
import com.logistics.backend.exception.BadRequestException;
import com.logistics.backend.exception.ForbiddenException;
import com.logistics.backend.exception.ResourceNotFoundException;
import com.logistics.backend.mapper.TransportOfferMapper;
import com.logistics.backend.payload.request.CreateTransportOfferRequest;
import com.logistics.backend.payload.request.CounterTransportOfferRequest;
import com.logistics.backend.payload.response.TransportOfferResponse;
import com.logistics.backend.repository.business.LoadRepository;
import com.logistics.backend.repository.business.LoadMatchRepository;
import com.logistics.backend.repository.business.PaymentRepository;
import com.logistics.backend.repository.business.RoutePlanRepository;
import com.logistics.backend.repository.business.TransportOfferRepository;
import com.logistics.backend.repository.user.UserRepository;
import com.logistics.backend.service.user.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class TransportOfferService {

    private final TransportOfferRepository transportOfferRepository;
    private final LoadMatchRepository loadMatchRepository;
    private final PaymentRepository paymentRepository;
    private final LoadRepository loadRepository;
    private final RoutePlanRepository routePlanRepository;
    private final UserRepository userRepository;
    private final TransportOfferMapper transportOfferMapper;
    private final LoadMatchingService loadMatchingService;
    private final NotificationService notificationService;

    @Transactional
    public TransportOfferResponse createOffer(CreateTransportOfferRequest request, Long offeredById) {
        Load load = loadRepository.findById(request.getLoadId())
                .orElseThrow(() -> new ResourceNotFoundException("Load not found with id: " + request.getLoadId()));

        RoutePlan routePlan = routePlanRepository.findById(request.getRoutePlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Route plan not found with id: " + request.getRoutePlanId()));

        User offeredBy = userRepository.findById(offeredById)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + offeredById));

        validateLoadAndRoutePlan(load, routePlan);
        validateOfferDirection(request.getDirection(), offeredBy, load, routePlan);
        validateNoPendingOfferExists(load.getId(), routePlan.getId());

        TransportOffer offer = TransportOffer.builder()
                .load(load)
                .routePlan(routePlan)
                .driver(routePlan.getDriver())
                .customer(load.getCustomer())
                .offeredBy(offeredBy)
                .direction(request.getDirection())
                .price(request.getPrice())
                .message(request.getMessage())
                .status(OfferStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();

        TransportOffer savedOffer = transportOfferRepository.save(offer);
        notifyOfferRecipient(savedOffer);

        return transportOfferMapper.toResponse(savedOffer);
    }

    @Transactional
    public TransportOfferResponse counterOffer(Long offerId, CounterTransportOfferRequest request, Long offeredById) {
        TransportOffer originalOffer = findOfferById(offerId);

        if (originalOffer.getStatus() != OfferStatus.PENDING) {
            throw new BadRequestException("Only PENDING offers can be countered");
        }

        User offeredBy = userRepository.findById(offeredById)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + offeredById));

        if (originalOffer.getOfferedBy().getId().equals(offeredBy.getId())) {
            throw new BadRequestException("Offer owner cannot counter their own offer");
        }

        if (!isOfferParticipant(originalOffer, offeredBy.getId())) {
            throw new BadRequestException("Only offer participants can create counter offers");
        }

        Load load = originalOffer.getLoad();
        RoutePlan routePlan = originalOffer.getRoutePlan();
        OfferDirection counterDirection = resolveOfferDirection(offeredBy, originalOffer);

        validateLoadAndRoutePlan(load, routePlan);
        validateOfferDirection(counterDirection, offeredBy, load, routePlan);

        originalOffer.setStatus(OfferStatus.COUNTERED);
        originalOffer.setRespondedAt(LocalDateTime.now());
        transportOfferRepository.save(originalOffer);

        TransportOffer counterOffer = TransportOffer.builder()
                .load(load)
                .routePlan(routePlan)
                .driver(originalOffer.getDriver())
                .customer(originalOffer.getCustomer())
                .offeredBy(offeredBy)
                .direction(counterDirection)
                .price(request.getPrice())
                .message(request.getMessage())
                .status(OfferStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();

        TransportOffer savedOffer = transportOfferRepository.save(counterOffer);
        notifyOfferRecipient(savedOffer, NotificationType.TRANSPORT_OFFER_COUNTERED, "Counter offer received", "You received a counter offer.");

        return transportOfferMapper.toResponse(savedOffer);
    }

    /** The load owner sees every offer on the load; anyone else only sees the offers they take part in. */
    public List<TransportOfferResponse> getOffersByLoadId(Long loadId, Long userId) {
        Load load = loadRepository.findById(loadId)
                .orElseThrow(() -> new ResourceNotFoundException("Load not found with id: " + loadId));
        boolean isOwner = load.getCustomer().getId().equals(userId);

        return transportOfferRepository.findByLoadId(loadId)
                .stream()
                .filter(offer -> isOwner || isOfferParticipant(offer, userId))
                .map(transportOfferMapper::toResponse)
                .toList();
    }

    /** The route plan's driver sees every offer on it; anyone else only sees the offers they take part in. */
    public List<TransportOfferResponse> getOffersByRoutePlanId(Long routePlanId, Long userId) {
        RoutePlan routePlan = routePlanRepository.findById(routePlanId)
                .orElseThrow(() -> new ResourceNotFoundException("Route plan not found with id: " + routePlanId));
        boolean isOwner = routePlan.getDriver().getId().equals(userId);

        return transportOfferRepository.findByRoutePlanId(routePlanId)
                .stream()
                .filter(offer -> isOwner || isOfferParticipant(offer, userId))
                .map(transportOfferMapper::toResponse)
                .toList();
    }

    public TransportOfferResponse getOfferById(Long offerId, Long userId) {
        TransportOffer offer = findOfferById(offerId);
        requireParticipant(offer, userId);
        return transportOfferMapper.toResponse(offer);
    }

    public List<TransportOfferResponse> getOffersByDriverId(Long driverId) {
        userRepository.findById(driverId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with id: " + driverId));

        return transportOfferRepository.findByDriverId(driverId)
                .stream()
                .map(transportOfferMapper::toResponse)
                .toList();
    }

    public List<TransportOfferResponse> getOffersByCustomerId(Long customerId) {
        userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + customerId));

        return transportOfferRepository.findByCustomerId(customerId)
                .stream()
                .map(transportOfferMapper::toResponse)
                .toList();
    }

    private void validateLoadAndRoutePlan(Load load, RoutePlan routePlan) {
        if (load.getStatus() != LoadStatus.OPEN) {
            throw new BadRequestException("Only OPEN loads can receive offers");
        }

        if (routePlan.getStatus() != RoutePlanStatus.OPEN) {
            throw new BadRequestException("Only OPEN route plans can be used for offers");
        }

        if (routePlan.getAvailableCapacityKg().compareTo(load.getWeightKg()) < 0 ||
                routePlan.getAvailableCapacityVolumeM3().compareTo(load.getVolumeM3()) < 0) {
            throw new BadRequestException("Route plan capacity is not enough for this load");
        }
    }

    private void validateOfferDirection(
            OfferDirection direction,
            User offeredBy,
            Load load,
            RoutePlan routePlan
    ) {
        if (offeredBy.getRole() == null || offeredBy.getRole().getRole() == null) {
            throw new BadRequestException("Offer owner role information is missing");
        }

        if (direction == OfferDirection.DRIVER_TO_CUSTOMER) {
            // DEĞİŞEN KISIM: Veritabanında rolü DRIVER olanlar VEYA driverApproved onayı almış olanlar bu işlemi yapabilsin
            boolean isDriver = (offeredBy.getRole().getRole() == Role.DRIVER) || Boolean.TRUE.equals(offeredBy.getDriverApproved());

            if (!isDriver) {
                throw new BadRequestException("Only DRIVER can create DRIVER_TO_CUSTOMER offers");
            }

            if (!routePlan.getDriver().getId().equals(offeredBy.getId())) {
                throw new BadRequestException("Driver can only offer with own route plan");
            }
        }

        if (direction == OfferDirection.CUSTOMER_TO_DRIVER) {
            // Not: İleride müşteri tarafında benzer bir sorun yaşarsan burayı da
            // offeredBy.getRole().getRole() != Role.CUSTOMER yerine uygulamanın mantığına göre esnetebilirsin.
            if (offeredBy.getRole().getRole() != Role.CUSTOMER) {
                throw new BadRequestException("Only CUSTOMER can create CUSTOMER_TO_DRIVER offers");
            }

            if (!load.getCustomer().getId().equals(offeredBy.getId())) {
                throw new BadRequestException("Customer can only offer with own load");
            }
        }
    }

    private void validateNoPendingOfferExists(Long loadId, Long routePlanId) {
        boolean exists = transportOfferRepository.existsByLoadIdAndRoutePlanIdAndStatus(
                loadId,
                routePlanId,
                OfferStatus.PENDING
        );

        if (exists) {
            throw new BadRequestException("There is already a pending offer for this load and route plan");
        }
    }

    private boolean isOfferParticipant(TransportOffer offer, Long userId) {
        return offer.getDriver().getId().equals(userId) || offer.getCustomer().getId().equals(userId);
    }

    private OfferDirection resolveOfferDirection(User offeredBy, TransportOffer originalOffer) {
        if (originalOffer.getDriver().getId().equals(offeredBy.getId())) {
            return OfferDirection.DRIVER_TO_CUSTOMER;
        }

        if (originalOffer.getCustomer().getId().equals(offeredBy.getId())) {
            return OfferDirection.CUSTOMER_TO_DRIVER;
        }

        throw new BadRequestException("Only offer participants can create counter offers");
    }

    @Transactional
    public TransportOfferResponse acceptOffer(Long offerId, Long userId) {
        TransportOffer offer = findOfferById(offerId);
        requireRecipient(offer, userId);

        if (offer.getStatus() != OfferStatus.PENDING) {
            throw new BadRequestException("Only PENDING offers can be accepted");
        }

        // Load / route plan may have changed since the offer was made (another offer accepted, capacity used...).
        validateLoadAndRoutePlan(offer.getLoad(), offer.getRoutePlan());

        offer.setStatus(OfferStatus.ACCEPTED);
        offer.setRespondedAt(LocalDateTime.now());

        offer.getLoad().setStatus(LoadStatus.MATCHED);

        RoutePlan routePlan = offer.getRoutePlan();
        routePlan.setAvailableCapacityKg(routePlan.getAvailableCapacityKg().subtract(offer.getLoad().getWeightKg()));
        routePlan.setAvailableCapacityVolumeM3(routePlan.getAvailableCapacityVolumeM3().subtract(offer.getLoad().getVolumeM3()));

        // Eğer kapasite sıfırlandıysa rota planını FULL yap
        if (routePlan.getAvailableCapacityKg().compareTo(BigDecimal.ZERO) <= 0 ||
                routePlan.getAvailableCapacityVolumeM3().compareTo(BigDecimal.ZERO) <= 0) {
            routePlan.setStatus(RoutePlanStatus.FULL);
        }

        acceptMatchingLoadMatch(offer);

        rejectOtherPendingOffersForSameLoad(
                offer.getLoad().getId(),
                offer.getId()
        );

        TransportOffer savedOffer = transportOfferRepository.save(offer);
        notifyOfferOwner(savedOffer, NotificationType.TRANSPORT_OFFER_ACCEPTED, "Offer accepted", "Your transport offer was accepted.");

        return transportOfferMapper.toResponse(savedOffer);
    }

    private void acceptMatchingLoadMatch(TransportOffer offer) {
        loadMatchRepository.findByLoadIdAndRoutePlanId(
                        offer.getLoad().getId(),
                        offer.getRoutePlan().getId()
                )
                .ifPresent(match -> {
                    match.setStatus(MatchStatus.ACCEPTED);
                    loadMatchRepository.save(match);
                });
    }

    @Transactional
    public TransportOfferResponse startTransit(Long offerId, Long driverId) {
        TransportOffer offer = getAcceptedOfferOwnedByDriver(offerId, driverId);
        requirePaidPayment(offer.getId());
        Long matchId = getAcceptedMatchIdForOffer(offer);

        loadMatchingService.startTransit(matchId, driverId);
        offer.setStatus(OfferStatus.IN_TRANSIT);
        transportOfferRepository.save(offer);
        return transportOfferMapper.toResponse(offer);
    }

    @Transactional
    public TransportOfferResponse completeDelivery(Long offerId, Long driverId) {
        TransportOffer offer = getAcceptedOfferOwnedByDriver(offerId, driverId);
        Long matchId = getAcceptedMatchIdForOffer(offer);

        loadMatchingService.completeDelivery(matchId, driverId);
        offer.setStatus(OfferStatus.COMPLETED);

        // Customer has paid; after delivery the amount waits to be settled to the driver.
        paymentRepository.findByTransportOfferId(offer.getId())
                .filter(payment -> payment.getStatus() == PaymentStatus.PAID)
                .ifPresent(payment -> {
                    payment.setStatus(PaymentStatus.SETTLEMENT_PENDING);
                    paymentRepository.save(payment);
                });
        transportOfferRepository.save(offer);
        return transportOfferMapper.toResponse(offer);
    }

    @Transactional
    public TransportOfferResponse rejectOffer(Long offerId, Long userId) {
        TransportOffer offer = findOfferById(offerId);
        requireRecipient(offer, userId);

        if (offer.getStatus() != OfferStatus.PENDING) {
            throw new BadRequestException("Only PENDING offers can be rejected");
        }

        offer.setStatus(OfferStatus.REJECTED);
        offer.setRespondedAt(LocalDateTime.now());

        TransportOffer savedOffer = transportOfferRepository.save(offer);
        notifyOfferOwner(savedOffer, NotificationType.TRANSPORT_OFFER_REJECTED, "Offer rejected", "Your transport offer was rejected.");

        return transportOfferMapper.toResponse(savedOffer);
    }

    @Transactional
    public TransportOfferResponse cancelOffer(Long offerId, Long userId) {
        TransportOffer offer = findOfferById(offerId);

        if (!offer.getOfferedBy().getId().equals(userId)) {
            throw new ForbiddenException("Only the user who made this offer can cancel it");
        }

        if (offer.getStatus() != OfferStatus.PENDING) {
            throw new BadRequestException("Only PENDING offers can be cancelled");
        }

        offer.setStatus(OfferStatus.CANCELLED);
        offer.setRespondedAt(LocalDateTime.now());

        TransportOffer savedOffer = transportOfferRepository.save(offer);
        notifyOfferCounterparty(savedOffer, NotificationType.TRANSPORT_OFFER_CANCELLED, "Offer cancelled", "A transport offer was cancelled.");

        return transportOfferMapper.toResponse(savedOffer);
    }

    private void requireParticipant(TransportOffer offer, Long userId) {
        if (!isOfferParticipant(offer, userId)) {
            throw new ForbiddenException("You are not a participant of this offer");
        }
    }

    /** Accept / reject is done by the side that received the offer, never by the side that made it. */
    private void requireRecipient(TransportOffer offer, Long userId) {
        requireParticipant(offer, userId);
        if (offer.getOfferedBy().getId().equals(userId)) {
            throw new ForbiddenException("You cannot respond to your own offer");
        }
    }

    private TransportOffer findOfferById(Long offerId) {
        return transportOfferRepository.findById(offerId)
                .orElseThrow(() -> new ResourceNotFoundException("Offer not found with id: " + offerId));
    }

    private TransportOffer getAcceptedOfferOwnedByDriver(Long offerId, Long driverId) {
        TransportOffer offer = findOfferById(offerId);

        if (offer.getStatus() != OfferStatus.ACCEPTED && offer.getStatus() != OfferStatus.IN_TRANSIT) {
            throw new BadRequestException("Bu işlem için teklifin ACCEPTED (Kabul Edilmiş) veya IN_TRANSIT (Yolda) olması gerekir.");
        }

        if (!offer.getDriver().getId().equals(driverId)) {
            throw new ForbiddenException("Only the accepted offer's driver can update delivery status");
        }

        return offer;
    }

    private Long getAcceptedMatchIdForOffer(TransportOffer offer) {
        return loadMatchRepository.findByLoadIdAndRoutePlanId(
                        offer.getLoad().getId(),
                        offer.getRoutePlan().getId()
                )
                .filter(match -> match.getStatus() == MatchStatus.ACCEPTED)
                .map(LoadMatch::getId)
                .orElseThrow(() -> new BadRequestException("Accepted offer does not have an active load match"));
    }

    private void requirePaidPayment(Long offerId) {
        Payment payment = paymentRepository.findByTransportOfferId(offerId)
                .orElseThrow(() -> new BadRequestException("Bu teklif için henüz ödeme işlemi başlatılmamış."));

        if (payment.getStatus() != PaymentStatus.PAID) {
            throw new BadRequestException("Müşteri ödemeyi tamamlamadan sürüşü başlatamazsınız.");
        }
    }

    private void rejectOtherPendingOffersForSameLoad(Long loadId, Long acceptedOfferId) {
        List<TransportOffer> pendingOffers = transportOfferRepository.findByLoadId(loadId)
                .stream()
                .filter(offer -> offer.getStatus() == OfferStatus.PENDING)
                .filter(offer -> !offer.getId().equals(acceptedOfferId))
                .toList();

        pendingOffers.forEach(offer -> {
            offer.setStatus(OfferStatus.REJECTED);
            offer.setRespondedAt(LocalDateTime.now());
        });

        transportOfferRepository.saveAll(pendingOffers);
    }

    private void notifyOfferRecipient(TransportOffer offer) {
        notifyOfferRecipient(
                offer,
                NotificationType.TRANSPORT_OFFER_CREATED,
                "New transport offer",
                "You received a new transport offer."
        );
    }

    private void notifyOfferRecipient(
            TransportOffer offer,
            NotificationType type,
            String title,
            String message
    ) {
        User recipient = offer.getDirection() == OfferDirection.CUSTOMER_TO_DRIVER
                ? offer.getDriver()
                : offer.getCustomer();

        notificationService.createNotification(
                recipient.getId(),
                type,
                title,
                message,
                "TRANSPORT_OFFER",
                offer.getId()
        );
    }

    private void notifyOfferOwner(
            TransportOffer offer,
            NotificationType type,
            String title,
            String message
    ) {
        notificationService.createNotification(
                offer.getOfferedBy().getId(),
                type,
                title,
                message,
                "TRANSPORT_OFFER",
                offer.getId()
        );
    }

    private void notifyOfferCounterparty(
            TransportOffer offer,
            NotificationType type,
            String title,
            String message
    ) {
        User counterparty = offer.getOfferedBy().getId().equals(offer.getDriver().getId())
                ? offer.getCustomer()
                : offer.getDriver();

        notificationService.createNotification(
                counterparty.getId(),
                type,
                title,
                message,
                "TRANSPORT_OFFER",
                offer.getId()
        );
    }

    public List<TransportOfferResponse> getRecentAcceptedOffersAsCustomer(Long customerId) {
        List<OfferStatus> activeStatuses = List.of(
                OfferStatus.ACCEPTED,
                OfferStatus.IN_TRANSIT,
                OfferStatus.COMPLETED
        );
        return transportOfferRepository.findByCustomerIdAndStatusInOrderByRespondedAtDesc(customerId, activeStatuses)
                .stream()
                .map(transportOfferMapper::toResponse)
                .toList();
    }

    public List<TransportOfferResponse> getRecentAcceptedOffersAsDriver(Long driverId) {
        List<OfferStatus> activeStatuses = List.of(
                OfferStatus.ACCEPTED,
                OfferStatus.IN_TRANSIT,
                OfferStatus.COMPLETED
        );
        return transportOfferRepository.findByDriverIdAndStatusInOrderByRespondedAtDesc(driverId, activeStatuses)
                .stream()
                .map(transportOfferMapper::toResponse)
                .toList();
    }
}

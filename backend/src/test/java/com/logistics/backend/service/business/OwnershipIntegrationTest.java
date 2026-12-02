package com.logistics.backend.service.business;

import com.logistics.backend.entity.business.Load;
import com.logistics.backend.entity.business.RoutePlan;
import com.logistics.backend.entity.business.TransportOffer;
import com.logistics.backend.entity.business.Vehicle;
import com.logistics.backend.entity.enums.LoadStatus;
import com.logistics.backend.entity.enums.OfferDirection;
import com.logistics.backend.entity.enums.OfferStatus;
import com.logistics.backend.entity.enums.RoutePlanStatus;
import com.logistics.backend.entity.enums.VehicleType;
import com.logistics.backend.entity.user.User;
import com.logistics.backend.repository.business.LoadMatchRepository;
import com.logistics.backend.repository.business.LoadRepository;
import com.logistics.backend.repository.business.RoutePlanRepository;
import com.logistics.backend.repository.business.TransportOfferRepository;
import com.logistics.backend.repository.business.VehicleRepository;
import com.logistics.backend.repository.user.NotificationRepository;
import com.logistics.backend.repository.user.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@ActiveProfiles("test")
class OwnershipIntegrationTest {

    @Autowired private TransportOfferService transportOfferService;
    @Autowired private LoadService loadService;
    @Autowired private RoutePlanService routePlanService;
    @Autowired private VehicleService vehicleService;
    @Autowired private UserRepository userRepository;
    @Autowired private VehicleRepository vehicleRepository;
    @Autowired private RoutePlanRepository routePlanRepository;
    @Autowired private LoadRepository loadRepository;
    @Autowired private LoadMatchRepository loadMatchRepository;
    @Autowired private TransportOfferRepository transportOfferRepository;
    @Autowired private NotificationRepository notificationRepository;

    @AfterEach
    void cleanUp() {
        notificationRepository.deleteAll();
        transportOfferRepository.deleteAll();
        loadMatchRepository.deleteAll();
        routePlanRepository.deleteAll();
        vehicleRepository.deleteAll();
        loadRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void onlyTheReceivingSideCanAcceptAnOffer() {
        Fixture f = fixture();
        TransportOffer offer = driverOffer(f);

        assertThrows(AccessDeniedException.class, () -> transportOfferService.acceptOffer(offer.getId(), f.driver.getId()));
        assertThrows(AccessDeniedException.class, () -> transportOfferService.acceptOffer(offer.getId(), f.outsider.getId()));

        transportOfferService.acceptOffer(offer.getId(), f.customer.getId());
        assertEquals(OfferStatus.ACCEPTED, transportOfferRepository.findById(offer.getId()).orElseThrow().getStatus());
        assertEquals(LoadStatus.MATCHED, loadRepository.findById(f.load.getId()).orElseThrow().getStatus());
    }

    @Test
    void onlyTheReceivingSideCanRejectAndOnlyTheMakerCanCancel() {
        Fixture f = fixture();
        TransportOffer offer = driverOffer(f);

        assertThrows(AccessDeniedException.class, () -> transportOfferService.rejectOffer(offer.getId(), f.outsider.getId()));
        assertThrows(AccessDeniedException.class, () -> transportOfferService.cancelOffer(offer.getId(), f.customer.getId()));
        assertThrows(AccessDeniedException.class, () -> transportOfferService.cancelOffer(offer.getId(), f.outsider.getId()));

        transportOfferService.cancelOffer(offer.getId(), f.driver.getId());
        assertEquals(OfferStatus.CANCELLED, transportOfferRepository.findById(offer.getId()).orElseThrow().getStatus());
    }

    @Test
    void outsidersOnlySeeTheirOwnOffersOnALoad() {
        Fixture f = fixture();
        driverOffer(f);

        assertEquals(1, transportOfferService.getOffersByLoadId(f.load.getId(), f.customer.getId()).size());
        assertEquals(1, transportOfferService.getOffersByLoadId(f.load.getId(), f.driver.getId()).size());
        assertTrue(transportOfferService.getOffersByLoadId(f.load.getId(), f.outsider.getId()).isEmpty());
    }

    @Test
    void onlyOwnersCanChangeLoadsRoutePlansAndVehicles() {
        Fixture f = fixture();

        assertThrows(AccessDeniedException.class, () -> loadService.cancelLoad(f.load.getId(), f.outsider.getId()));
        assertThrows(AccessDeniedException.class, () -> routePlanService.cancelRoutePlan(f.routePlan.getId(), f.outsider.getId()));
        assertThrows(AccessDeniedException.class, () -> vehicleService.deactivateVehicle(f.vehicle.getId(), f.outsider.getId(), false));

        loadService.cancelLoad(f.load.getId(), f.customer.getId());
        routePlanService.cancelRoutePlan(f.routePlan.getId(), f.driver.getId());
        vehicleService.deactivateVehicle(f.vehicle.getId(), f.driver.getId(), false);

        assertEquals(LoadStatus.CANCELLED, loadRepository.findById(f.load.getId()).orElseThrow().getStatus());
        assertEquals(RoutePlanStatus.CANCELLED, routePlanRepository.findById(f.routePlan.getId()).orElseThrow().getStatus());
    }

    private TransportOffer driverOffer(Fixture f) {
        return transportOfferRepository.save(TransportOffer.builder()
                .load(f.load)
                .routePlan(f.routePlan)
                .driver(f.driver)
                .customer(f.customer)
                .offeredBy(f.driver)
                .direction(OfferDirection.DRIVER_TO_CUSTOMER)
                .price(BigDecimal.valueOf(1_000))
                .status(OfferStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build());
    }

    private Fixture fixture() {
        User customer = userRepository.save(user("own-customer@example.com"));
        User driver = userRepository.save(user("own-driver@example.com"));
        User outsider = userRepository.save(user("own-outsider@example.com"));
        Vehicle vehicle = vehicleRepository.save(Vehicle.builder()
                .owner(driver)
                .plateNumber("34-OWN-01")
                .vehicleType(VehicleType.TRUCK)
                .capacityKg(BigDecimal.valueOf(1_000))
                .capacityVolumeM3(BigDecimal.valueOf(100))
                .active(true)
                .build());
        LocalDateTime departure = LocalDateTime.now().plusDays(1);
        RoutePlan routePlan = routePlanRepository.save(RoutePlan.builder()
                .driver(driver)
                .vehicle(vehicle)
                .originCity("Istanbul")
                .originLat(BigDecimal.valueOf(41.0082))
                .originLng(BigDecimal.valueOf(28.9784))
                .destinationCity("Ankara")
                .destinationLat(BigDecimal.valueOf(39.9334))
                .destinationLng(BigDecimal.valueOf(32.8597))
                .departureTime(departure)
                .estimatedArrivalTime(departure.plusHours(6))
                .availableCapacityKg(BigDecimal.valueOf(500))
                .availableCapacityVolumeM3(BigDecimal.valueOf(50))
                .status(RoutePlanStatus.OPEN)
                .build());
        Load load = loadRepository.save(Load.builder()
                .customer(customer)
                .pickupCity("Istanbul")
                .pickupLat(BigDecimal.valueOf(41.0082))
                .pickupLng(BigDecimal.valueOf(28.9784))
                .deliveryCity("Ankara")
                .deliveryLat(BigDecimal.valueOf(39.9334))
                .deliveryLng(BigDecimal.valueOf(32.8597))
                .weightKg(BigDecimal.valueOf(100))
                .volumeM3(BigDecimal.valueOf(10))
                .pickupTime(departure)
                .status(LoadStatus.OPEN)
                .createdAt(LocalDateTime.now())
                .build());
        return new Fixture(customer, driver, outsider, vehicle, routePlan, load);
    }

    private User user(String email) {
        return User.builder().name("Test").lastName("User").email(email).enabled(true).build();
    }

    private record Fixture(User customer, User driver, User outsider, Vehicle vehicle, RoutePlan routePlan, Load load) {
    }
}

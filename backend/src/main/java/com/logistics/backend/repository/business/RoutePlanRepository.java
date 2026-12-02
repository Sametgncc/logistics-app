package com.logistics.backend.repository.business;

import com.logistics.backend.entity.business.RoutePlan;
import com.logistics.backend.entity.enums.RoutePlanStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface RoutePlanRepository extends JpaRepository<RoutePlan, Long> {

    List<RoutePlan> findByDriverId(Long driverId);

    List<RoutePlan> findByStatus(RoutePlanStatus status);

    Page<RoutePlan> findByStatus(RoutePlanStatus status, Pageable pageable);

    long countByStatus(RoutePlanStatus status);

    List<RoutePlan> findByDriverIdAndStatus(Long driverId, RoutePlanStatus status);
}

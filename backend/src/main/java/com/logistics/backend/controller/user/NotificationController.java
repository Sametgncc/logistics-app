package com.logistics.backend.controller.user;

import com.logistics.backend.payload.response.NotificationResponse;
import com.logistics.backend.payload.response.PageResponse;
import com.logistics.backend.security.service.UserDetailsImpl;
import com.logistics.backend.service.user.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    /** Paginated, newest first: {@code ?page=0&size=20}. */
    @GetMapping("/my")
    public PageResponse<NotificationResponse> getMyNotifications(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return notificationService.getMyNotifications(userDetails.getId(), pageable);
    }

    @GetMapping("/unread-count")
    public Map<String, Long> getUnreadCount(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return Map.of("unreadCount", notificationService.getUnreadCount(userDetails.getId()));
    }

    @PatchMapping("/{notificationId}/read")
    public NotificationResponse markAsRead(
            @PathVariable Long notificationId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
    ) {
        return notificationService.markAsRead(notificationId, userDetails.getId());
    }

    @PatchMapping("/read-all")
    public Map<String, Integer> markAllAsRead(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return Map.of("updated", notificationService.markAllAsRead(userDetails.getId()));
    }
}

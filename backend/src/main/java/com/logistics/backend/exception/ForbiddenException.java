package com.logistics.backend.exception;

import org.springframework.security.access.AccessDeniedException;

/** Thrown when the authenticated user is not allowed to touch a resource (e.g. not its owner). Mapped to 403. */
public class ForbiddenException extends AccessDeniedException {
    public ForbiddenException(String message) {
        super(message);
    }
}

package com.pulsarkids.api.common.aop;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * An address of the owner's admin panel: the request must carry the admin key (`x-admin-key`), or it is refused with
 * `admin_not_configured` / `invalid_admin_key` before the handler runs (`aspect/AdminOnlyAspect`, which asks
 * `Requests.requireAdmin`). On a controller it guards every handler of the class; on a handler, that one.
 */
@Documented
@Retention(RetentionPolicy.RUNTIME)
@Target({ElementType.TYPE, ElementType.METHOD})
public @interface AdminOnly {}

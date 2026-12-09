package com.pulsarkids.api.aspect;

import com.pulsarkids.api.http.Requests;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/** The owner's key on every handler marked {@link com.pulsarkids.api.common.aop.AdminOnly}, checked before it runs. */
@Aspect
@Component
public class AdminOnlyAspect {

  private static final String HANDLER = "(@annotation(org.springframework.web.bind.annotation.GetMapping)"
      + " || @annotation(org.springframework.web.bind.annotation.PostMapping) || @annotation(org.springframework.web.bind.annotation.PutMapping)"
      + " || @annotation(org.springframework.web.bind.annotation.DeleteMapping) || @annotation(org.springframework.web.bind.annotation.PatchMapping)"
      + " || @annotation(org.springframework.web.bind.annotation.RequestMapping))";
  private static final String MARKED = "(@within(com.pulsarkids.api.common.aop.AdminOnly) || @annotation(com.pulsarkids.api.common.aop.AdminOnly))";

  @Before(HANDLER + " && " + MARKED)
  public void requireAdmin() {
    Requests.requireAdmin(((ServletRequestAttributes) RequestContextHolder.currentRequestAttributes()).getRequest());
  }
}

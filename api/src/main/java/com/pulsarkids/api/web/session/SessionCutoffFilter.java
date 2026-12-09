package com.pulsarkids.api.web.session;
import com.pulsarkids.api.http.Requests;

import com.pulsarkids.api.common.security.Auth;
import com.pulsarkids.api.http.Headers;
import com.pulsarkids.api.service.child.GameSessionService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * «Вийти на всіх пристроях»: a request whose session token was issued before the family signed out everywhere is
 * marked (`Auth.ENDED`), and `Requests.user` then sees no session in it — answered 401 like any ended session, so
 * the device goes back to its login page (`GameSessionService.endAllSessions`).
 */
@Component
@RequiredArgsConstructor
public class SessionCutoffFilter extends OncePerRequestFilter {
  private final GameSessionService sessions;

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
    String header = request.getHeader(Headers.AUTHORIZATION);
    Auth.User user = Auth.userOf(header);
    if (user != null && sessions.isEnded((int) user.id(), Auth.issuedAtOf(header))) request.setAttribute(Auth.ENDED, Boolean.TRUE);
    chain.doFilter(request, response);
  }
}

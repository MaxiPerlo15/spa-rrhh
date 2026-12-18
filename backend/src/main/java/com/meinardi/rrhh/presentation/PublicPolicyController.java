package com.meinardi.rrhh.presentation;

import com.meinardi.rrhh.application.PublicRequestPolicyDecision;
import com.meinardi.rrhh.application.PublicRequestPolicyService;
import com.meinardi.rrhh.infrastructure.AuditRequestContextResolver;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/public/policy")
public class PublicPolicyController {
  private final PublicRequestPolicyService policyService;

  public PublicPolicyController(PublicRequestPolicyService policyService) {
    this.policyService = policyService;
  }

  @PostMapping
  public ResponseEntity<?> evaluate(
      @Valid @RequestBody PolicyRequest request, HttpServletRequest servletRequest) {
    var context = AuditRequestContextResolver.resolve(servletRequest);
    PublicRequestPolicyDecision decision =
        policyService.evaluate(request.action(), request.captchaToken(), context.ip());
    if (decision.allowed()) return ResponseEntity.noContent().build();

    var builder = ResponseEntity.status(decision.status());
    if (decision.retryAfterSeconds() != null) {
      builder.header("Retry-After", String.valueOf(decision.retryAfterSeconds()));
    }
    return builder.body(Map.of("error", decision.message()));
  }

  public record PolicyRequest(
      @NotBlank String action, String captchaToken) {}
}

package com.meinardi.rrhh.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PublicRequestPolicyServiceTest {

  private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-09-05T12:00:00Z"), ZoneOffset.UTC);

  @Mock private PublicRequestCaptchaVerifier captchaVerifier;

  @Test
  void allowsConfiguredApplicationPolicyAfterCaptchaPasses() {
    when(captchaVerifier.verify("captcha-ok", "203.0.113.10", "application_form")).thenReturn(true);
    PublicRequestPolicyService service = new PublicRequestPolicyService(captchaVerifier, CLOCK);

    PublicRequestPolicyDecision decision =
        service.evaluate("application_form", "captcha-ok", "203.0.113.10");

    assertThat(decision.allowed()).isTrue();
    verify(captchaVerifier).verify("captcha-ok", "203.0.113.10", "application_form");
  }

  @Test
  void rejectsCaptchaBeforeApplicationIsAllowed() {
    when(captchaVerifier.verify("bad-token", "203.0.113.10", "application_form")).thenReturn(false);
    PublicRequestPolicyService service = new PublicRequestPolicyService(captchaVerifier, CLOCK);

    PublicRequestPolicyDecision decision =
        service.evaluate("application_form", "bad-token", "203.0.113.10");

    assertThat(decision.allowed()).isFalse();
    assertThat(decision.status()).isEqualTo(400);
    assertThat(decision.message()).isEqualTo("No se pudo verificar el captcha");
  }

  @Test
  void rejectsTheNinthApplicationRequestForOneIpAndDoesNotVerifyCaptcha() {
    when(captchaVerifier.verify("captcha-ok", "203.0.113.10", "application_form")).thenReturn(true);
    PublicRequestPolicyService service = new PublicRequestPolicyService(captchaVerifier, CLOCK);

    for (int request = 0; request < 8; request++) {
      assertThat(service.evaluate("application_form", "captcha-ok", "203.0.113.10").allowed())
          .isTrue();
    }
    PublicRequestPolicyDecision decision =
        service.evaluate("application_form", "captcha-ok", "203.0.113.10");

    assertThat(decision.allowed()).isFalse();
    assertThat(decision.status()).isEqualTo(429);
    assertThat(decision.retryAfterSeconds()).isEqualTo(600);
    verify(captchaVerifier, org.mockito.Mockito.times(8))
        .verify("captcha-ok", "203.0.113.10", "application_form");
  }
}

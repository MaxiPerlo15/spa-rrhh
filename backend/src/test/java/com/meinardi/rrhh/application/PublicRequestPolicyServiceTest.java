package com.meinardi.rrhh.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

import com.meinardi.rrhh.infrastructure.CloudflareTurnstileVerifier;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.ExpectedCount;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

@ExtendWith(MockitoExtension.class)
class PublicRequestPolicyServiceTest {
  private static final String IP = "203.0.113.10", OTHER_IP = "203.0.113.11";
  private static final String STORE = "https://redis.invalid";
  private final RestClient.Builder builder = RestClient.builder().baseUrl(STORE);
  private final MockRestServiceServer store = MockRestServiceServer.bindTo(builder).build();
  @Mock private PublicRequestCaptchaVerifier captchaVerifier;

  @Test
  void rejectsInvalidCaptchaAfterCountingTheApplicationRequest() {
    expectCounter("applications", IP, 1);
    assertThat(service().evaluate("application_form", "bad-token", IP)).isEqualTo(
        new PublicRequestPolicyDecision(false, 400, "No se pudo verificar el captcha", null));
    verify(captchaVerifier).verify("bad-token", IP, "application_form");
    store.verify();
  }

  @Test
  void sharesApplicationQuotaAcrossInstancesWithoutConsumingUploadOrOtherIpQuota() {
    expectCounter("applications", IP, 9);
    expectCounter("resume-upload", IP, 1);
    expectCounter("applications", OTHER_IP, 1);
    when(captchaVerifier.verify("ok", IP, "application_form")).thenReturn(true);
    when(captchaVerifier.verify("ok", OTHER_IP, "application_form")).thenReturn(true);
    var first = service();
    var second = service();
    for (int i = 0; i < 8; i++) {
      assertThat((i % 2 == 0 ? first : second).evaluate("application_form", "ok", IP).allowed()).isTrue();
    }
    assertThat(second.evaluate("application_form", "limited", IP)).isEqualTo(
        new PublicRequestPolicyDecision(false, 429, "Demasiadas solicitudes. Intenta nuevamente en 60s.", 60));
    assertThat(first.evaluate("resume_upload", "ok", IP).allowed()).isTrue();
    assertThat(second.evaluate("application_form", "ok", OTHER_IP).allowed()).isTrue();
    verify(captchaVerifier, never()).verify("limited", IP, "application_form");
    store.verify();
  }

  @Test
  void deniesWhenStoreIsMissingOrUnavailable() {
    store.expect(requestTo(STORE + "/")).andRespond(withServerError());
    for (var service : new PublicRequestPolicyService[] {
        new PublicRequestPolicyService(captchaVerifier, "", ""), service()}) {
      assertThat(service.evaluate("contact_form", "ok", IP)).isEqualTo(
          new PublicRequestPolicyDecision(false, 429, "Demasiadas solicitudes. Intenta nuevamente en 600s.", 600));
    }
    verifyNoInteractions(captchaVerifier);
    store.verify();
  }

  @Test
  void missingTurnstileSecretDeniesByDefault() {
    assertThat(new CloudflareTurnstileVerifier("").verify("ok", IP, "application_form")).isFalse();
  }

  private PublicRequestPolicyService service() {
    return new PublicRequestPolicyService(captchaVerifier, builder.build(), "test-token");
  }

  private void expectCounter(String key, String ip, int requests) {
    var count = new AtomicInteger();
    store.expect(ExpectedCount.times(requests), requestTo(STORE + "/"))
        .andExpect(header("Authorization", "Bearer test-token"))
        .andExpect(jsonPath("$[0]").value("EVAL"))
        .andExpect(jsonPath("$[2:5]", org.hamcrest.Matchers.contains("1", "ratelimit:" + key + ":" + ip, "600000")))
        .andRespond(request -> withSuccess("{\"result\":[" + count.incrementAndGet() + ",59001]}",
            MediaType.APPLICATION_JSON).createResponse(request));
  }
}

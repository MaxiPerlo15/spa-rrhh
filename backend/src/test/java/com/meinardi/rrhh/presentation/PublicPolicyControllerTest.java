package com.meinardi.rrhh.presentation;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.meinardi.rrhh.application.PublicRequestPolicyDecision;
import com.meinardi.rrhh.application.PublicRequestPolicyService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import com.meinardi.rrhh.application.AuditService;

@WebMvcTest(PublicPolicyController.class)
@AutoConfigureMockMvc(addFilters = true)
@Import(com.meinardi.rrhh.infrastructure.SecurityConfig.class)
@TestPropertySource(properties = "rrhh.security.internal-api-token=test-api-token-123")
class PublicPolicyControllerTest {

  @Autowired private MockMvc mockMvc;
  @MockitoBean private PublicRequestPolicyService policyService;
  @MockitoBean private AuditService auditService;

  @Test
  void returnsNoContentAndPassesTokenAndClientContextToPolicyService() throws Exception {
    when(policyService.evaluate("contact_form", "captcha-ok", "203.0.113.10"))
        .thenReturn(PublicRequestPolicyDecision.allow());

    mockMvc
        .perform(
            post("/api/v1/public/policy")
                .contentType("application/json")
                .header("X-Backend-Api-Key", "test-api-token-123")
                .header("X-Forwarded-For", "203.0.113.10")
                .content("{\"action\":\"contact_form\",\"captchaToken\":\"captcha-ok\"}"))
        .andExpect(status().isNoContent());

    verify(policyService).evaluate(eq("contact_form"), eq("captcha-ok"), eq("203.0.113.10"));
  }

  @Test
  void returnsSpringPolicyRejectionAndRetryAfterHeader() throws Exception {
    when(policyService.evaluate("application_form", "captcha-ok", "203.0.113.10"))
        .thenReturn(PublicRequestPolicyDecision.rejectRateLimit(60));

    mockMvc
        .perform(
            post("/api/v1/public/policy")
                .contentType("application/json")
                .header("X-Backend-Api-Key", "test-api-token-123")
                .header("X-Forwarded-For", "203.0.113.10")
                .content("{\"action\":\"application_form\",\"captchaToken\":\"captcha-ok\"}"))
        .andExpect(status().isTooManyRequests())
        .andExpect(header().string("Retry-After", "60"))
        .andExpect(jsonPath("$.error").value("Demasiadas solicitudes. Intenta nuevamente en 60s."));
  }

  @Test
  void rejectsPolicyRequestsWithoutTheInternalBffToken() throws Exception {
    mockMvc
        .perform(
            post("/api/v1/public/policy")
                .contentType("application/json")
                .header("X-Forwarded-For", "203.0.113.10")
                .content("{\"action\":\"contact_form\",\"captchaToken\":\"captcha-ok\"}"))
        .andExpect(status().isForbidden());
  }
}

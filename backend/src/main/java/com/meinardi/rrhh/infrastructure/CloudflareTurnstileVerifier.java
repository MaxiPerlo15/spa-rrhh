package com.meinardi.rrhh.infrastructure;

import com.meinardi.rrhh.application.PublicRequestCaptchaVerifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class CloudflareTurnstileVerifier implements PublicRequestCaptchaVerifier {
  private final RestClient client;
  private final String secret;
  private final String activeProfile;

  public CloudflareTurnstileVerifier(
      @Value("${rrhh.public-policy.turnstile-secret:}") String secret,
      @Value("${spring.profiles.active:}") String activeProfile) {
    this.client = RestClient.builder().baseUrl("https://challenges.cloudflare.com").build();
    this.secret = secret == null ? "" : secret.trim();
    this.activeProfile = activeProfile == null ? "" : activeProfile;
  }

  @Override
  public boolean verify(String token, String clientIp, String action) {
    if (secret.isBlank()) return !isProduction();
    if (token == null || token.isBlank()) return false;

    try {
      TurnstileResponse response =
          client
              .post()
              .uri("/turnstile/v0/siteverify")
              .contentType(MediaType.APPLICATION_FORM_URLENCODED)
              .body(
                  "secret=" + encode(secret)
                      + "&response=" + encode(token)
                      + "&remoteip=" + encode(clientIp))
              .retrieve()
              .body(TurnstileResponse.class);
      return response != null
          && response.success()
          && (response.action() == null || response.action().equals(action));
    } catch (RuntimeException ignored) {
      return false;
    }
  }

  private boolean isProduction() {
    return java.util.Arrays.stream(activeProfile.split(","))
        .map(String::trim)
        .anyMatch("production"::equalsIgnoreCase);
  }

  private String encode(String value) {
    return java.net.URLEncoder.encode(value, java.nio.charset.StandardCharsets.UTF_8);
  }

  private record TurnstileResponse(boolean success, String action) {}
}

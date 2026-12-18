package com.meinardi.rrhh.application;

import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class PublicRequestPolicyService {
  private static final long WINDOW_MILLIS = 10 * 60 * 1000L;
  private static final Map<String, Integer> MAX_REQUESTS =
      Map.of("contact_form", 5, "application_form", 8, "resume_upload", 8);
  private static final Map<String, String> STORE_KEYS =
      Map.of("contact_form", "contacts", "application_form", "applications", "resume_upload", "resume-upload");
  private static final String INCREMENT = """
      local count = redis.call('INCR', KEYS[1])
      if count == 1 or redis.call('PTTL', KEYS[1]) == -1 then
        redis.call('PEXPIRE', KEYS[1], ARGV[1])
      end
      return {count, redis.call('PTTL', KEYS[1])}
      """;

  private final PublicRequestCaptchaVerifier captchaVerifier;
  private final RestClient store;
  private final String token;

  @Autowired
  public PublicRequestPolicyService(PublicRequestCaptchaVerifier captchaVerifier,
      @Value("${UPSTASH_REDIS_REST_URL:}") String url, @Value("${UPSTASH_REDIS_REST_TOKEN:}") String token) {
    this(captchaVerifier, url.isBlank() || token.isBlank() ? null : createStore(url), token);
  }

  PublicRequestPolicyService(PublicRequestCaptchaVerifier captchaVerifier, RestClient store, String token) {
    this.captchaVerifier = captchaVerifier;
    this.store = store;
    this.token = token;
  }

  public PublicRequestPolicyDecision evaluate(String action, String captchaToken, String clientIp) {
    Integer maxRequests = MAX_REQUESTS.get(action);
    if (maxRequests == null) return PublicRequestPolicyDecision.rejectInvalidAction();

    int retryAfter = (int) (WINDOW_MILLIS / 1000);
    if (store == null) return PublicRequestPolicyDecision.rejectRateLimit(retryAfter);
    try {
      var reply = store.post().uri("/").headers(h -> h.setBearerAuth(token)).contentType(MediaType.APPLICATION_JSON)
          .body(List.of("EVAL", INCREMENT, "1", "ratelimit:" + STORE_KEYS.get(action) + ":" + clientIp,
              Long.toString(WINDOW_MILLIS))).retrieve().body(StoreReply.class);
      long count = reply.result().get(0), ttl = reply.result().get(1);
      if (count < 1 || ttl < 0 || ttl > WINDOW_MILLIS) return PublicRequestPolicyDecision.rejectRateLimit(retryAfter);
      if (count > maxRequests) return PublicRequestPolicyDecision.rejectRateLimit(Math.max(1, (int) ((ttl + 999) / 1000)));
    } catch (RuntimeException ignored) {
      return PublicRequestPolicyDecision.rejectRateLimit(retryAfter);
    }

    if (!captchaVerifier.verify(captchaToken, clientIp, "resume_upload".equals(action) ? "application_form" : action)) {
      return PublicRequestPolicyDecision.rejectCaptcha();
    }

    return PublicRequestPolicyDecision.allow();
  }

  private static RestClient createStore(String url) {
    var factory = new SimpleClientHttpRequestFactory();
    factory.setConnectTimeout(1000);
    factory.setReadTimeout(1000);
    return RestClient.builder().baseUrl(url).requestFactory(factory).build();
  }

  private record StoreReply(List<Long> result) {}
}

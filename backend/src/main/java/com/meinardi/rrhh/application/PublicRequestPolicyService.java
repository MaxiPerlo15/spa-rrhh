package com.meinardi.rrhh.application;

import java.time.Clock;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PublicRequestPolicyService {
  private static final long WINDOW_MILLIS = 10 * 60 * 1000L;
  private static final Map<String, Integer> MAX_REQUESTS =
      Map.of("contact_form", 5, "application_form", 8, "resume_upload", 8);

  private final PublicRequestCaptchaVerifier captchaVerifier;
  private final Clock clock;
  private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();

  @Autowired
  public PublicRequestPolicyService(PublicRequestCaptchaVerifier captchaVerifier) {
    this(captchaVerifier, Clock.systemUTC());
  }

  public PublicRequestPolicyService(PublicRequestCaptchaVerifier captchaVerifier, Clock clock) {
    this.captchaVerifier = captchaVerifier;
    this.clock = clock;
  }

  public PublicRequestPolicyDecision evaluate(String action, String captchaToken, String clientIp) {
    Integer maxRequests = MAX_REQUESTS.get(action);
    if (maxRequests == null) return PublicRequestPolicyDecision.rejectInvalidAction();

    long now = clock.millis();
    Bucket bucket = buckets.computeIfAbsent(action + ":" + clientIp, ignored -> new Bucket(now));
    int count;
    synchronized (bucket) {
      if (now >= bucket.resetAt) {
        bucket.count = 0;
        bucket.resetAt = now + WINDOW_MILLIS;
      }
      count = ++bucket.count;
    }

    if ("true".equalsIgnoreCase(System.getenv("E2E_BYPASS_RATE_LIMIT"))) {
      count = 1;
    }

    if (count > maxRequests) {
      int retryAfter = Math.max(1, (int) Math.ceil((bucket.resetAt - now) / 1000.0));
      return PublicRequestPolicyDecision.rejectRateLimit(retryAfter);
    }

    if (!captchaVerifier.verify(captchaToken, clientIp, action)) {
      return PublicRequestPolicyDecision.rejectCaptcha();
    }

    return PublicRequestPolicyDecision.allow();
  }

  private static final class Bucket {
    private int count;
    private long resetAt;

    private Bucket(long now) {
      resetAt = now + WINDOW_MILLIS;
    }
  }
}

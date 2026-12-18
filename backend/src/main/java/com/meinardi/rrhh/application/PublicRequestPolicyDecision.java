package com.meinardi.rrhh.application;

public record PublicRequestPolicyDecision(
    boolean allowed, int status, String message, Integer retryAfterSeconds) {

  public static PublicRequestPolicyDecision allow() {
    return new PublicRequestPolicyDecision(true, 204, null, null);
  }

  public static PublicRequestPolicyDecision rejectCaptcha() {
    return new PublicRequestPolicyDecision(false, 400, "No se pudo verificar el captcha", null);
  }

  public static PublicRequestPolicyDecision rejectRateLimit(int retryAfterSeconds) {
    return new PublicRequestPolicyDecision(false, 429,
        "Demasiadas solicitudes. Intenta nuevamente en " + retryAfterSeconds + "s.", retryAfterSeconds);
  }

  public static PublicRequestPolicyDecision rejectInvalidAction() {
    return new PublicRequestPolicyDecision(false, 400, "Public request policy action is invalid", null);
  }
}

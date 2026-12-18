package com.meinardi.rrhh.application;

@FunctionalInterface
public interface PublicRequestCaptchaVerifier {
  boolean verify(String token, String clientIp, String action);
}

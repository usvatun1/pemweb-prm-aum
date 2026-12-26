from rest_framework.throttling import AnonRateThrottle

class PesanThrottle(AnonRateThrottle):
    scope = "contact"

class LoginThrottle(AnonRateThrottle):
    """Membatasi percobaan login admin untuk mencegah tebak kata sandi."""
    scope = "login"

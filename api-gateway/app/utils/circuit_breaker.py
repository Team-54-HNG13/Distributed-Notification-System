from pybreaker import CircuitBreaker

user_service_breaker = CircuitBreaker(fail_max=5, reset_timeout=60)
template_service_breaker = CircuitBreaker(fail_max=3, reset_timeout=30)
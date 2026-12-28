#!/bin/sh
set -e
# Tanpa SECRET_KEY dari luar, buat kunci acak sekali per container. Disimpan di /app/.env (hanya di dalam
# container) supaya "docker compose exec api ... manage.py" memakai kunci yang sama.
if [ -z "$SECRET_KEY" ] && [ ! -f /app/.env ]; then
  python -c "import secrets; print('SECRET_KEY=' + secrets.token_urlsafe(60))" > /app/.env
fi
exec "$@"

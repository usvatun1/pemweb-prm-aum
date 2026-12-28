FROM python:3.13-slim

COPY --from=ghcr.io/astral-sh/uv:0.9 /uv /usr/local/bin/uv
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never \
    PORT=8000

# Jalankan sebagai user non-root
RUN useradd --create-home --uid 1000 app && mkdir /app && chown app:app /app
USER app
WORKDIR /app

# Dependensi dipasang lebih dulu agar layer ini bisa dipakai ulang selama uv.lock tidak berubah
COPY --chown=app:app pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev
# Setelah ini "uv run" memakai environment yang sudah ada, tanpa memeriksa jaringan
ENV UV_NO_SYNC=1

COPY --chown=app:app . .
RUN mkdir -p media && DEBUG=True uv run python manage.py collectstatic --noinput

EXPOSE 8000
ENTRYPOINT ["sh", "/app/docker-entrypoint.sh"]
CMD ["sh", "-c", "exec uv run gunicorn config.wsgi:application --bind 0.0.0.0:${PORT} --workers 2 --threads 4"]

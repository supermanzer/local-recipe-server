# --- Single-stage image; gunicorn in production, runserver via the dev override ---

# Use the full Python 3.12-bookworm image to ensure all necessary
# build tools (like compilers and headers) are available for complex
# libraries (e.g., psycopg2, numpy, opencv-python).
FROM python:3.12-bookworm

# Set environment variables
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# Set the working directory for the application
WORKDIR /app

# --- Install System Dependencies ---
# Install libraries required for your pinned dependencies:
# - build-essential & libpq-dev for compiling psycopg2 and other packages.
# - tesseract-ocr & libtesseract-dev for pytesseract.
RUN apt-get update \
    && apt-get install --no-install-recommends -y \
    build-essential \
    libpq-dev \
    tesseract-ocr \
    libtesseract-dev \
    # Clean up to reduce layer size
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements file and install dependencies
# This layer is cached well since requirements.txt changes less often than code
COPY requirements.txt /app/
RUN pip install --upgrade pip setuptools wheel
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code
COPY . /app/

# Collect static files into STATIC_ROOT at build time; WhiteNoise serves them from there.
# settings.py refuses to import without DJ_KEY (and reads NUXT_HOST/NUXT_PORT), so give this one command throwaway values
# (it is not stored in the image's environment).
RUN DJ_KEY=build-only-not-a-secret NUXT_HOST=build-only NUXT_PORT=80 \
    python manage.py collectstatic --noinput

EXPOSE 8000

# Ensure the wait_for_db helper is executable and use it as the entrypoint so the container
# waits for Postgres, migrates and bootstraps the superuser before starting the app.
RUN chmod +x /app/wait_for_db.sh

ENTRYPOINT ["/bin/sh", "/app/wait_for_db.sh"]
# Production server. Local dev overrides this with runserver (docker-compose.override.yml).
CMD ["gunicorn", "recipes.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "3", "--timeout", "60", "--access-logfile", "-"]

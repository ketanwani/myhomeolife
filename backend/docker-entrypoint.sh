#!/bin/bash

# Exit on error
set -e

echo "Waiting for PostgreSQL..."
until python -c "import psycopg2; psycopg2.connect(host='db', port=5432, user='postgres', password='change_this_password_in_production', dbname='homeocare_db')" 2>/dev/null; do
  echo "PostgreSQL is unavailable - sleeping"
  sleep 1
done
echo "PostgreSQL started"

echo "Running migrations..."
python manage.py migrate --noinput

echo "Collecting static files..."
python manage.py collectstatic --noinput

echo "Starting server..."
exec gunicorn homeocare.wsgi:application --bind 0.0.0.0:8000 --workers 3

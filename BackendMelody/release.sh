#!/bin/bash
# Railway ejecuta este script ANTES de arrancar el servidor (release phase)
set -e

echo "=== MelodyPath Release Phase ==="

echo "[1/3] Aplicando migraciones..."
python manage.py migrate --noinput

echo "[2/3] Recolectando archivos estáticos..."
python manage.py collectstatic --noinput --clear

echo "[3/3] Release completado ✓"

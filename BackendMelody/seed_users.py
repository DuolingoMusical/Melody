"""
Script para cargar usuarios de prueba en MelodyPath.
Ejecutar con: python manage.py shell < seed_users.py

Usa get_or_create, por lo que es seguro ejecutarlo múltiples veces.
"""
import django, os
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "melodypath.settings")
django.setup()

from apps.users.models import User
from apps.instruments.models import Instrument

def get_instrument(name):
    try:
        return Instrument.objects.get(name=name)
    except Instrument.DoesNotExist:
        print(f"  ⚠️  Instrumento '{name}' no encontrado. Ejecuta seed_data.py primero.")
        return None

# ── Definición de usuarios ────────────────────────────────────────────────────
users_data = [
    # Usuarios originales del equipo
    {
        "email":      "admin@melodypath.com",
        "password":   "Admin123!",
        "name":       "Admin MelodyPath",
        "role":       "admin",
        "is_staff":   True,
        "is_superuser": True,
        "instrument": None,
        "level":      10,
        "xp":         9500,
        "xp_next":    57665,
        "streak":     30,
        "is_premium": True,
        "initial_level": "advanced",
    },
    {
        "email":      "luis@melodypath.com",
        "password":   "Test123!",
        "name":       "Luis Fernando",
        "role":       "premium",
        "is_staff":   False,
        "is_superuser": False,
        "instrument": "Piano",
        "level":      7,
        "xp":         3200,
        "xp_next":    17086,
        "streak":     15,
        "is_premium": True,
        "initial_level": "intermediate",
    },
    {
        "email":      "fernando@melodypath.com",
        "password":   "Test123!",
        "name":       "Fernando Dev",
        "role":       "premium",
        "is_staff":   False,
        "is_superuser": False,
        "instrument": "Guitarra",
        "level":      5,
        "xp":         4800,
        "xp_next":    7594,
        "streak":     8,
        "is_premium": True,
        "initial_level": "intermediate",
    },
    {
        "email":      "sofia@melodypath.com",
        "password":   "Test123!",
        "name":       "Sofía López",
        "role":       "premium",
        "is_staff":   False,
        "is_superuser": False,
        "instrument": "Piano",
        "level":      6,
        "xp":         2100,
        "xp_next":    11390,
        "streak":     5,
        "is_premium": True,
        "initial_level": "intermediate",
    },
    {
        "email":      "maria@melodypath.com",
        "password":   "Test123!",
        "name":       "María García",
        "role":       "user",
        "is_staff":   False,
        "is_superuser": False,
        "instrument": "Canto",
        "level":      3,
        "xp":         1800,
        "xp_next":    3375,
        "streak":     3,
        "is_premium": False,
        "initial_level": "beginner",
    },
    {
        "email":      "ana@melodypath.com",
        "password":   "Test123!",
        "name":       "Ana Pérez",
        "role":       "user",
        "is_staff":   False,
        "is_superuser": False,
        "instrument": "Violín",
        "level":      4,
        "xp":         900,
        "xp_next":    5063,
        "streak":     2,
        "is_premium": False,
        "initial_level": "beginner",
    },
    {
        "email":      "carlos@melodypath.com",
        "password":   "Test123!",
        "name":       "Carlos Ruiz",
        "role":       "user",
        "is_staff":   False,
        "is_superuser": False,
        "instrument": "Batería",
        "level":      2,
        "xp":         400,
        "xp_next":    1500,
        "streak":     1,
        "is_premium": False,
        "initial_level": "beginner",
    },
    {
        "email":      "diego@melodypath.com",
        "password":   "Test123!",
        "name":       "Diego Torres",
        "role":       "user",
        "is_staff":   False,
        "is_superuser": False,
        "instrument": "Trompeta",
        "level":      1,
        "xp":         150,
        "xp_next":    1000,
        "streak":     0,
        "is_premium": False,
        "initial_level": "beginner",
    },

    # ── Usuarios adicionales ──────────────────────────────────────────────────
    {
        "email":      "fernando123@gmail.com",
        "password":   "fernando123",
        "name":       "Fernando Angulo",
        "role":       "premium",
        "is_staff":   False,
        "is_superuser": False,
        "instrument": "Piano",
        "level":      6,
        "xp":         3500,
        "xp_next":    11390,
        "streak":     10,
        "is_premium": True,
        "initial_level": "intermediate",
    },
    {
        "email":      "user@demo.com",
        "password":   "demo1234",
        "name":       "Demo Usuario",
        "role":       "user",
        "is_staff":   False,
        "is_superuser": False,
        "instrument": "Guitarra",
        "level":      2,
        "xp":         200,
        "xp_next":    1500,
        "streak":     0,
        "is_premium": False,
        "initial_level": "beginner",
    },
    {
        "email":      "admin@demo.com",
        "password":   "admin1234",
        "name":       "Admin Demo",
        "role":       "admin",
        "is_staff":   True,
        "is_superuser": True,
        "instrument": None,
        "level":      10,
        "xp":         5000,
        "xp_next":    57665,
        "streak":     0,
        "is_premium": True,
        "initial_level": "advanced",
    },
    {
        "email":      "premium@demo.com",
        "password":   "demo1234",
        "name":       "Demo Premium",
        "role":       "premium",
        "is_staff":   False,
        "is_superuser": False,
        "instrument": "Piano",
        "level":      4,
        "xp":         1200,
        "xp_next":    5063,
        "streak":     4,
        "is_premium": True,
        "initial_level": "intermediate",
    },
]

# ── Crear / actualizar usuarios ───────────────────────────────────────────────
print("Creando usuarios de prueba...\n")
created_count = 0
updated_count = 0

for data in users_data:
    instrument = get_instrument(data["instrument"]) if data["instrument"] else None

    user, created = User.objects.get_or_create(
        email=data["email"],
        defaults={
            "name":             data["name"],
            "role":             data["role"],
            "is_staff":         data["is_staff"],
            "is_superuser":     data["is_superuser"],
            "instrument":       instrument,
            "level":            data["level"],
            "xp":               data["xp"],
            "xp_next":          data["xp_next"],
            "streak":           data["streak"],
            "is_premium":       data["is_premium"],
            "initial_level":    data["initial_level"],
            "initial_assessment_done": data["initial_level"] != "",
        }
    )

    user.set_password(data["password"])

    if not created:
        # Actualiza campos si el usuario ya existía
        user.name          = data["name"]
        user.role          = data["role"]
        user.is_staff      = data["is_staff"]
        user.is_superuser  = data["is_superuser"]
        user.instrument    = instrument
        user.level         = data["level"]
        user.xp            = data["xp"]
        user.xp_next       = data["xp_next"]
        user.streak        = data["streak"]
        user.is_premium    = data["is_premium"]
        user.initial_level = data["initial_level"]
        user.initial_assessment_done = data["initial_level"] != ""
        updated_count += 1
    else:
        created_count += 1

    user.save()

    role_icon = {"admin": "👑", "premium": "⭐", "user": "👤"}.get(data["role"], "👤")
    instr_str = data["instrument"] or "—"
    status    = "✓ Creado" if created else "→ Actualizado"
    print(f"  {status}: {role_icon} {data['name']:<20} {data['email']:<35} | Lv.{data['level']} | {instr_str}")

print(f"\n✅ Seed completado: {created_count} creados, {updated_count} actualizados.")
print(f"   Total usuarios en BD: {User.objects.count()}")
print()
print("─" * 65)
print("CREDENCIALES DE ACCESO")
print("─" * 65)
print(f"{'Email':<35} {'Contraseña':<15} {'Rol'}")
print("─" * 65)
for d in users_data:
    role_icon = {"admin": "👑 Admin  ", "premium": "⭐ Premium", "user": "👤 Usuario"}.get(d["role"], d["role"])
    print(f"{d['email']:<35} {d['password']:<15} {role_icon}")
print("─" * 65)

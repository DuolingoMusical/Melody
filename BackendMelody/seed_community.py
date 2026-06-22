"""
Seed de comunidades para MelodyPath.
Ejecutar con: python manage.py shell < seed_community.py
"""
import django, os
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "melodypath.settings")
django.setup()

from apps.community.models import Community
from apps.instruments.models import Instrument

piano    = Instrument.objects.filter(slug="piano").first()
guitarra = Instrument.objects.filter(slug="guitar").first()
bateria  = Instrument.objects.filter(slug="drums").first()
canto    = Instrument.objects.filter(slug="voice").first()

communities_data = [
    {
        "name": "Pianistas MelodyPath 🎹",
        "description": "Comunidad oficial de aprendices de piano. Comparte tus avances, pide consejos y motívate con otros pianistas.",
        "instrument": piano,
        "icon": "🎹",
        "external_url": "",  # Puedes agregar URL de WhatsApp o Discord aquí
        "member_count": 142,
    },
    {
        "name": "Guitarristas Santa Cruz 🎸",
        "description": "Grupo de guitarristas de Santa Cruz y Bolivia. Aprende acordes, tabs y técnicas con la comunidad.",
        "instrument": guitarra,
        "icon": "🎸",
        "external_url": "",
        "member_count": 218,
    },
    {
        "name": "Bateristas Bolivia 🥁",
        "description": "Para los amantes del ritmo y la percusión. Grooves, rudimentos, fills — todo lo que necesitas para mejorar.",
        "instrument": bateria,
        "icon": "🥁",
        "external_url": "",
        "member_count": 89,
    },
    {
        "name": "Cantantes & Vocalistas 🎤",
        "description": "Comunidad de cantantes: técnica vocal, respiración, vibrato, belting. Todos los estilos bienvenidos.",
        "instrument": canto,
        "icon": "🎤",
        "external_url": "",
        "member_count": 176,
    },
    {
        "name": "MelodyPath Global 🌎",
        "description": "La comunidad principal de MelodyPath. Comparte tu progreso, logros, y conecta con músicos de todo el mundo.",
        "instrument": None,
        "icon": "🌎",
        "external_url": "",
        "member_count": 503,
    },
    {
        "name": "Teoría Musical 🎵",
        "description": "Para los que quieren entender la música a fondo: armonía, escalas, acordes, ritmo. Debate y aprende.",
        "instrument": None,
        "icon": "🎵",
        "external_url": "",
        "member_count": 94,
    },
]

print("Creando comunidades...")
for data in communities_data:
    obj, created = Community.objects.get_or_create(
        name=data["name"],
        defaults=data
    )
    status = "✓ Creada" if created else "→ Ya existe"
    print(f"  {status}: {obj.icon} {obj.name} ({obj.member_count} miembros)")

print(f"\n✅ Total comunidades: {Community.objects.count()}")

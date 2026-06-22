"""
Detecta ejercicios sin instrumento asignado (instrument=NULL) cuyo texto
menciona claramente un instrumento específico (p. ej. "¿Cuántas cuerdas
tiene una guitarra estándar?") y les asigna el instrumento correcto.

Por qué hace falta: ExerciseListView muestra a TODOS los usuarios los
ejercicios con instrument=NULL (se consideran "generales"). Si un ejercicio
de guitarra quedó sin instrumento asignado, aparece también para usuarios
que eligieron piano, batería, etc. — aunque su contenido no les aplique.

Uso:
    python manage.py fix_exercise_instruments            # dry-run, solo muestra qué cambiaría
    python manage.py fix_exercise_instruments --apply     # aplica los cambios
"""
from django.core.management.base import BaseCommand
from apps.exercises.models import Exercise
from apps.instruments.models import Instrument


KEYWORD_TO_SLUG = {
    "guitarra": "guitar", "guitar": "guitar", "cuerdas": "guitar", "traste": "guitar",
    "cejilla": "guitar", "mástil": "guitar", "mastil": "guitar",
    "piano": "piano", "tecla": "piano", "pedal": "piano",
    "batería": "drums", "bateria": "drums", "tambor": "drums", "platillo": "drums",
    "bombo": "drums", "baqueta": "drums", "hi-hat": "drums", "hi hat": "drums",
    "voz": "voice", "cantar": "voice", "canto": "voice", "vocal": "voice",
    "diafragma": "voice", "vibrato": "voice", "laringe": "voice",
    "violín": "violin", "violin": "violin", "arco": "violin",
    "trompeta": "trumpet", "trumpet": "trumpet", "boquilla": "trumpet",
}


class Command(BaseCommand):
    help = "Asigna instrumento a ejercicios generales (instrument=NULL) cuyo texto menciona uno claramente."

    def add_arguments(self, parser):
        parser.add_argument("--apply", action="store_true", help="Aplica los cambios (por defecto solo muestra qué haría).")

    def handle(self, *args, **options):
        apply_changes = options["apply"]
        instruments = {i.slug: i for i in Instrument.objects.all()}

        candidates = Exercise.objects.filter(instrument__isnull=True)
        if not candidates.exists():
            self.stdout.write(self.style.SUCCESS("No hay ejercicios con instrumento sin asignar."))
            return

        found = 0
        for ex in candidates:
            text = f"{ex.title} {ex.question}".lower()
            matched_slug = None
            for keyword, slug in KEYWORD_TO_SLUG.items():
                if keyword in text:
                    matched_slug = slug
                    break

            if matched_slug and matched_slug in instruments:
                found += 1
                instrument = instruments[matched_slug]
                self.stdout.write(
                    f"  [{ex.id}] \"{ex.title}\" → {instrument.name} "
                    f"(coincidencia: '{[k for k,v in KEYWORD_TO_SLUG.items() if v==matched_slug and k in text][0]}')"
                )
                if apply_changes:
                    ex.instrument = instrument
                    ex.save(update_fields=["instrument"])

        if found == 0:
            self.stdout.write(self.style.SUCCESS("No se encontraron coincidencias por palabra clave."))
        elif apply_changes:
            self.stdout.write(self.style.SUCCESS(f"\n✓ {found} ejercicio(s) actualizados."))
        else:
            self.stdout.write(self.style.WARNING(f"\n{found} ejercicio(s) se actualizarían. Ejecuta con --apply para aplicar."))

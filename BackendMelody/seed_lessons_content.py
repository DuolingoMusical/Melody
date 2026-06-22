import os, sys, django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "melodypath.settings")
if sys.stdout.encoding != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
django.setup()

from apps.lessons.models import Lesson
from apps.instruments.models import Instrument

LESSONS = {
    "Guitarra": [
        # ── PRINCIPIANTE ──────────────────────────────────
        {
            "title": "Postura y sujeción de la guitarra",
            "order": 1, "level": "beginner", "lesson_type": "tutorial", "xp_reward": 30, "duration_minutes": 10,
            "video_url": "https://www.youtube.com/watch?v=0gm6vy8pYQo",
            "description": "Aprende a sostener la guitarra correctamente, ya sea sentado o de pie.",
            "content": "## Postura correcta\n\n1. **Sentado**: apoya la guitarra sobre tu pierna derecha (clásica: izquierda)\n2. **Espalda recta** — no te encorves sobre la guitarra\n3. **Brazo derecho** descansa naturalmente sobre el cuerpo de la guitarra\n4. **Mano izquierda** en el mástil — pulgar detrás, dedos curvados\n\n## Errores comunes\n- Inclinar la guitarra para ver los trastes\n- Tensar los hombros\n- Apretar demasiado el mástil con la mano izquierda",
        },
        {
            "title": "Las 6 cuerdas y sus nombres",
            "order": 2, "level": "beginner", "lesson_type": "theory", "xp_reward": 30, "duration_minutes": 8,
            "video_url": "https://www.youtube.com/watch?v=ja5dBuSkUHc",
            "description": "Conoce las cuerdas al aire: MI-SI-SOL-RE-LA-MI (de abajo hacia arriba).",
            "content": "## Las 6 cuerdas\n\n| Cuerda | Nota | Número |\n|--------|------|--------|\n| 1a (más delgada) | Mi agudo | E4 |\n| 2a | Si | B3 |\n| 3a | Sol | G3 |\n| 4a | Re | D3 |\n| 5a | La | A2 |\n| 6a (más gruesa) | Mi grave | E2 |\n\n## Truco para recordar\n**M**i **S**ol **S**iempre **R**esuena **L**a **M**úsica\n\nSe cuentan de abajo (la más delgada) hacia arriba.",
        },
        {
            "title": "Cómo afinar tu guitarra",
            "order": 3, "level": "beginner", "lesson_type": "practice", "xp_reward": 40, "duration_minutes": 12,
            "video_url": "https://www.youtube.com/watch?v=4GsmnWyEbVA",
            "description": "Aprende a afinar con afinador, app o de oído. Usa la Práctica Libre de MelodyPath.",
            "content": "## Métodos de afinación\n\n### 1. Con afinador de pinza\nSujeta el afinador en la cabeza de la guitarra. Toca cada cuerda y ajusta hasta que la aguja esté centrada.\n\n### 2. Con la app MelodyPath\nVe a **Práctica Libre** y activa el micrófono. Toca cada cuerda y verás qué nota detecta.\n\n### 3. De oído (avanzado)\n- 5to traste de la 6a cuerda = sonido de la 5a al aire\n- 5to traste de la 5a = 4a al aire\n- 5to traste de la 4a = 3a al aire\n- **4to** traste de la 3a = 2a al aire\n- 5to traste de la 2a = 1a al aire",
        },
        {
            "title": "Leer tablaturas",
            "order": 4, "level": "beginner", "lesson_type": "theory", "xp_reward": 40, "duration_minutes": 10,
            "video_url": "https://www.youtube.com/watch?v=gVY2aCCC1gw",
            "description": "Las tablaturas son la forma más fácil de leer música para guitarra.",
            "content": "## ¿Qué es una tablatura?\n\n6 líneas horizontales = 6 cuerdas. Los números = trastes.\n\n```\ne|---0---1---3---|\nB|---1---0---0---|\nG|---0---0---0---|\nD|---2---2---0---|\nA|---3---3---2---|\nE|---x---x---3---|\n   Do  Dm  Sol\n```\n\n- **0** = cuerda al aire\n- **x** = no tocar esa cuerda\n- Números apilados = tocar simultáneamente (acorde)\n- Números en secuencia = tocar uno por uno (melodía)",
        },
        {
            "title": "Primeras melodías fáciles",
            "order": 5, "level": "beginner", "lesson_type": "practice", "xp_reward": 50, "duration_minutes": 15,
            "video_url": "https://www.youtube.com/watch?v=BBz-Jyr23M4",
            "description": "Toca tus primeras melodías nota por nota: Twinkle Twinkle, Himno de la Alegría.",
            "content": "## Melodía 1: Estrellita (Twinkle Twinkle)\n\n```\ne|---0-0-3-3-5-5-3---1-1-0-0---|\nB|---1-1-1-1-1-1-1---1-1-1-1---|\n```\n\n## Melodía 2: Oda a la Alegría\n\n```\ne|---0-0-1-3-3-1-0---|\nB|---1-1-1-1-1-1-1---|\n```\n\nPractica lento. Usa la sección **Evaluar Melodía** de MelodyPath para verificar que tocas las notas correctas.",
        },
        # ── INTERMEDIO ────────────────────────────────────
        {
            "title": "Acordes básicos: Do, Re, Mi, Sol, La",
            "order": 6, "level": "intermediate", "lesson_type": "practice", "xp_reward": 60, "duration_minutes": 20,
            "video_url": "https://www.youtube.com/watch?v=Ek2OQQ1Ow5I",
            "description": "Los 5 acordes esenciales para tocar cientos de canciones.",
            "content": "## Los 5 acordes imprescindibles\n\n### Do Mayor (C)\n```\ne|--0--|\nB|--1--|\nG|--0--|\nD|--2--|\nA|--3--|\nE|--x--|\n```\n\n### Sol Mayor (G)\n```\ne|--3--|\nB|--0--|\nG|--0--|\nD|--0--|\nA|--2--|\nE|--3--|\n```\n\n### Re Mayor (D)\n```\ne|--2--|\nB|--3--|\nG|--2--|\nD|--0--|\nA|--x--|\nE|--x--|\n```\n\nPractica el cambio entre acordes lentamente. Usa metrónomo a 60 BPM.",
        },
        {
            "title": "Rasgueos y ritmos básicos",
            "order": 7, "level": "intermediate", "lesson_type": "practice", "xp_reward": 60, "duration_minutes": 20,
            "video_url": "https://www.youtube.com/watch?v=dlJMJyA4QnA",
            "description": "3 patrones de rasgueo que te permitirán tocar la mayoría de canciones pop/folk.",
            "content": "## Patrón 1: Abajo simple\n↓ ↓ ↓ ↓ (4 golpes por compás)\n\n## Patrón 2: Abajo-Arriba\n↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑\n\n## Patrón 3: Pop/Rock\n↓ ↓ ↑ · ↑ ↓ ↑\n\nEl punto (·) significa que la mano baja pero no toca las cuerdas.\n\nPractica cada patrón con un solo acorde (Sol) hasta que suene fluido.",
        },
        {
            "title": "Escalas: Pentatónica menor y Mayor",
            "order": 8, "level": "intermediate", "lesson_type": "theory", "xp_reward": 70, "duration_minutes": 18,
            "video_url": "https://www.youtube.com/watch?v=1rrGMq4elYY",
            "description": "Las escalas pentatónicas son la base para improvisar y crear solos.",
            "content": "## Pentatónica menor (posición 1)\n\n```\ne|---5-8-----|\nB|---5-8-----|\nG|---5-7-----|\nD|---5-7-----|\nA|---5-7-----|\nE|---5-8-----|\n```\n\nEsta escala se usa en rock, blues, pop. Empieza en el 5to traste (La menor).\n\nPractica subiendo y bajando lentamente con metrónomo.",
        },
        # ── AVANZADO ──────────────────────────────────────
        {
            "title": "Arpegios y fingerpicking",
            "order": 9, "level": "advanced", "lesson_type": "practice", "xp_reward": 80, "duration_minutes": 25, "is_premium": True,
            "video_url": "https://www.youtube.com/watch?v=yNOHsgnFJqs",
            "description": "Técnica de dedos para hacer sonar las cuerdas individualmente, creando texturas hermosas.",
            "content": "## Patrón básico de arpegio\n\nMano derecha: Pulgar (P) toca cuerdas graves, Índice (i), Medio (m), Anular (a) tocan agudas.\n\nPatrón PIMA:\n```\nP = cuerda 5 o 6\ni = cuerda 3\nm = cuerda 2\na = cuerda 1\n```\n\nPractica con acorde de La menor. Mantén la mano relajada y los dedos curvados.",
        },
        {
            "title": "Cejilla y acordes con barra",
            "order": 10, "level": "advanced", "lesson_type": "practice", "xp_reward": 90, "duration_minutes": 25, "is_premium": True,
            "video_url": "https://www.youtube.com/watch?v=DrlF4Tc8qC8",
            "description": "Domina la técnica de cejilla para tocar cualquier acorde en cualquier posición del mástil.",
            "content": "## La cejilla\n\nEl dedo índice presiona TODAS las cuerdas en un traste.\n\n### Fa Mayor (forma de Mi)\n```\ne|--1--|\nB|--1--|\nG|--2--|\nD|--3--|\nA|--3--|\nE|--1--|\n```\n\nEl índice hace cejilla en el traste 1. Mueve esta forma a cualquier traste para obtener otros acordes.\n\n**Tip**: no aprietes con toda la mano — usa el peso del brazo.",
        },
    ],
    "Piano": [
        {
            "title": "Postura y posición de manos en el piano",
            "order": 1, "level": "beginner", "lesson_type": "tutorial", "xp_reward": 30, "duration_minutes": 10,
            "video_url": "https://www.youtube.com/watch?v=MdMbQdhE2sI",
            "description": "Cómo sentarse y colocar las manos correctamente. Usa la cámara de MelodyPath para verificar.",
            "content": "## Postura correcta\n\n1. Siéntate al borde del banco, espalda recta\n2. Los codos a la altura de las teclas\n3. Pies apoyados en el suelo\n4. **Manos**: dedos curvados como si sostuvieras una pelota\n5. Muñecas rectas, no caídas\n\n## Usa MelodyPath\nActiva la **cámara de posición de manos** en Práctica Libre para que el sistema te corrija en tiempo real.",
        },
        {
            "title": "Las teclas blancas y negras",
            "order": 2, "level": "beginner", "lesson_type": "theory", "xp_reward": 30, "duration_minutes": 8,
            "video_url": "https://www.youtube.com/watch?v=bgx3eASHHiA",
            "description": "Identifica Do-Re-Mi-Fa-Sol-La-Si y los sostenidos/bemoles.",
            "content": "## El teclado\n\n7 teclas blancas = Do Re Mi Fa Sol La Si\n5 teclas negras = sostenidos/bemoles\n\nBusca el grupo de **2 teclas negras**: la tecla blanca a su izquierda es **Do**.\n\n## Numeración de dedos\n| Dedo | Mano izquierda | Mano derecha |\n|------|---|---|\n| Pulgar | 1 | 1 |\n| Índice | 2 | 2 |\n| Medio | 3 | 3 |\n| Anular | 4 | 4 |\n| Meñique | 5 | 5 |",
        },
        {
            "title": "Escala de Do Mayor con mano derecha",
            "order": 3, "level": "beginner", "lesson_type": "practice", "xp_reward": 40, "duration_minutes": 12,
            "video_url": "https://www.youtube.com/watch?v=1vkhXqHEdFU",
            "description": "Tu primera escala: Do-Re-Mi-Fa-Sol-La-Si-Do con digitación correcta.",
            "content": "## Digitación mano derecha\n\nDo(1) Re(2) Mi(3) **Fa(1)** Sol(2) La(3) Si(4) Do(5)\n\nEl pulgar pasa por debajo del medio en Fa. Practica lento.\n\nUsa **Evaluar Melodía** para verificar que tocas las notas correctas.",
        },
        {
            "title": "Primeras melodías en piano",
            "order": 4, "level": "beginner", "lesson_type": "practice", "xp_reward": 50, "duration_minutes": 15,
            "video_url": "https://www.youtube.com/watch?v=826NP04zRGk",
            "description": "Toca Twinkle Twinkle, Feliz Cumpleaños y Oda a la Alegría.",
            "content": "## Feliz Cumpleaños (mano derecha)\n\nSol Sol La Sol Do Si\nSol Sol La Sol Re Do\nSol Sol Sol Mi Do Si La\nFa Fa Mi Do Re Do\n\nEmpieza con el Sol central. Practica cada línea por separado.",
        },
        {
            "title": "Acordes básicos: C, F, G, Am",
            "order": 5, "level": "intermediate", "lesson_type": "practice", "xp_reward": 60, "duration_minutes": 20,
            "video_url": "https://www.youtube.com/watch?v=mdEcLQ_RQPY",
            "description": "Los acordes fundamentales para acompañar canciones en piano.",
            "content": "## Acordes triada\n\n- **C (Do Mayor)**: Do - Mi - Sol\n- **F (Fa Mayor)**: Fa - La - Do\n- **G (Sol Mayor)**: Sol - Si - Re\n- **Am (La menor)**: La - Do - Mi\n\nCon estos 4 acordes puedes tocar cientos de canciones pop.",
        },
        {
            "title": "Independencia de manos",
            "order": 6, "level": "intermediate", "lesson_type": "practice", "xp_reward": 70, "duration_minutes": 20,
            "video_url": "https://www.youtube.com/watch?v=prHdVxTi9lQ",
            "description": "Ejercicios para que cada mano toque patrones diferentes simultáneamente.",
            "content": "## Ejercicio 1\nMano izquierda: Do - Sol (alternando)\nMano derecha: Do - Mi - Sol - Mi (arpegio)\n\n## Ejercicio 2\nMano izquierda: acorde de Do (blanca)\nMano derecha: melodía de Estrellita\n\nEmpieza MUY lento. La velocidad viene con la práctica.",
        },
        {
            "title": "Improvisación con escala pentatónica",
            "order": 7, "level": "advanced", "lesson_type": "practice", "xp_reward": 80, "duration_minutes": 25, "is_premium": True,
            "video_url": "https://www.youtube.com/watch?v=398M1mFccrg",
            "description": "Usa las teclas negras para improvisar melodías que siempre suenan bien.",
            "content": "## El truco de las teclas negras\n\nToca SOLO las 5 teclas negras en cualquier orden. Todo suena bien porque forman la escala pentatónica de Fa# / Gb.\n\nEsto es genial para improvisar sin miedo a equivocarse.",
        },
    ],
    "Batería": [
        {
            "title": "Partes de la batería y postura",
            "order": 1, "level": "beginner", "lesson_type": "tutorial", "xp_reward": 30, "duration_minutes": 10,
            "video_url": "https://www.youtube.com/watch?v=nBCnQlqUGv4",
            "description": "Conoce el bombo, la caja, el hi-hat, los toms y los platillos.",
            "content": "## Componentes básicos\n\n- **Bombo** (bass drum): se toca con el pedal del pie derecho\n- **Caja** (snare): frente a ti, se toca con la mano izquierda\n- **Hi-hat**: platillos a la izquierda, se tocan con la mano derecha y el pie izquierdo\n- **Toms**: de agudo a grave (tom 1, tom 2, floor tom)\n- **Platillo Ride**: a la derecha, para patrones constantes\n- **Crash**: acento, golpe fuerte\n\n## Agarre de baquetas\nAgarre **matched**: ambas manos igual, pinza pulgar-índice + dedos relajados.",
        },
        {
            "title": "Ritmo básico: Rock",
            "order": 2, "level": "beginner", "lesson_type": "practice", "xp_reward": 40, "duration_minutes": 12,
            "video_url": "https://www.youtube.com/watch?v=ZeMSAqSRMag",
            "description": "El patrón bombo-caja-hi-hat que se usa en el 80% de las canciones rock/pop.",
            "content": "## Ritmo rock básico\n\n```\nHi-hat: x-x-x-x-x-x-x-x\nCaja:   ----o-------o----\nBombo:  o-------o-o------\n```\n\n1. Hi-hat constante en corcheas\n2. Bombo en tiempos 1 y 3\n3. Caja en tiempos 2 y 4\n\nEmpieza a 60 BPM con metrónomo.",
        },
        {
            "title": "Fills básicos de batería",
            "order": 3, "level": "beginner", "lesson_type": "practice", "xp_reward": 50, "duration_minutes": 15,
            "video_url": "https://www.youtube.com/watch?v=LwEb3DjBfSc",
            "description": "Redobles y fills de 1 compás para hacer transiciones entre partes de la canción.",
            "content": "## Fill 1: Redoble en caja\nToca 8 golpes rápidos en la caja al final del compás 4.\n\n## Fill 2: Descenso por toms\nTom 1 → Tom 2 → Floor Tom → Crash\n(2 golpes en cada tom)\n\nPractica: 3 compases de ritmo + 1 compás de fill.",
        },
        {
            "title": "Independencia de pies y manos",
            "order": 4, "level": "intermediate", "lesson_type": "practice", "xp_reward": 60, "duration_minutes": 20,
            "video_url": "https://www.youtube.com/watch?v=aHTxEHbFJHs",
            "description": "Ejercicios para que cada extremidad toque patrones independientes.",
            "content": "## Ejercicio: Hi-hat con pie\n\nMientras tocas el ritmo rock básico con manos, agrega el hi-hat cerrado/abierto con el pie izquierdo.\n\nEmpieza separando: solo pies, solo manos, luego combina.",
        },
        {
            "title": "Ritmos avanzados: Funk y Shuffle",
            "order": 5, "level": "advanced", "lesson_type": "practice", "xp_reward": 80, "duration_minutes": 25, "is_premium": True,
            "video_url": "https://www.youtube.com/watch?v=eHv8FknJ-xc",
            "description": "Ghost notes, síncopas y el groove del funk y el shuffle blues.",
            "content": "## Funk: ghost notes\n\nLas ghost notes son golpes MUY suaves en la caja que llenan el ritmo.\n\n```\nHi-hat: x-x-x-x-x-x-x-x\nCaja:   (o)--o--(o)(o)-o--\nBombo:  o--o------o-------\n```\n\n(o) = ghost note (suave)\no = golpe normal",
        },
    ],
    "Canto": [
        {
            "title": "Respiración diafragmática",
            "order": 1, "level": "beginner", "lesson_type": "tutorial", "xp_reward": 30, "duration_minutes": 10,
            "video_url": "https://www.youtube.com/watch?v=uxayUBd6T7M",
            "description": "La base del canto: aprender a respirar desde el diafragma, no desde el pecho.",
            "content": "## Ejercicio de respiración\n\n1. Acuéstate boca arriba\n2. Pon una mano en el pecho y otra en el abdomen\n3. Inhala por la nariz — solo la mano del abdomen debe subir\n4. Exhala por la boca con un \"sss\" constante\n5. Repite 10 veces\n\nEsta es la base de toda técnica vocal. Sin buena respiración, la voz se cansa rápido.",
        },
        {
            "title": "Calentamiento vocal",
            "order": 2, "level": "beginner", "lesson_type": "practice", "xp_reward": 30, "duration_minutes": 10,
            "video_url": "https://www.youtube.com/watch?v=Q5hS7eukUbQ",
            "description": "Ejercicios de calentamiento para preparar la voz antes de cantar.",
            "content": "## Calentamiento en 5 minutos\n\n1. **Lip trills** (labios vibrando): sube y baja en escala, 1 minuto\n2. **Humming** (tarareo con boca cerrada): escala de Do a Sol, 1 minuto\n3. **Escalas con vocales**: Do-Re-Mi-Fa-Sol con \"Ma-Me-Mi-Mo-Mu\"\n4. **Sirena**: del grave más cómodo al agudo más cómodo, sin forzar\n\nNUNCA cantes sin calentar. Es como correr sin estirar.",
        },
        {
            "title": "Afinación y detección de notas",
            "order": 3, "level": "beginner", "lesson_type": "practice", "xp_reward": 40, "duration_minutes": 12,
            "video_url": "https://www.youtube.com/watch?v=mJDl6bsHTfI",
            "description": "Usa el micrófono de MelodyPath para practicar cantar notas afinadas.",
            "content": "## Ejercicio con MelodyPath\n\n1. Ve a **Práctica Libre** y activa el micrófono\n2. Canta una nota larga \"Aaa\" y observa qué nota detecta\n3. Intenta mantener la aguja del afinador en el centro (±10 cents)\n4. Practica cada nota de la escala: Do, Re, Mi, Fa, Sol, La, Si\n\nLa clave es escuchar la nota antes de cantarla.",
        },
        {
            "title": "Karaoke: canta tus primeras canciones",
            "order": 4, "level": "beginner", "lesson_type": "practice", "xp_reward": 50, "duration_minutes": 15,
            "video_url": "https://www.youtube.com/watch?v=SgBl3eFYjV0",
            "description": "Practica cantando con el modo Karaoke de MelodyPath. Empieza con Feliz Cumpleaños.",
            "content": "## Tu primera canción\n\nVe a la sección **Karaoke** en el menú lateral.\n\n1. Empieza con **Feliz Cumpleaños** (Principiante)\n2. Activa el micrófono y canta siguiendo las notas\n3. Intenta conseguir al menos 60% de precisión\n4. Cuando domines esta, pasa a **Estrellita dónde estás**\n\nNo te preocupes por la perfección — lo importante es la práctica constante.",
        },
        {
            "title": "Registro vocal y extensión",
            "order": 5, "level": "intermediate", "lesson_type": "theory", "xp_reward": 60, "duration_minutes": 18,
            "video_url": "https://www.youtube.com/watch?v=dFjpk_lKfGE",
            "description": "Descubre tu tipo de voz (soprano, alto, tenor, bajo) y cómo ampliar tu rango.",
            "content": "## Tipos de voz\n\n| Tipo | Rango aproximado |\n|------|------------------|\n| Soprano | Do4 — Do6 |\n| Mezzosoprano | La3 — La5 |\n| Alto | Fa3 — Fa5 |\n| Tenor | Do3 — Do5 |\n| Barítono | La2 — La4 |\n| Bajo | Mi2 — Mi4 |\n\nUsa **Práctica Libre** para encontrar tu nota más grave y más aguda cómodas.",
        },
        {
            "title": "Técnicas avanzadas: vibrato y melismas",
            "order": 6, "level": "advanced", "lesson_type": "practice", "xp_reward": 80, "duration_minutes": 25, "is_premium": True,
            "video_url": "https://www.youtube.com/watch?v=T50U8bPn8TM",
            "description": "Agrega vibrato natural y ornamentos melódicos a tu canto.",
            "content": "## Vibrato\n\nEl vibrato es una oscilación natural de la nota (±0.5 tono). NO es un temblor.\n\n### Ejercicio\n1. Canta una nota larga \"Aaa\" sostenida\n2. Relaja la garganta completamente\n3. El vibrato aparece naturalmente cuando no hay tensión\n\n## Melisma\nCantar varias notas sobre una misma sílaba (como Beyoncé o Mariah Carey). Empieza con 2 notas por sílaba y ve subiendo.",
        },
    ],
}

total_created = 0
total_updated = 0

for instrument_name, lessons in LESSONS.items():
    try:
        instrument = Instrument.objects.get(name=instrument_name)
    except Instrument.DoesNotExist:
        print(f"  ! Instrumento '{instrument_name}' no encontrado, saltando...")
        continue

    prev_lesson = None
    for data in lessons:
        is_premium = data.pop("is_premium", False)
        lesson, created = Lesson.objects.update_or_create(
            title=data["title"],
            instrument=instrument,
            defaults={
                **data,
                "is_premium": is_premium,
                "prerequisite": prev_lesson,
                "is_active": True,
            }
        )
        if created:
            total_created += 1
            print(f"  + [{instrument_name}] {data['title']}")
        else:
            total_updated += 1
            print(f"  ~ [{instrument_name}] {data['title']} (actualizada)")

        prev_lesson = lesson

print(f"\n{total_created} lecciones creadas, {total_updated} actualizadas.")
print(f"Total en BD: {Lesson.objects.filter(is_active=True).count()}")

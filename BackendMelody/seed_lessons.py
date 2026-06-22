"""
Seed completo de lecciones para MelodyPath.
Ejecutar con: python seed_lessons.py
"""
import django, os, sys
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "melodypath.settings")
if sys.stdout.encoding != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
django.setup()

from apps.instruments.models import Instrument
from apps.lessons.models import Lesson
from apps.exercises.models import Exercise
from apps.users.models import User

piano    = Instrument.objects.filter(name="Piano").first()
guitarra = Instrument.objects.filter(name="Guitarra").first()
bateria  = Instrument.objects.filter(name__icontains="bater").first()
canto    = Instrument.objects.filter(name="Canto").first()
admin_user = User.objects.filter(role="admin").first()

LECCIONES = [
    # ─── PIANO ──────────────────────────────────────────────
    dict(instrument=piano, level="beginner", lesson_type="theory", order=1,
         title="Las notas musicales",
         description="Aprende las 7 notas basicas: Do, Re, Mi, Fa, Sol, La, Si.",
         content="Las notas musicales son los sonidos basicos de la musica occidental. En el piano las teclas blancas representan Do-Re-Mi-Fa-Sol-La-Si y las negras son sostenidos y bemoles.",
         xp_reward=50, duration_minutes=15),

    dict(instrument=piano, level="beginner", lesson_type="theory", order=2,
         title="Las teclas blancas y negras",
         description="Identifica cada tecla del piano y su nombre musical.",
         content="El piano tiene 88 teclas. Los grupos de 2 teclas negras te ayudan a orientarte: el Do siempre esta a la izquierda del grupo de 2 negras. Aprende a reconocer cualquier nota de forma rapida.",
         xp_reward=50, duration_minutes=10),

    dict(instrument=piano, level="beginner", lesson_type="theory", order=3,
         title="El ritmo y el compas",
         description="Entiende que es el compas 4/4 y como leer el ritmo.",
         content="El ritmo organiza los sonidos en el tiempo. El compas 4/4 tiene 4 tiempos por compas. Figuras: redonda=4 tiempos, blanca=2, negra=1, corchea=0.5.",
         xp_reward=50, duration_minutes=20),

    dict(instrument=piano, level="beginner", lesson_type="practice", order=4,
         title="Postura y posicion en el piano",
         description="Aprende la postura correcta para tocar piano sin lesiones.",
         content="Sientate derecho con los pies apoyados. Dedos curvados como sosteniendo una pelota. Munecas relajadas al nivel de las teclas. Numeracion: pulgar=1, indice=2, medio=3, anular=4, menique=5.",
         xp_reward=60, duration_minutes=25),

    dict(instrument=piano, level="beginner", lesson_type="practice", order=5,
         title="Escala de Do mayor",
         description="Practica la escala mas basica del piano con ambas manos.",
         content="La escala de Do mayor usa solo teclas blancas: Do-Re-Mi-Fa-Sol-La-Si-Do. Empieza con mano derecha, pulgar en Do. Practica lento a 60 BPM antes de subir velocidad.",
         xp_reward=75, duration_minutes=15),

    dict(instrument=piano, level="intermediate", lesson_type="theory", order=6,
         title="Escalas mayores y menores",
         description="Domina el patron de tonos y semitonos de las escalas.",
         content="Escala mayor: patron T-T-S-T-T-T-S. Escala menor natural: T-S-T-T-S-T-T. Cada escala mayor tiene una relativa menor que comparte las mismas notas (Do mayor / La menor).",
         xp_reward=100, duration_minutes=30),

    dict(instrument=piano, level="intermediate", lesson_type="theory", order=7,
         title="Acordes basicos: mayor y menor",
         description="Construye tus primeros acordes y entiende la diferencia.",
         content="Un acorde se forma con 3 notas (triada). Acorde mayor: Do-Mi-Sol. Acorde menor: La-Do-Mi. La diferencia esta en la tercera: mayor sube 4 semitonos, menor sube 3.",
         xp_reward=100, duration_minutes=20),

    dict(instrument=piano, level="intermediate", lesson_type="practice", order=8,
         title="Progresion I-IV-V",
         description="Toca la progresion de acordes mas usada en la musica.",
         content="La progresion I-IV-V en Do mayor: Do mayor - Fa mayor - Sol mayor. Es la base de miles de canciones de rock, pop y blues. Practica el cambio fluido entre los tres acordes.",
         xp_reward=120, duration_minutes=25),

    dict(instrument=piano, level="advanced", lesson_type="theory", order=9,
         title="Armonia: septimas y extensiones",
         description="Enriquece tus acordes con septimas y tensiones.",
         content="Los acordes de septima anaden una cuarta nota: Do-Mi-Sol-Si (Cmaj7). Las tensiones (9a, 11a, 13a) dan color jazistico. Aprende cuando usarlos para mayor expresividad.",
         xp_reward=200, duration_minutes=30, is_premium=True),

    dict(instrument=piano, level="advanced", lesson_type="practice", order=10,
         title="Improvisacion sobre blues de 12 compases",
         description="Aplica la escala de blues para improvisar.",
         content="El blues de 12 compases sigue I7-IV7-V7. La escala de blues (Do-Eb-Fa-F#-Sol-Bb) da las notas perfectas. Escucha el groove antes de improvisar.",
         xp_reward=250, duration_minutes=40, is_premium=True),

    # ─── GUITARRA ───────────────────────────────────────────
    dict(instrument=guitarra, level="beginner", lesson_type="theory", order=1,
         title="Partes de la guitarra",
         description="Conoce los componentes principales de tu guitarra.",
         content="Cuerpo, mastil, trastes, cuerdas, clavijas y puente. 6 cuerdas afinadas: Mi-La-Re-Sol-Si-Mi (de grave a agudo). Los trastes dividen el mastil en semitonos.",
         xp_reward=40, duration_minutes=10),

    dict(instrument=guitarra, level="beginner", lesson_type="theory", order=2,
         title="Como leer un diagrama de acordes",
         description="Aprende a interpretar los diagramas para guitarra.",
         content="Las lineas verticales son cuerdas (6 a 1), las horizontales son trastes. Los puntos indican donde poner los dedos. X=no tocar, O=cuerda al aire.",
         xp_reward=50, duration_minutes=10),

    dict(instrument=guitarra, level="beginner", lesson_type="practice", order=3,
         title="Tu primer acorde: La Mayor",
         description="Aprende a tocar el acorde de La Mayor (A).",
         content="Digitacion: cuerdas 2, 3 y 4 en el traste 2. Dedos: indice en cuerda 4, medio en cuerda 3, anular en cuerda 2. La cuerda 6 no se toca (X). Cuerdas 1 y 5 al aire.",
         xp_reward=75, duration_minutes=30),

    dict(instrument=guitarra, level="beginner", lesson_type="practice", order=4,
         title="Tus primeros 3 acordes: Em, Am, G",
         description="Domina tres acordes faciles y toca tu primera cancion.",
         content="Em (Mi menor): dedos en 5ta y 6ta cuerda traste 2. Am (La menor): similar a La Mayor pero con forma A. G mayor: posicion abierta con 3 dedos. Con estos tres acordes puedes tocar cientos de canciones.",
         xp_reward=75, duration_minutes=20),

    dict(instrument=guitarra, level="beginner", lesson_type="practice", order=5,
         title="Strumming: patron basico de rasgueo",
         description="Aprende el ritmo de rasgueo mas usado en guitarra acustica.",
         content="Patron basico: abajo-abajo-arriba-abajo-arriba (D-D-U-D-U). Practica primero sin mano izquierda, solo el movimiento de muneca. La clave es la relajacion y constancia del tempo.",
         xp_reward=75, duration_minutes=15),

    dict(instrument=guitarra, level="intermediate", lesson_type="theory", order=6,
         title="La escala pentatonica menor",
         description="La escala mas usada para solos de rock, blues y pop.",
         content="La pentatonica menor tiene 5 notas: 1-b3-4-5-b7. En La menor: La-Do-Re-Mi-Sol. Aprende la primera posicion (caja) y usala para improvisar sobre cualquier cancion en La menor.",
         xp_reward=120, duration_minutes=25),

    dict(instrument=guitarra, level="intermediate", lesson_type="practice", order=7,
         title="Barre chords: Fa mayor y Si menor",
         description="Domina los acordes cejilla para tocar en cualquier tonalidad.",
         content="FA mayor: cejilla en traste 1 con forma de E mayor. SI menor: cejilla en traste 2 con forma de Am. La clave es la presion constante del indice sobre todas las cuerdas.",
         xp_reward=150, duration_minutes=30),

    dict(instrument=guitarra, level="advanced", lesson_type="theory", order=8,
         title="Modos de la escala mayor",
         description="Explora los 7 modos griegos y sus colores musicales.",
         content="Jonico (mayor), Dorico, Frigio, Lidio, Mixolidio, Eolico (menor natural), Locrio. Cada modo tiene su propio color: Dorico=blues/jazz, Frigio=flamenco, Lidio=cinematico.",
         xp_reward=200, duration_minutes=35, is_premium=True),

    dict(instrument=guitarra, level="advanced", lesson_type="practice", order=9,
         title="Fingerpicking: patron Travis picking",
         description="Tecnica de fingerpicking usada en folk, country y clasica.",
         content="El Travis picking alterna el pulgar entre dos cuerdas de bajo mientras los dedos tocan la melodia. Pulgar: cuerdas 4-6. Dedos: cuerdas 1-3. Practica a 60 BPM antes de subir el tempo.",
         xp_reward=250, duration_minutes=40, is_premium=True),

    # ─── BATERIA ────────────────────────────────────────────
    dict(instrument=bateria, level="beginner", lesson_type="theory", order=1,
         title="Las piezas del set de bateria",
         description="Conoce cada componente de la bateria y su funcion.",
         content="Set basico: bombo (pie derecho), caja (2do y 4to tiempo), hi-hat (pie izquierdo y mano derecha), tom-tom (fills), platillo crash (acentos), platillo ride (groove).",
         xp_reward=50, duration_minutes=10),

    dict(instrument=bateria, level="beginner", lesson_type="practice", order=2,
         title="Coordinacion basica de bateria",
         description="Desarrolla la coordinacion mano-pie fundamental.",
         content="Empieza solo con hi-hat (todas las corcheas) + bombo en 1 y 3 + caja en 2 y 4. Practica a 60 BPM hasta que salga automatico antes de subir el tempo.",
         xp_reward=60, duration_minutes=20),

    dict(instrument=bateria, level="beginner", lesson_type="practice", order=3,
         title="Tu primer groove: rock basico",
         description="Aprende el ritmo de rock mas fundamental en 4/4.",
         content="Hi-hat en cada corchea, caja en 2 y 4, bombo en 1 y 3. Este patron es la base de miles de canciones de rock y pop. La clave es mantener el tempo estable.",
         xp_reward=75, duration_minutes=20),

    dict(instrument=bateria, level="beginner", lesson_type="practice", order=4,
         title="Rudimentos: single y double stroke",
         description="Los rudimentos son el abecedario del baterista.",
         content="Single stroke: R-L-R-L. Double stroke: R-R-L-L. Practica primero en una almohada antes de ir al parche. Empieza a 40 BPM y sube gradualmente semana a semana.",
         xp_reward=75, duration_minutes=15),

    dict(instrument=bateria, level="intermediate", lesson_type="practice", order=5,
         title="Fills: adornos de 1 compas",
         description="Aprende a hacer fills para conectar secciones de una cancion.",
         content="Fill basico: Tom agudo → Tom medio → Tom grave → Caja. Toca el fill en el ultimo compas de cada frase de 8. El timing es mas importante que la velocidad.",
         xp_reward=120, duration_minutes=25),

    dict(instrument=bateria, level="intermediate", lesson_type="theory", order=6,
         title="Grooves de funk y shuffle",
         description="Expande tu vocabulario ritmico con funk y shuffle.",
         content="Funk: acento en el '1' y hi-hat abierto. Shuffle: ritmo de tresillo (1-trip-let). El shuffle de blues es esencial para tocar con bandas. El 'swing' del jazz tambien usa este patron.",
         xp_reward=150, duration_minutes=30),

    dict(instrument=bateria, level="advanced", lesson_type="practice", order=7,
         title="Polirritmos: 3 contra 4",
         description="Desarrolla la independencia maxima con ritmos simultaneos.",
         content="Polirritmo 3:4 — una mano toca 3 pulsos mientras la otra toca 4. LCM(3,4)=12 subdivisiones. Fundamental en jazz y musica africana. Requiere paciencia y practica diaria.",
         xp_reward=250, duration_minutes=40, is_premium=True),

    # ─── CANTO ──────────────────────────────────────────────
    dict(instrument=canto, level="beginner", lesson_type="theory", order=1,
         title="Anatomia de la voz: como funciona",
         description="Entiende el mecanismo vocal para cantar de forma sana.",
         content="La voz se produce cuando el aire hace vibrar las cuerdas vocales en la laringe. La resonancia en pecho, garganta y cabeza da el timbre unico de cada voz. Cuidar la hidratacion es fundamental.",
         xp_reward=50, duration_minutes=10),

    dict(instrument=canto, level="beginner", lesson_type="practice", order=2,
         title="Respiracion diafragmatica",
         description="La base de toda tecnica vocal: respirar correctamente.",
         content="Mano en el pecho y otra en el abdomen. Inhala: solo debe moverse el abdomen. Exhala con 's' sostenida. Practica 5 minutos diarios. Sin buena respiracion no hay buena voz.",
         xp_reward=60, duration_minutes=15),

    dict(instrument=canto, level="beginner", lesson_type="practice", order=3,
         title="Calentamiento vocal: semitonos",
         description="Ejercicios esenciales para preparar la voz antes de cantar.",
         content="Ejercicio 1: Lip trill (vibracion de labios) subiendo por semitonos. Ejercicio 2: 'Mmmm' con boca cerrada. Ejercicio 3: escalas de 5 notas con vocal 'a'. Nunca fuerces el registro agudo en frio.",
         xp_reward=60, duration_minutes=10),

    dict(instrument=canto, level="intermediate", lesson_type="theory", order=4,
         title="Registros vocales: pecho, mix y cabeza",
         description="Aprende los tres registros y como pasar entre ellos.",
         content="Voz de pecho: grave y potente. Voz de cabeza: aguda y liviana. Mix voice: la mezcla de ambas, esencial en musica moderna. El passaggio (zona de transicion) se trabaja con ejercicios especificos.",
         xp_reward=120, duration_minutes=25),

    dict(instrument=canto, level="intermediate", lesson_type="practice", order=5,
         title="Afinacion: ejercicios de intervalos",
         description="Mejora tu afinacion cantando intervalos con referencia.",
         content="Empieza con unisono, luego octava, luego quinta. Canta con piano o app de afinador. Grabate y escuchate: el oido propio a veces engana por la resonancia interna.",
         xp_reward=130, duration_minutes=25),

    dict(instrument=canto, level="advanced", lesson_type="theory", order=6,
         title="Belting y tecnica de musical theatre",
         description="La tecnica de belting potente y sana usada en teatro musical.",
         content="El belting proyecta la voz de pecho a registros agudos con potencia controlada. No es gritar: el diafragma sostiene, la laringe baja y la garganta permanece abierta. Ejemplos: Celine Dion, Freddie Mercury.",
         xp_reward=200, duration_minutes=35, is_premium=True),

    dict(instrument=canto, level="advanced", lesson_type="practice", order=7,
         title="Ornamentacion: vibrato y melismas",
         description="Agrega expresividad con vibrato natural y runs vocales.",
         content="Vibrato: oscilacion natural de +/-1 semitono a ~6Hz, se logra relajando la laringe. Melisma: multiples notas por silaba, estilo gospel/R&B. Practica el 'Na-na-na' ascendente para agilidad vocal.",
         xp_reward=250, duration_minutes=40, is_premium=True),
]

print("Creando lecciones...")
creadas = 0
for datos in LECCIONES:
    defaults = {
        "description": datos.get("description", ""),
        "content": datos.get("content", ""),
        "xp_reward": datos.get("xp_reward", 50),
        "duration_minutes": datos.get("duration_minutes", 15),
        "is_active": True,
        "is_premium": datos.get("is_premium", False),
        "lesson_type": datos["lesson_type"],
        "order": datos["order"],
        "level": datos["level"],
        "instrument": datos["instrument"],
    }
    if admin_user:
        defaults["created_by"] = admin_user

    lesson, created = Lesson.objects.get_or_create(
        title=datos["title"],
        defaults=defaults,
    )
    estado = "NUEVA" if created else "ya existia"
    creadas += 1 if created else 0
    print(f"  [{datos['instrument']}] {datos['level']} — {datos['title']} ({estado})")

print(f"\nLecciones nuevas: {creadas}")
print(f"Total en BD: {Lesson.objects.count()}")

# Resumen por instrumento y nivel
print("\nResumen:")
for inst in [piano, guitarra, bateria, canto]:
    if inst:
        total = Lesson.objects.filter(instrument=inst).count()
        print(f"  {inst.name}: {total} lecciones")

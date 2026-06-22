from datetime import timedelta
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone

class UserManager(BaseUserManager):
    def create_user(self, email, name, password=None, **extra):
        if not email:
            raise ValueError("El correo es obligatorio")
        email = self.normalize_email(email)
        user = self.model(email=email, name=name, **extra)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, name, password=None, **extra):
        extra.setdefault("role", "admin")
        extra.setdefault("is_staff", True)
        extra.setdefault("is_superuser", True)
        return self.create_user(email, name, password, **extra)


class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = [("user", "Usuario"), ("admin", "Administrador"), ("premium", "Premium")]

    email = models.EmailField(unique=True)
    name = models.CharField(max_length=150)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default="user")
    avatar = models.ImageField(upload_to="avatars/", null=True, blank=True)
    bio = models.CharField(max_length=300, blank=True, default="")

    # Musical profile
    instrument = models.ForeignKey(
        "instruments.Instrument", null=True, blank=True,
        on_delete=models.SET_NULL, related_name="users"
    )
    level = models.PositiveIntegerField(default=1)
    xp = models.PositiveIntegerField(default=0)
    xp_next = models.PositiveIntegerField(default=1000)
    streak = models.PositiveIntegerField(default=0)
    last_practice = models.DateField(null=True, blank=True)

    # Premium
    is_premium = models.BooleanField(default=False)
    premium_until = models.DateTimeField(null=True, blank=True)

    # Initial assessment
    initial_assessment_done = models.BooleanField(default=False)
    initial_level = models.CharField(max_length=20, blank=True,
        choices=[("beginner","Principiante"),("intermediate","Intermedio"),("advanced","Avanzado")])

    # Django required
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(auto_now_add=True)

    objects = UserManager()
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    class Meta:
        verbose_name = "Usuario"
        verbose_name_plural = "Usuarios"
        ordering = ["-date_joined"]

    def __str__(self):
        return f"{self.name} <{self.email}>"

    def add_xp(self, amount: int):
        self.xp += amount
        while self.xp >= self.xp_next:
            self.xp -= self.xp_next
            self.level += 1
            self.xp_next = int(self.xp_next * 1.5)
        self.register_practice()
        self.save(update_fields=["xp", "level", "xp_next", "streak", "last_practice"])
        try:
            self._log_daily_progress(amount)
        except Exception:
            import logging
            logging.getLogger(__name__).warning("Failed to log daily progress", exc_info=True)
        try:
            from apps.gamification.services import check_and_award_badges
            check_and_award_badges(self)
        except Exception:
            import logging
            logging.getLogger(__name__).warning("Failed to check/award badges", exc_info=True)
        return self.level

    def _log_daily_progress(self, xp_amount: int):
        """Acumula el XP ganado hoy en ProgressRecord (apps.progress).
        Antes este modelo nunca se llenaba en ningún lado, así que el
        historial de progreso y el ranking semanal real no tenían de dónde
        sacar datos. Se llama desde add_xp(), que ya se ejecuta en cada
        ejercicio, lección, evaluación de módulo y análisis de audio."""
        from apps.progress.models import ProgressRecord
        today = timezone.localdate()
        record, _ = ProgressRecord.objects.get_or_create(user=self, date=today)
        record.xp_earned = (record.xp_earned or 0) + xp_amount
        record.save(update_fields=["xp_earned"])

    def register_practice(self):
        """Actualiza la racha de días consecutivos de práctica.
        Antes este campo solo se leía y nunca se escribía, así que se quedaba
        en 0 para siempre. Se llama cada vez que el usuario gana XP (ejercicio,
        lección, evaluación, análisis de audio), que es una señal confiable de
        que practicó hoy."""
        today = timezone.localdate()
        if self.last_practice == today:
            return  # ya se contó hoy
        if self.last_practice == today - timedelta(days=1):
            self.streak += 1
        else:
            self.streak = 1
        self.last_practice = today

    @property
    def avatar_initial(self):
        return self.name[0].upper() if self.name else "?"


class Notification(models.Model):
    """Notificaciones enviadas por el admin (HU-025).

    Antes esto vivía en una lista de Python en memoria a nivel de módulo
    (`_NOTIFICATIONS` en admin_views.py). Eso se pierde en cada reinicio del
    servidor y, más importante, no funciona con más de un worker: el
    docker-compose del proyecto corre gunicorn con --workers 2, así que una
    notificación creada por el worker A nunca aparecería en una petición
    atendida por el worker B (cada proceso tiene su propia memoria). Pasarlo
    a un modelo real lo arregla."""
    TYPE_CHOICES = [("info", "Info"), ("success", "Éxito"), ("warning", "Advertencia"), ("error", "Error")]

    title = models.CharField(max_length=200)
    message = models.TextField()
    notif_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default="info")
    sent_by = models.ForeignKey(
        "users.User", null=True, on_delete=models.SET_NULL, related_name="sent_notifications"
    )
    target_user = models.ForeignKey(
        "users.User", null=True, blank=True, on_delete=models.SET_NULL, related_name="received_notifications"
    )
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Notificación"
        ordering = ["-created_at"]

    def __str__(self):
        return f"[{self.notif_type}] {self.title}"

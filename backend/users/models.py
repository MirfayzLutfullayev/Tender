from django.contrib.auth.models import AbstractUser
from django.db import models


class Organization(models.Model):
    """Davlat tashkiloti yoki sotuvchi tashkilot."""

    class Type(models.TextChoices):
        BUYER  = 'buyer',  'Buyurtmachi'
        SELLER = 'seller', 'Sotuvchi'

    name        = models.CharField('Tashkilot nomi', max_length=255)
    short_name  = models.CharField('Qisqa nom', max_length=80, blank=True)
    stir        = models.CharField('STIR', max_length=9, unique=True)
    legal_type  = models.CharField('Huquqiy maqomi', max_length=80,
                                   default='MChJ',
                                   help_text="Davlat tashkiloti / MChJ / OAJ ...")
    org_type    = models.CharField('Tashkilot turi', max_length=10,
                                   choices=Type.choices, default=Type.BUYER)
    address     = models.CharField('Manzil', max_length=255)
    region      = models.CharField('Hudud', max_length=80)
    phone       = models.CharField('Telefon', max_length=30, blank=True)
    email       = models.EmailField('Email', blank=True)
    website     = models.CharField('Veb-sayt', max_length=120, blank=True)
    director    = models.CharField('Rahbar (F.I.SH)', max_length=120, blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']
        verbose_name = 'Tashkilot'
        verbose_name_plural = 'Tashkilotlar'

    def __str__(self):
        return f'{self.name} ({self.stir})'


class User(AbstractUser):
    """Foydalanuvchi. AbstractUser dan kengaytirilgan, rol va tashkilot bilan."""

    class Role(models.TextChoices):
        ADMIN     = 'admin',     'Administrator'
        BUYER     = 'buyer',     'Buyurtmachi'
        SELLER    = 'seller',    'Sotuvchi'
        INSPECTOR = 'inspector', 'Nazorat organi'

    role         = models.CharField('Rol', max_length=20,
                                    choices=Role.choices, default=Role.BUYER)
    full_name    = models.CharField('To\'liq F.I.SH', max_length=200, blank=True)
    phone        = models.CharField('Telefon', max_length=30, blank=True)
    position     = models.CharField('Lavozim', max_length=120, blank=True)
    organization = models.ForeignKey(
        Organization, null=True, blank=True,
        on_delete=models.SET_NULL, related_name='users',
        verbose_name='Tashkilot',
    )

    class Meta:
        verbose_name = 'Foydalanuvchi'
        verbose_name_plural = 'Foydalanuvchilar'

    def __str__(self):
        return self.full_name or self.username

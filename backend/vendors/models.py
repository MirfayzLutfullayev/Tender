from django.db import models

from users.models import Organization


class VendorProfile(models.Model):
    """Sotuvchi tashkilot — Organization (org_type=seller) ustiga vendor reyting maydonlari."""

    class Sector(models.TextChoices):
        BUILD  = 'build',  'Qurilish'
        IT     = 'it',     'IT'
        MED    = 'med',    'Tibbiyot'
        EDU    = 'edu',    'Ta\'lim'
        FOOD   = 'food',   'Oziq-ovqat'
        TRANS  = 'trans',  'Transport'
        OFFICE = 'office', 'Ofis'

    organization = models.OneToOneField(
        Organization, on_delete=models.CASCADE,
        related_name='vendor_profile', verbose_name='Tashkilot',
    )
    sector               = models.CharField('Soha', max_length=10, choices=Sector.choices)
    rating               = models.DecimalField('AI reyting (0-5)', max_digits=3, decimal_places=2, default=0)
    contracts_done       = models.PositiveIntegerField('Bajarilgan shartnomalar', default=0)
    completion_rate      = models.PositiveSmallIntegerField('O\'z vaqtida ijro %', default=0)
    quality_score        = models.DecimalField('Sifat ko\'rsatkichi', max_digits=3, decimal_places=2, default=0)
    communication_score  = models.DecimalField('Muloqot bahosi',     max_digits=3, decimal_places=2, default=0)
    embedding            = models.JSONField('OpenAI embedding (cached)', null=True, blank=True)
    embedding_text       = models.TextField('Embedding asoslangan matn', blank=True)
    is_verified          = models.BooleanField('Tasdiqlangan', default=False)
    created_at           = models.DateTimeField(auto_now_add=True)
    updated_at           = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-rating', 'organization__name']
        verbose_name = 'Sotuvchi profili'
        verbose_name_plural = 'Sotuvchi profillari'

    def __str__(self):
        return f'{self.organization.name} (★ {self.rating})'


class VendorProduct(models.Model):
    """Sotuvchining tovar/xizmat katalogi."""
    vendor       = models.ForeignKey(VendorProfile, on_delete=models.CASCADE,
                                      related_name='products')
    name         = models.CharField('Tovar/xizmat nomi', max_length=200)
    price_range  = models.CharField('Narx oraliqi', max_length=80, blank=True,
                                     help_text="Masalan: 100 mln–2 mlrd so'm")
    description  = models.TextField('Tavsif', blank=True)
    created_at   = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class VendorReview(models.Model):
    """Sotuvchi haqida sharh (avvalgi mijozdan)."""
    vendor     = models.ForeignKey(VendorProfile, on_delete=models.CASCADE,
                                    related_name='reviews')
    author     = models.CharField('Muallif (tashkilot)', max_length=200)
    stars      = models.PositiveSmallIntegerField('Yulduzlar', default=5)
    text       = models.TextField('Matn')
    date       = models.DateField('Sana')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date']

    def __str__(self):
        return f'{self.author} → {self.vendor} ({self.stars}★)'


class VendorHistory(models.Model):
    """Sotuvchining tarixi (yopiq shartnomalar arxivi)."""

    class Status(models.TextChoices):
        DONE        = 'done',        'Bajarilgan'
        IN_PROGRESS = 'in_progress', 'Jarayonda'
        CANCELLED   = 'cancelled',   'Bekor qilingan'

    vendor         = models.ForeignKey(VendorProfile, on_delete=models.CASCADE,
                                        related_name='history')
    contract_no    = models.CharField('Shartnoma №', max_length=40)
    date           = models.DateField('Sana')
    sum            = models.DecimalField('Summa (so\'m)', max_digits=18, decimal_places=2)
    customer_name  = models.CharField('Buyurtmachi tashkilot', max_length=200)
    subject        = models.CharField('Mavzu', max_length=300, blank=True)
    status         = models.CharField('Holati', max_length=15,
                                       choices=Status.choices, default=Status.DONE)
    rating         = models.DecimalField('Buyurtmachi bahosi', max_digits=3, decimal_places=2,
                                          null=True, blank=True)

    class Meta:
        ordering = ['-date']
        verbose_name_plural = 'Sotuvchi tarixi'

    def __str__(self):
        return f'{self.contract_no} — {self.customer_name}'

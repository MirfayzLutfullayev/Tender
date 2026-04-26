from django.db import models

from users.models import Organization
from vendors.models import VendorProfile


class Contract(models.Model):
    """Davlat xarid shartnomasi (1-6 bosqichlik kuzatuvi)."""

    STAGE_CHOICES = [
        (1, "Tender e'loni"),
        (2, "Takliflar qabuli"),
        (3, "G'olibni aniqlash"),
        (4, "Shartnoma imzolash"),
        (5, "Ijro nazorati"),
        (6, "Yakunlash"),
    ]

    no            = models.CharField('Shartnoma №', max_length=40, unique=True)
    subject       = models.CharField('Mavzu', max_length=400)
    description   = models.TextField('Tavsif', blank=True)

    customer      = models.ForeignKey(
        Organization, on_delete=models.PROTECT,
        related_name='contracts_as_customer',
        verbose_name='Buyurtmachi tashkilot',
    )
    executor      = models.ForeignKey(
        VendorProfile, on_delete=models.PROTECT,
        related_name='contracts_as_executor',
        verbose_name='Ijrochi sotuvchi',
    )

    sum           = models.DecimalField('Yakuniy summa', max_digits=18, decimal_places=2)
    start_price   = models.DecimalField('Boshlang\'ich narx', max_digits=18, decimal_places=2,
                                          null=True, blank=True)
    spent         = models.DecimalField('Sarflangan', max_digits=18, decimal_places=2, default=0)

    signed_at     = models.DateField('Imzolangan sana')
    deadline      = models.DateField('Yakunlash muddati')

    stage         = models.PositiveSmallIntegerField('Bosqich', choices=STAGE_CHOICES, default=1)
    progress      = models.PositiveSmallIntegerField('Ijro %', default=0)
    delayed       = models.BooleanField('Kechikkanmi', default=False)

    participants_count = models.PositiveSmallIntegerField('Ishtirokchilar soni', default=0)
    winner_score       = models.PositiveSmallIntegerField('G\'olib bali', null=True, blank=True)
    winner_reason      = models.CharField('G\'olib bo\'lish sababi', max_length=400, blank=True)
    next_step          = models.CharField('Keyingi qadam', max_length=400, blank=True)

    created_at    = models.DateTimeField(auto_now_add=True)
    updated_at    = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-signed_at']
        verbose_name = 'Shartnoma'
        verbose_name_plural = 'Shartnomalar'

    def __str__(self):
        return f'{self.no} — {self.subject[:50]}'


class Milestone(models.Model):
    """Shartnomaning vaqt o'qi (timeline) elementi."""
    contract  = models.ForeignKey(Contract, on_delete=models.CASCADE,
                                   related_name='milestones')
    title     = models.CharField('Sarlavha', max_length=300)
    date      = models.DateField('Sana')
    done      = models.BooleanField('Bajarilgan', default=False)
    is_current= models.BooleanField('Joriy bosqich', default=False)
    delayed   = models.BooleanField('Kechikkan', default=False)
    order     = models.PositiveSmallIntegerField('Tartib', default=0)

    class Meta:
        ordering = ['order', 'date']

    def __str__(self):
        return f'{self.contract.no} · {self.title}'


class Document(models.Model):
    """Shartnomaga ilova qilingan hujjat."""
    contract   = models.ForeignKey(Contract, on_delete=models.CASCADE,
                                    related_name='documents')
    name       = models.CharField('Hujjat nomi', max_length=300)
    file       = models.FileField('Fayl', upload_to='contracts/%Y/%m/', null=True, blank=True)
    kb_size    = models.PositiveIntegerField('Hajmi (KB)', default=0)
    uploaded_at= models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return self.name

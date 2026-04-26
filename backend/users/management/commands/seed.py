"""Demo ma'lumotlar bilan ma'lumotlar bazasini to'ldirish.
Frontend'dagi mockData.js bilan bir xil narsalarni yaratadi.

Foydalanish:  python manage.py seed
"""
from datetime import date, timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import transaction

from users.models import Organization
from vendors.models import VendorProfile, VendorProduct, VendorReview, VendorHistory
from contracts.models import Contract, Milestone, Document
from procurement.models import AIAlert

User = get_user_model()


class Command(BaseCommand):
    help = "Demo ma'lumotlar bilan bazani to'ldirish (Vazirlik, sotuvchilar, shartnomalar, AI alerts)"

    def add_arguments(self, parser):
        parser.add_argument('--reset', action='store_true', help='Avval barcha demo yozuvlarni o\'chirish')

    @transaction.atomic
    def handle(self, *args, **opts):
        if opts['reset']:
            self.stdout.write("Eski ma'lumotlar o'chirilmoqda...")
            AIAlert.objects.all().delete()
            Document.objects.all().delete()
            Milestone.objects.all().delete()
            Contract.objects.all().delete()
            VendorHistory.objects.all().delete()
            VendorReview.objects.all().delete()
            VendorProduct.objects.all().delete()
            VendorProfile.objects.all().delete()
            Organization.objects.all().delete()
            User.objects.exclude(is_superuser=True).delete()

        self.stdout.write("Demo ma'lumotlar yaratilmoqda...")

        # ── 1. Buyurtmachi tashkilot ──
        ministry, _ = Organization.objects.get_or_create(
            stir='200000001',
            defaults=dict(
                name="O'zbekiston Respublikasi Sog'liqni saqlash vazirligi",
                short_name="Sog'liqni saqlash vazirligi",
                org_type=Organization.Type.BUYER,
                legal_type='Davlat tashkiloti',
                address="Toshkent shahri, Mirobod tumani, A. Navoiy ko'chasi 12",
                region='Toshkent sh.',
                phone='+998 71 241 12 00',
                email='info@minzdrav.uz',
                website='minzdrav.uz',
                director='A. Saidov (vazir)',
            ),
        )

        # ── 2. Demo foydalanuvchilar (4 ta rol) — vendor orgini keyin bog'lab qo'yamiz ──

        # ── 3. Sotuvchi tashkilotlar ──
        vendors_data = [
            dict(name='BuildPro MChJ', stir='301245678', sector='build', region='Toshkent sh.',
                 director='R. Tursunov', phone='+998 71 200 11 22',
                 address="Yunusobod tumani, Amir Temur 45",
                 rating=Decimal('4.6'), contracts_done=42, completion_rate=96,
                 quality_score=Decimal('4.5'), communication_score=Decimal('4.7'),
                 products=[("Ko'p qavatli bino qurilishi", '10–500 mlrd so\'m'),
                           ("Ichki ta'mirlash ishlari", '200 mln–2 mlrd so\'m'),
                           ('Sanitariya tizimi', '50–800 mln so\'m')],
                 reviews=[
                     ("Sog'liqni saqlash vazirligi", 5, "O'z vaqtida va sifatli bajardi.", '2025-12-15'),
                     ('Toshkent hokimligi', 4, "Ozgina kechikish bo'ldi, ammo sifat yaxshi.", '2025-04-20'),
                 ]),
            dict(name='MedTech UZ', stir='304012456', sector='med', region='Toshkent sh.',
                 director='D. Ismoilova', phone='+998 71 300 44 55',
                 address="Mirzo Ulug'bek tumani, Mustaqillik 80",
                 rating=Decimal('4.8'), contracts_done=28, completion_rate=100,
                 quality_score=Decimal('4.9'), communication_score=Decimal('4.6'),
                 products=[('MRT apparatlari', '8–25 mlrd so\'m'),
                           ('Ultrasonografiya jihozi', '200 mln–3 mlrd so\'m'),
                           ('Reanimatsiya jihozlari', '100–800 mln so\'m')],
                 reviews=[('Andijon viloyati', 5,
                           "Mukammal xizmat. O'rnatish va trening tezda yakunlandi.", '2025-03-01')]),
            dict(name='DigitalUz', stir='305789012', sector='it', region='Toshkent sh.',
                 director='O. Nurmuhammedov', phone='+998 71 122 33 44',
                 address='Mirobod tumani, IT Park',
                 rating=Decimal('4.4'), contracts_done=35, completion_rate=88,
                 quality_score=Decimal('4.5'), communication_score=Decimal('4.8'),
                 products=[('E-government tizimlari', '500 mln–5 mlrd so\'m'),
                           ('Mobil ilovalar', '80–600 mln so\'m'),
                           ('Bulutli infratuzilma', '300 mln–2 mlrd so\'m')],
                 reviews=[('Adliya vazirligi', 4,
                           'Texnik darajasi yuqori, lekin muddat 3 hafta kechikdi.', '2024-11-05')]),
            dict(name='PharmaCenter', stir='302456789', sector='med', region='Samarqand v.',
                 director='K. Nazarov', phone='+998 66 233 11 00',
                 address="Samarqand sh., Registon ko'ch. 5",
                 rating=Decimal('4.7'), contracts_done=51, completion_rate=94,
                 quality_score=Decimal('4.7'), communication_score=Decimal('4.6'),
                 products=[('Vaktsinalar yetkazib berish', '500 mln–5 mlrd so\'m'),
                           ("Antibiotiklar to'plami", '80–800 mln so\'m'),
                           ('Ambulatoriya dorilari', '50–300 mln so\'m')],
                 reviews=[("Sog'liqni saqlash vazirligi", 5,
                           "Sertifikatlar to'liq, qadoqlash mukammal.", '2025-07-12')]),
            dict(name='OfficePlus', stir='303345678', sector='office', region='Toshkent sh.',
                 director='L. Mahmudova', phone='+998 71 144 22 11',
                 address='Chilonzor tumani, Bunyodkor 14',
                 rating=Decimal('3.9'), contracts_done=67, completion_rate=82,
                 quality_score=Decimal('3.8'), communication_score=Decimal('4.1'),
                 products=[('Ofis mebeli', '30–500 mln so\'m'),
                           ('Konferents-zal jihozi', '100–800 mln so\'m')],
                 reviews=[("Sog'liqni saqlash vazirligi", 4,
                           'Sifatli, lekin yetkazib berish 2 hafta kechikdi.', '2025-08-05')]),
            dict(name='FoodSupply', stir='306123456', sector='food', region='Toshkent v.',
                 director='X. Tojiev', phone='+998 70 555 12 12',
                 address='Qibray tumani, Sanoat 22',
                 rating=Decimal('4.2'), contracts_done=39, completion_rate=90,
                 quality_score=Decimal('4.0'), communication_score=Decimal('4.3'),
                 products=[('Kasalxona oziq-ovqati', '200–800 mln so\'m'),
                           ('Sut mahsulotlari', '50–300 mln so\'m')],
                 reviews=[("Sog'liqni saqlash vazirligi", 4,
                           'Yaxshi sifat, ammo bir necha kun kechikish kuzatildi.', '2025-05-20')]),
            dict(name='TextilePro', stir='307891234', sector='office', region="Farg'ona v.",
                 director='S. Salimova', phone='+998 73 244 11 88',
                 address="Farg'ona sh., Mustaqillik 1",
                 rating=Decimal('4.0'), contracts_done=23, completion_rate=87,
                 quality_score=Decimal('4.1'), communication_score=Decimal('3.9'),
                 products=[('Tibbiy formali kiyim', '100–500 mln so\'m'),
                           ('Choyshab-yostiq jildlari', '30–150 mln so\'m')],
                 reviews=[]),
            dict(name='EduSoft', stir='308456712', sector='edu', region='Toshkent sh.',
                 director="N. Yo'ldoshev", phone='+998 71 199 00 11',
                 address='Yashnobod tumani, IT-Park',
                 rating=Decimal('4.5'), contracts_done=18, completion_rate=94,
                 quality_score=Decimal('4.6'), communication_score=Decimal('4.4'),
                 products=[("O'quv platformalari", '200 mln–1.5 mlrd so\'m'),
                           ('Onlayn imtihon tizimi', '100–600 mln so\'m')],
                 reviews=[("Xalq ta'limi vazirligi", 5,
                           "Texnik qo'llab-quvvatlash a'lo darajada.", '2025-05-15')]),
        ]

        vendor_objects = {}
        for vd in vendors_data:
            org, _ = Organization.objects.get_or_create(
                stir=vd['stir'],
                defaults=dict(
                    name=vd['name'], org_type=Organization.Type.SELLER,
                    legal_type='MChJ', address=vd['address'], region=vd['region'],
                    director=vd['director'], phone=vd['phone'],
                ),
            )
            vp, _ = VendorProfile.objects.get_or_create(
                organization=org,
                defaults=dict(
                    sector=vd['sector'], rating=vd['rating'],
                    contracts_done=vd['contracts_done'],
                    completion_rate=vd['completion_rate'],
                    quality_score=vd['quality_score'],
                    communication_score=vd['communication_score'],
                    is_verified=True,
                ),
            )
            for pname, pprice in vd['products']:
                VendorProduct.objects.get_or_create(
                    vendor=vp, name=pname,
                    defaults={'price_range': pprice},
                )
            for author, stars, text, d in vd['reviews']:
                VendorReview.objects.get_or_create(
                    vendor=vp, author=author, date=date.fromisoformat(d),
                    defaults={'stars': stars, 'text': text},
                )
            vendor_objects[vd['name']] = vp

        # ── 4. Shartnomalar ──
        contracts_data = [
            dict(no='GK-2026-0042', subject="Toshkent shahar 7-poliklinika ta'mirlash",
                 description="Bino fasadi, ichki ta'mir va sanitariya tizimi yangilanishi.",
                 executor='BuildPro MChJ', sum_=Decimal('4200000000'), start_price=Decimal('4500000000'),
                 spent=Decimal('2856000000'),
                 signed='2026-01-15', deadline='2026-08-15', stage=5, progress=68, delayed=False,
                 participants=6, winner_score=92, winner_reason="Eng past narx + tajriba",
                 next_step='Oraliq dalolatnoma — 2026-05-01',
                 milestones=[
                     ('2026-01-15', 'Shartnoma imzolandi', True, False, False),
                     ('2026-02-20', 'Materiallar yetkazildi', True, False, False),
                     ('2026-03-15', 'Demontaj yakunlandi',  True, False, False),
                     ('2026-05-01', 'Qurilish-montaj — joriy bosqich', False, True, False),
                     ('2026-06-30', 'Pardoz ishlari', False, False, False),
                     ('2026-08-15', "Ob'ektni topshirish", False, False, False),
                 ],
                 docs=[("Shartnoma matni.pdf", 412), ("Texnik topshiriq.pdf", 156)]),
            dict(no='GK-2026-0058', subject="MRT apparati yetkazib berish",
                 description="MRT apparati 1.5 Tesla, o'rnatish va xodimlarni o'qitish bilan.",
                 executor='MedTech UZ', sum_=Decimal('12800000000'), start_price=Decimal('13200000000'),
                 spent=Decimal('5376000000'),
                 signed='2026-02-10', deadline='2026-06-10', stage=4, progress=42, delayed=False,
                 participants=4, winner_score=95, winner_reason="Texnik xususiyatlar bo'yicha eng yuqori",
                 next_step='Yetkazib berish — 2026-05-20',
                 milestones=[
                     ('2026-02-10', 'Shartnoma imzolandi', True, False, False),
                     ('2026-03-25', 'Avans 40% to\'landi', True, False, False),
                     ('2026-05-20', 'Apparat yetkazib berilishi', False, True, False),
                     ('2026-06-10', "Trening va topshirish", False, False, False),
                 ],
                 docs=[("Shartnoma matni.pdf", 502)]),
            dict(no='GK-2026-0091', subject="IT tizimi modernizatsiya",
                 description="Vazirlik elektron hujjat aylanishi platformasini yangilash.",
                 executor='DigitalUz', sum_=Decimal('3100000000'), start_price=Decimal('3300000000'),
                 spent=Decimal('1705000000'),
                 signed='2026-02-01', deadline='2026-07-01', stage=5, progress=55, delayed=True,
                 participants=7, winner_score=88, winner_reason="Eng tezkor yetkazish + qo'llab-quvvatlash",
                 next_step='Beta versiya — 2026-05-05 (kechikmoqda)',
                 milestones=[
                     ('2026-02-01', 'Shartnoma imzolandi', True, False, False),
                     ('2026-04-25', 'Sprint #3 — 4 kun kechikmoqda', False, True, True),
                 ],
                 docs=[("Shartnoma matni.pdf", 380)]),
        ]

        for cd in contracts_data:
            executor = vendor_objects.get(cd['executor'])
            if not executor:
                continue
            c, _ = Contract.objects.get_or_create(
                no=cd['no'],
                defaults=dict(
                    subject=cd['subject'], description=cd['description'],
                    customer=ministry, executor=executor,
                    sum=cd['sum_'], start_price=cd['start_price'], spent=cd['spent'],
                    signed_at=date.fromisoformat(cd['signed']),
                    deadline=date.fromisoformat(cd['deadline']),
                    stage=cd['stage'], progress=cd['progress'], delayed=cd['delayed'],
                    participants_count=cd['participants'],
                    winner_score=cd['winner_score'], winner_reason=cd['winner_reason'],
                    next_step=cd['next_step'],
                ),
            )
            for i, (d, t, done, cur, late) in enumerate(cd['milestones']):
                Milestone.objects.get_or_create(
                    contract=c, title=t,
                    defaults=dict(date=date.fromisoformat(d), done=done,
                                  is_current=cur, delayed=late, order=i),
                )
            for name, kb in cd['docs']:
                Document.objects.get_or_create(
                    contract=c, name=name, defaults={'kb_size': kb},
                )

        # ── 5. AI Alerts ──
        alerts_data = [
            ('high',   'price_anomaly',     'GK-2026-0058', "Bozor o'rtacha narxidan 23% yuqori taklif", '2026-04-22', 88),
            ('medium', 'restrictive_terms', 'GK-2026-0127', "Tender shartlari faqat 2 tashkilotga mos kelmoqda", '2026-04-20', 64),
            ('high',   'conflict_interest', 'GK-2026-0091', "Buyurtmachi va ijrochi rahbarlari orasida bog'liqlik", '2026-04-18', 78),
            ('low',    'delay',             'GK-2026-0091', "Sprint #3 4 kun kechikkan", '2026-04-15', 95),
            ('medium', 'repeat',            'GK-2026-0042', "So'nggi 5 tenderda ishtirokchilar doim bir xil", '2026-04-10', 71),
        ]
        for level, type_, contract_no, text, d, conf in alerts_data:
            try:
                contract = Contract.objects.get(no=contract_no)
            except Contract.DoesNotExist:
                contract = None
            AIAlert.objects.get_or_create(
                type=type_, level=level, text=text,
                defaults=dict(contract=contract, confidence=conf,
                              detected_at=date.fromisoformat(d)),
            )

        # ── Demo foydalanuvchilar (vendor orgi tayyor bo'lgach) ──
        buildpro_org = vendor_objects.get('BuildPro MChJ').organization
        demo_users = [
            ('admin',    'admin123', User.Role.ADMIN,     'Administrator',  None),
            ('buyurtma', 'demo123',  User.Role.BUYER,     'A. Karimov',     ministry),
            ('sotuvchi', 'demo123',  User.Role.SELLER,    'R. Tursunov',    buildpro_org),
            ('nazorat',  'demo123',  User.Role.INSPECTOR, 'S. Yusupov',     None),
        ]
        for username, password, role, name, org in demo_users:
            user, created = User.objects.get_or_create(
                username=username,
                defaults=dict(role=role, full_name=name, organization=org,
                              email=f'{username}@tendertrack.uz'),
            )
            if created:
                user.set_password(password)
                user.is_staff = (role == User.Role.ADMIN)
                user.is_superuser = (role == User.Role.ADMIN)
                user.save()
            elif not user.organization and org:
                user.organization = org
                user.save(update_fields=['organization'])

        self.stdout.write(self.style.SUCCESS(
            "Tayyor!\n"
            f"  · Tashkilotlar: {Organization.objects.count()}\n"
            f"  · Sotuvchilar:  {VendorProfile.objects.count()}\n"
            f"  · Shartnomalar: {Contract.objects.count()}\n"
            f"  · AI alertlar:  {AIAlert.objects.count()}\n"
            f"  · Foydalanuvchilar: {User.objects.count()}\n\n"
            "Demo loginlar: admin/admin123 · buyurtma/demo123 · sotuvchi/demo123 · nazorat/demo123"
        ))

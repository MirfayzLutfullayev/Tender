"""So'rov asosida AI orqali mos sotuvchilarni topish.

Strategiya:
1. Agar OPENAI_API_KEY mavjud bo'lsa:
   - sotuvchi profillari uchun embedding'lar (cache: VendorProfile.embedding) tayyorlanadi
   - so'rov uchun embedding olinadi
   - cosine similarity bo'yicha saralanadi
   - keyin ChatGPT'dan har bir mos vendor uchun qisqa sabablar olinadi
2. Fallback: kalit so'zlar bo'yicha (frontend mantiqi bilan bir xil)
"""
from __future__ import annotations

import logging
from typing import List, Dict

from vendors.models import VendorProfile
from .openai_client import (
    is_available, embed_text, embed_batch, cosine_similarity, chat_json,
)

log = logging.getLogger(__name__)


SECTOR_KEYWORDS = {
    'build':  ['qurilish', "ta'mir", 'tamir', 'bino', 'poliklinika', 'sanitariya',
               'elektr', 'ventilyatsiya', 'demontaj', 'pardoz', 'qavat'],
    'med':    ['mrt', 'dori', 'vaktsina', 'tibbiy', 'apparat', 'sertifikat',
               'ultrasonografiya', 'reanimatsiya', 'antibiotik', 'tomografiya',
               'farmatsevtik'],
    'it':     ['it', 'kompyuter', 'dastur', 'platforma', 'ilova', 'bulut',
               'xavfsizlik', 'arxitektura', 'sprint', 'beta', 'elektron'],
    'edu':    ["o'quv", 'imtihon', 'dars', 'platforma', "ta'lim"],
    'food':   ['oziq', 'ovqat', 'sut', 'non', 'kasalxona', 'vitamin'],
    'office': ['ofis', 'mebel', 'kiyim', 'choyshab', 'xirurgik', 'xalat',
               'konferents'],
    'trans':  ['transport', 'yetkazish', 'avtomobil', 'yuk'],
}


def vendor_text(v: VendorProfile) -> str:
    """Embedding uchun vendor matni — soha + nomi + tovarlar tavsifi."""
    org = v.organization
    products = " · ".join(p.name for p in v.products.all())
    return (
        f"Sotuvchi: {org.name}. Soha: {v.get_sector_display()}. "
        f"Hudud: {org.region}. Tovar/xizmatlar: {products}. "
        f"Reyting: {v.rating}, ijro: {v.completion_rate}%."
    )


def ensure_vendor_embedding(v: VendorProfile) -> list[float] | None:
    """Vendor embedding'ini cache'lab beradi. Avvalgi matn o'zgarmagan bo'lsa qayta hisoblamaydi."""
    new_text = vendor_text(v)
    if v.embedding and v.embedding_text == new_text:
        return v.embedding
    emb = embed_text(new_text)
    if emb:
        v.embedding = emb
        v.embedding_text = new_text
        v.save(update_fields=['embedding', 'embedding_text'])
    return emb


def keyword_score(text: str, vendor: VendorProfile) -> tuple[int, list[str]]:
    """Fallback skoring algoritmi — kalit so'zlar bo'yicha."""
    lower = text.lower()
    score = 0
    reasons: list[str] = []

    sector_kws = SECTOR_KEYWORDS.get(vendor.sector, [])
    matched_kws = [kw for kw in sector_kws if kw in lower]
    if matched_kws:
        score += len(matched_kws) * 35
        reasons.append(f"{vendor.get_sector_display()} sohasi mos")

    words = [w for w in lower.replace(',', ' ').replace('.', ' ').split() if len(w) > 2]
    matched_products = []
    for p in vendor.products.all():
        pn_lower = p.name.lower()
        if any(w in pn_lower or pn_lower.split(' ')[0] in w for w in words):
            matched_products.append(p.name)
    if matched_products:
        score += len(matched_products) * 25
        reasons.append(f"{len(matched_products)} ta mos tovar topildi")

    score += int(float(vendor.rating) * 4)
    score += int(vendor.completion_rate / 8)
    return score, reasons


def match_vendors_for_request(req, top_n: int = 8, min_score: int = 30) -> List[Dict]:
    """So'rov asosida mos sotuvchilarni qaytaradi.
    Har bir element: {vendor_id, score, reasons}.
    """
    desc = f"{req.product_name}\n{req.description}\n{req.technical_specs or ''}"
    vendors = list(
        VendorProfile.objects.select_related('organization').prefetch_related('products')
    )

    if not vendors:
        return []

    if is_available():
        try:
            return _match_with_embeddings(desc, vendors, top_n)
        except Exception as e:
            log.exception("OpenAI embedding match xatosi, fallback ishlatilmoqda: %s", e)

    # Fallback: kalit so'zlar
    scored = []
    for v in vendors:
        s, reasons = keyword_score(desc, v)
        if s >= min_score:
            scored.append({'vendor_id': v.id, 'score': s, 'reasons': reasons})
    scored.sort(key=lambda x: -x['score'])
    return scored[:top_n]


def _match_with_embeddings(desc: str, vendors, top_n: int) -> List[Dict]:
    """OpenAI embedding'lar bilan cosine similarity asosida tanlash."""
    req_emb = embed_text(desc)
    if not req_emb:
        return []

    # Cache: borlarini qoldirib, yo'qlari uchun batch embed.
    to_embed = []
    for v in vendors:
        if not v.embedding or v.embedding_text != vendor_text(v):
            to_embed.append(v)

    if to_embed:
        texts = [vendor_text(v) for v in to_embed]
        embeddings = embed_batch(texts)
        for v, emb in zip(to_embed, embeddings):
            v.embedding = emb
            v.embedding_text = vendor_text(v)
            v.save(update_fields=['embedding', 'embedding_text'])

    scored = []
    for v in vendors:
        if not v.embedding:
            continue
        sim = cosine_similarity(req_emb, v.embedding)  # 0..1
        score = int(sim * 70 + float(v.rating) * 4 + v.completion_rate / 8)
        if sim < 0.20:
            continue
        scored.append({
            'vendor_id': v.id,
            'score': score,
            'similarity': round(sim, 3),
            'reasons': [
                f"{v.get_sector_display()} sohasi",
                f"AI moslik: {sim:.0%}",
            ],
        })
    scored.sort(key=lambda x: -x['score'])
    top = scored[:top_n]

    # Qo'shimcha izoh: ChatGPT'dan har bir mos vendor uchun bitta jumla.
    try:
        _enrich_with_reasons(desc, vendors, top)
    except Exception as e:
        log.warning("AI reason enrichment ishlamadi: %s", e)
    return top


def _enrich_with_reasons(desc: str, vendors, matches: List[Dict]):
    """Tanlangan vendorlar uchun ChatGPT'dan qisqa sabab izohlarini olish."""
    if not matches:
        return
    vendor_map = {v.id: v for v in vendors}
    payload = []
    for m in matches:
        v = vendor_map.get(m['vendor_id'])
        if v:
            payload.append({
                'id': v.id,
                'name': v.organization.name,
                'sector': v.get_sector_display(),
                'products': [p.name for p in v.products.all()],
            })

    sys_prompt = (
        "Sen davlat xaridlari platformasida AI yordamchisan. Foydalanuvchining so'rovi va "
        "AI tomonidan tanlangan sotuvchilar ro'yxati beriladi. Har bir sotuvchi uchun nima uchun "
        "u so'rovga mos kelishi haqida 1 yoki 2 ta qisqa sabab berasan. JSON formatda javob ber: "
        '{"reasons": [{"vendor_id": 1, "reasons": ["Sabab 1", "Sabab 2"]}, ...]}'
    )
    user_prompt = (
        f"Foydalanuvchi so'rovi:\n{desc}\n\n"
        f"Tanlangan sotuvchilar (JSON):\n{payload}"
    )

    out = chat_json(sys_prompt, user_prompt)
    by_id = {item['vendor_id']: item.get('reasons', []) for item in out.get('reasons', [])}
    for m in matches:
        ai_reasons = by_id.get(m['vendor_id'])
        if ai_reasons:
            m['reasons'] = ai_reasons

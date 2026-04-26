"""Narx anomaliyasi va manfaatlar to'qnashuvi tahlili."""
from __future__ import annotations

import logging
import statistics
from typing import List

from .openai_client import is_available, chat_json

log = logging.getLogger(__name__)


def detect_price_anomaly(values: List[float], threshold: float = 0.20) -> dict:
    """Z-score asosida narx anomaliyasini aniqlash.
    threshold: o'rtachadan farq foizi (0.20 = 20%)
    """
    if len(values) < 3:
        return {'is_anomaly': False, 'reason': 'Ma\'lumot yetarli emas'}

    avg    = statistics.mean(values)
    stdev  = statistics.pstdev(values) or 1.0
    last   = values[-1]
    delta  = (last - avg) / avg if avg else 0
    z      = (last - avg) / stdev

    is_anomaly = abs(delta) >= threshold or abs(z) >= 2.0

    return {
        'is_anomaly': is_anomaly,
        'delta_pct': round(delta * 100, 2),
        'z_score':   round(z, 2),
        'avg':       round(avg, 2),
        'last':      last,
        'reason': (
            f"Bozor o'rtacha narxidan {abs(delta) * 100:.1f}% farqlanadi "
            f"(z-score: {z:.2f})"
        ),
    }


def analyze_tender_terms(terms_text: str, vendors_count: int) -> dict:
    """OpenAI orqali tender shartlari tahlili.
    Cheklovchi yoki bitta tashkilotga moslab yozilganmi?"""
    if not is_available():
        return {
            'is_restrictive': False,
            'reason': 'OpenAI mavjud emas',
        }

    sys_prompt = (
        "Sen davlat xaridlari platformasidagi nazorat AI yordamchisisan. Tender shartlari beriladi. "
        "Sening vazifang — shu shartlar cheklovchi yoki ma'lum bir tashkilotga moslab yozilganmi-yo'qmi "
        "aniqlash. JSON formatda javob ber: "
        '{"is_restrictive": true/false, "confidence": 0-100, "reason": "qisqa tushuntirish", '
        '"flags": ["belgilangan-yil-tajriba", "geografik-cheklov", ...]}'
    )
    user_prompt = (
        f"Reestrda jami {vendors_count} ta tashkilot bor.\n\n"
        f"Tender shartlari:\n{terms_text}"
    )
    return chat_json(sys_prompt, user_prompt)


def detect_conflict_of_interest(buyer_director: str, vendor_director: str,
                                 extra_context: str = '') -> dict:
    """OpenAI yordamida buyurtmachi va ijrochi rahbarlari orasida bog'liqlik
    bo'lishi mumkinligini baholash (familiya, sobiq hamkasblik va h.k.)."""
    if not is_available():
        return {
            'has_conflict': False,
            'reason': 'OpenAI mavjud emas',
        }

    sys_prompt = (
        "Sen korrupsiya nazorati AI yordamchisisan. Davlat xaridi shartnomasidagi buyurtmachi "
        "va ijrochi tashkilot rahbarlari haqida ma'lumot beriladi. Familiya, ism o'xshashligi, "
        "yoki boshqa ko'rsatkichlardan kelib chiqib, ular orasida manfaatlar to'qnashuvi bo'lishi "
        "mumkinligini baholang. JSON: "
        '{"has_conflict": true/false, "confidence": 0-100, "reason": "izoh", '
        '"signals": ["familiya-mos-keladi", "sobiq-hamkasblar", ...]}'
    )
    user_prompt = (
        f"Buyurtmachi rahbari: {buyer_director}\n"
        f"Ijrochi rahbari: {vendor_director}\n"
        f"Qo'shimcha kontekst: {extra_context}"
    )
    return chat_json(sys_prompt, user_prompt)

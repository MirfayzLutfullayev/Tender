"""OpenAI API bilan ishlash uchun yordamchi qatlam.

`OPENAI_API_KEY` bo'lmasa, fallback rejimi (kalit so'zlar bo'yicha tahlil) ishlaydi.
"""
from __future__ import annotations

import json
import logging
from typing import Iterable

from django.conf import settings

log = logging.getLogger(__name__)

try:
    from openai import OpenAI
except ImportError:
    OpenAI = None


_client = None


def get_client():
    global _client
    if _client is not None:
        return _client
    if not OpenAI or not settings.OPENAI_API_KEY:
        log.warning("OpenAI API kaliti yoki kutubxonasi topilmadi — fallback ishlatiladi.")
        return None
    _client = OpenAI(api_key=settings.OPENAI_API_KEY)
    return _client


def is_available() -> bool:
    return get_client() is not None


def chat_json(system_prompt: str, user_prompt: str, model: str | None = None) -> dict:
    """JSON formatida javob qaytaradigan chat completion."""
    client = get_client()
    if not client:
        return {}
    resp = client.chat.completions.create(
        model=model or settings.OPENAI_CHAT_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user",   "content": user_prompt},
        ],
        response_format={"type": "json_object"},
        temperature=0.2,
    )
    try:
        return json.loads(resp.choices[0].message.content)
    except (json.JSONDecodeError, AttributeError, IndexError) as e:
        log.exception("OpenAI javobini JSON qilib o'qib bo'lmadi: %s", e)
        return {}


def embed_text(text: str) -> list[float] | None:
    """Bitta matnni embedding'ga o'giradi."""
    client = get_client()
    if not client or not text:
        return None
    resp = client.embeddings.create(
        model=settings.OPENAI_EMBED_MODEL, input=text,
    )
    return resp.data[0].embedding


def embed_batch(texts: Iterable[str]) -> list[list[float]]:
    """Bir nechta matnni bir so'rovda embedding'ga o'giradi."""
    client = get_client()
    items = [t for t in texts if t]
    if not client or not items:
        return []
    resp = client.embeddings.create(
        model=settings.OPENAI_EMBED_MODEL, input=items,
    )
    return [d.embedding for d in resp.data]


def cosine_similarity(a: list[float], b: list[float]) -> float:
    import math
    if not a or not b:
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na  = math.sqrt(sum(x * x for x in a))
    nb  = math.sqrt(sum(x * x for x in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)

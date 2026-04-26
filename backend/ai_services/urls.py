from django.urls import path
from . import views

urlpatterns = [
    path('health/',         views.health,         name='ai-health'),
    path('match-vendors/',  views.match_vendors,  name='ai-match-vendors'),
    path('analyze-price/',  views.analyze_price,  name='ai-analyze-price'),
    path('analyze-terms/',  views.analyze_terms,  name='ai-analyze-terms'),
    path('check-conflict/', views.check_conflict, name='ai-check-conflict'),
]

from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser

from .models import Contract, Milestone, Document
from .serializers import (
    ContractListSerializer, ContractDetailSerializer,
    MilestoneSerializer, DocumentSerializer,
)


class ContractViewSet(viewsets.ModelViewSet):
    queryset = Contract.objects.select_related('customer', 'executor__organization') \
                                  .prefetch_related('milestones', 'documents')
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['stage', 'delayed', 'customer', 'executor']
    search_fields = ['no', 'subject', 'customer__name', 'executor__organization__name']
    ordering_fields = ['signed_at', 'deadline', 'sum', 'progress']
    ordering = ['-signed_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return ContractListSerializer
        return ContractDetailSerializer

    @action(detail=True, methods=['get', 'post'])
    def milestones(self, request, pk=None):
        contract = self.get_object()
        if request.method == 'POST':
            ser = MilestoneSerializer(data=request.data)
            ser.is_valid(raise_exception=True)
            ser.save(contract=contract)
            return Response(ser.data, status=status.HTTP_201_CREATED)
        return Response(MilestoneSerializer(
            contract.milestones.all(), many=True).data)

    @action(detail=True, methods=['get', 'post'],
            parser_classes=[MultiPartParser, FormParser])
    def documents(self, request, pk=None):
        contract = self.get_object()
        if request.method == 'POST':
            ser = DocumentSerializer(data=request.data)
            ser.is_valid(raise_exception=True)
            doc = ser.save(contract=contract)
            if doc.file:
                doc.kb_size = doc.file.size // 1024
                doc.save(update_fields=['kb_size'])
            return Response(DocumentSerializer(doc).data,
                            status=status.HTTP_201_CREATED)
        return Response(DocumentSerializer(
            contract.documents.all(), many=True).data)

from rest_framework import serializers

from users.serializers import OrganizationSerializer
from vendors.serializers import VendorListSerializer
from .models import Contract, Milestone, Document


class MilestoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = Milestone
        fields = ['id', 'title', 'date', 'done', 'is_current', 'delayed', 'order']


class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ['id', 'name', 'file', 'kb_size', 'uploaded_at']
        read_only_fields = ['id', 'uploaded_at']


class ContractListSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.name', read_only=True)
    executor_name = serializers.CharField(source='executor.organization.name', read_only=True)

    class Meta:
        model = Contract
        fields = [
            'id', 'no', 'subject',
            'customer_name', 'executor_name',
            'sum', 'signed_at', 'deadline',
            'stage', 'progress', 'delayed',
        ]


class ContractDetailSerializer(serializers.ModelSerializer):
    customer    = OrganizationSerializer(read_only=True)
    executor    = VendorListSerializer(read_only=True)
    milestones  = MilestoneSerializer(many=True, read_only=True)
    documents   = DocumentSerializer(many=True, read_only=True)
    days_left   = serializers.SerializerMethodField()

    class Meta:
        model = Contract
        fields = [
            'id', 'no', 'subject', 'description',
            'customer', 'executor',
            'sum', 'start_price', 'spent',
            'signed_at', 'deadline', 'days_left',
            'stage', 'progress', 'delayed',
            'participants_count', 'winner_score', 'winner_reason', 'next_step',
            'milestones', 'documents',
            'created_at', 'updated_at',
        ]

    def get_days_left(self, obj):
        from datetime import date
        return (obj.deadline - date.today()).days

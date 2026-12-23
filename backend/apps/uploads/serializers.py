from rest_framework import serializers
from apps.uploads.models import ImportHistory

class ImportHistorySerializer(serializers.ModelSerializer):
    uploaded_by_email = serializers.SerializerMethodField()

    class Meta:
        model = ImportHistory
        fields = [
            'id', 'filename', 'uploaded_by', 'uploaded_by_email', 
            'uploaded_date', 'total_rows', 'success_rows', 'failed_rows', 'status'
        ]

    def get_uploaded_by_email(self, obj):
        return obj.uploaded_by.email if obj.uploaded_by else 'Admin'

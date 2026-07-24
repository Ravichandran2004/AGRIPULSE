from rest_framework import serializers

class ExcelUploadSerializer(serializers.Serializer):
    """
    Serializer receiving raw multipart Excel file data.
    """
    file = serializers.FileField(required=True, help_text="The Excel (.xlsx) workbook file to import.")

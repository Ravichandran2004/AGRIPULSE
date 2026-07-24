from rest_framework import status, permissions, generics
from rest_framework.parsers import MultiPartParser, FormParser
from apps.uploads.serializers import ExcelUploadSerializer
from apps.uploads.services import UploadService
from apps.common.responses import StandardResponse

class ExcelUploadView(generics.GenericAPIView):
    """
    API View to upload an Excel file containing Growers registry metadata.
    Uses multi-part parser. Runs validations on rows before committing entries.
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ExcelUploadSerializer
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        uploaded_file = serializer.validated_data['file']
        
        result = UploadService.import_growers_from_excel(uploaded_file, request.user)
        
        if result.get("success"):
            return StandardResponse(
                data={
                    "message": result.get("message"), 
                    "created_count": result.get("created_count")
                }, 
                status_code=status.HTTP_201_CREATED
            )
        else:
            return StandardResponse(
                error=result.get("error"), 
                data=result.get("details"), 
                status_code=status.HTTP_400_BAD_REQUEST
            )

from rest_framework.response import Response
from rest_framework import status

class StandardResponse(Response):
    """
    Standard HTTP response envelope:
    {
        "success": True/False,
        "data": data_payload,
        "error": error_message or null
    }
    """
    def __init__(self, data=None, error=None, status_code=status.HTTP_200_OK, **kwargs):
        payload = {
            'success': error is None,
            'data': data,
            'error': error
        }
        super().__init__(data=payload, status=status_code, **kwargs)

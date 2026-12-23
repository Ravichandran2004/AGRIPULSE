import logging
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

logger = logging.getLogger(__name__)

def custom_exception_handler(exc, context):
    """
    Unified enterprise JSON exception handler.
    Standardizes error responses to match:
    {
       "success": false,
       "data": null,
       "error": "Short readable error statement",
       "details": { field: [errors] } or specific developer description
    }
    """
    response = exception_handler(exc, context)

    if response is not None:
        errors = response.data
        message = "Validation or request processing error."
        
        if isinstance(errors, dict):
            if 'detail' in errors:
                message = errors['detail']
                # Retain detail inside errors dictionary for context
            elif len(errors) > 0:
                # Find first error in dictionary
                first_key = next(iter(errors))
                first_val = errors[first_key]
                if isinstance(first_val, list) and len(first_val) > 0:
                    message = f"{first_key}: {first_val[0]}"
                elif isinstance(first_val, str):
                    message = f"{first_key}: {first_val}"
        elif isinstance(errors, list) and len(errors) > 0:
            message = errors[0]
            
        response.data = {
            'success': False,
            'data': None,
            'error': message,
            'details': errors
        }
    else:
        # Log 500 error
        logger.error(f"Server error: {str(exc)}", exc_info=True)
        response = Response({
            'success': False,
            'data': None,
            'error': 'A server error occurred. Please contact the administrator.',
            'details': str(exc)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    return response

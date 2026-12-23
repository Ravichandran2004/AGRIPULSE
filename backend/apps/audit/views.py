from rest_framework import viewsets, permissions
from apps.audit.models import AuditLog
from apps.audit.serializers import AuditLogSerializer

class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint to list and retrieve system and user audit events.
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AuditLogSerializer

    def get_queryset(self):
        user = self.request.user
        qs = AuditLog.objects.all().select_related('user')
        if not user.is_staff and not user.role == 'ADMIN':
            qs = qs.filter(user=user)
        
        module = self.request.query_params.get('module')
        if module:
            qs = qs.filter(module__iexact=module)
            
        action = self.request.query_params.get('action')
        if action:
            qs = qs.filter(action__iexact=action)
            
        return qs[:50]

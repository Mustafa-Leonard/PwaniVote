import logging

logger = logging.getLogger('pwanivote')

class DebugAuthMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        auth_header = request.headers.get('Authorization')
        if auth_header:
            logger.warning(f"Auth Header Found: {auth_header[:30]}...")
            try:
                import jwt
                token = auth_header.split(' ')[1]
                unverified_claims = jwt.decode(token, options={"verify_signature": False})
                logger.warning(f"Claims: {unverified_claims}")
                
                from rest_framework_simplejwt.authentication import JWTAuthentication
                auth = JWTAuthentication()
                validated_token = auth.get_validated_token(token)
                user = auth.get_user(validated_token)
                logger.warning(f"JWT Auth Success for user: {user.username}")
            except Exception as e:
                logger.warning(f"JWT Auth Failure: {str(e)}")
        else:
            logger.warning(f"No Auth Header on request to {request.path}")
            
        response = self.get_response(request)
        
        if response.status_code == 401:
            logger.warning(f"401 Unauthorized returned for {request.path}")
            try:
                content = response.content.decode('utf-8')
                logger.warning(f"401 Response Body: {content}")
            except Exception:
                pass
            
        return response

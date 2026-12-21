import json
import re

from django.conf import settings
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError
from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST
from django.views.decorators.http import require_http_methods

from .models import AccountProfile


def _user_data(user):
    return {
        "id": user.pk,
        "name": user.get_full_name() or user.email,
        "email": user.email,
        "phone": getattr(getattr(user, "account_profile", None), "phone", ""),
    }


def _read_json(request):
    try:
        value = json.loads(request.body.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None
    return value if isinstance(value, dict) else None


@never_cache
@require_GET
@ensure_csrf_cookie
def session(request):
    user = request.user
    return JsonResponse({"authenticated": user.is_authenticated, "user": _user_data(user) if user.is_authenticated else None})


@never_cache
@require_http_methods(["PUT"])
def update_profile(request):
    if not request.user.is_authenticated:
        return JsonResponse({"detail": "Sign in before updating your account profile."}, status=401)
    data = _read_json(request)
    if data is None:
        return JsonResponse({"detail": "Send a valid JSON request."}, status=400)
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    phone = str(data.get("phone", "")).strip()
    if not name or len(name) > 150:
        return JsonResponse({"detail": "Enter a name up to 150 characters."}, status=400)
    try:
        validate_email(email)
    except ValidationError:
        return JsonResponse({"detail": "Enter a valid email address."}, status=400)
    if phone and not re.fullmatch(r"[+0-9() .-]{7,20}", phone):
        return JsonResponse({"detail": "Enter a valid phone number."}, status=400)
    if User.objects.filter(email__iexact=email).exclude(pk=request.user.pk).exists():
        return JsonResponse({"detail": "That email address is already in use."}, status=409)
    try:
        request.user.first_name = name
        request.user.email = email
        request.user.username = email
        request.user.save(update_fields=["first_name", "email", "username"])
        AccountProfile.objects.update_or_create(user=request.user, defaults={"phone": phone})
    except IntegrityError:
        return JsonResponse({"detail": "That email address is already in use."}, status=409)
    return JsonResponse({"authenticated": True, "user": _user_data(request.user)})


@never_cache
@require_POST
def signup(request):
    data = _read_json(request)
    if data is None:
        return JsonResponse({"detail": "Send a valid JSON request."}, status=400)
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = data.get("password")
    if not name or len(name) > 150:
        return JsonResponse({"detail": "Enter a name up to 150 characters."}, status=400)
    try:
        validate_email(email)
    except ValidationError:
        return JsonResponse({"detail": "Enter a valid email address."}, status=400)
    if not isinstance(password, str) or not password:
        return JsonResponse({"detail": "Enter a password."}, status=400)
    if len(password) > 128:
        return JsonResponse({"detail": "Use a password no longer than 128 characters."}, status=400)
    try:
        validate_password(password)
    except ValidationError as error:
        return JsonResponse({"detail": " ".join(error.messages)}, status=400)
    if User.objects.filter(email__iexact=email).exists():
        return JsonResponse({"detail": "An account already exists for this email. Sign in instead."}, status=409)
    try:
        user = User.objects.create_user(username=email, email=email, password=password, first_name=name)
    except IntegrityError:
        return JsonResponse({"detail": "An account already exists for this email. Sign in instead."}, status=409)
    login(request, user)
    return JsonResponse({"authenticated": True, "user": _user_data(user)}, status=201)


@never_cache
@require_POST
def email_login(request):
    data = _read_json(request)
    if data is None:
        return JsonResponse({"detail": "Send a valid JSON request."}, status=400)
    email = str(data.get("email", "")).strip().lower()
    password = data.get("password")
    user = authenticate(request, username=email, password=password if isinstance(password, str) else "")
    if user is None:
        return JsonResponse({"detail": "Email or password is incorrect."}, status=401)
    login(request, user)
    return JsonResponse({"authenticated": True, "user": _user_data(user)})


@never_cache
@require_POST
def google_login(request):
    data = _read_json(request)
    credential = data.get("credential") if data else None
    if not isinstance(credential, str) or not credential:
        return JsonResponse({"detail": "Google did not return a sign-in credential."}, status=400)
    if not settings.GOOGLE_CLIENT_ID:
        return JsonResponse({"detail": "Google sign-in is not configured on the server yet."}, status=503)
    try:
        from google.auth.transport.requests import Request as GoogleRequest
        from google.oauth2 import id_token
    except ImportError:
        return JsonResponse({"detail": "Install the Google authentication package to enable Google sign-in."}, status=503)
    try:
        claims = id_token.verify_oauth2_token(credential, GoogleRequest(), settings.GOOGLE_CLIENT_ID)
    except ValueError:
        return JsonResponse({"detail": "Google could not verify this sign-in. Please try again."}, status=401)
    except Exception:
        return JsonResponse({"detail": "Google sign-in could not reach the verification service."}, status=503)
    email = str(claims.get("email", "")).strip().lower()
    if not claims.get("email_verified") or not email:
        return JsonResponse({"detail": "Use a verified Google email address to continue."}, status=401)
    user = User.objects.filter(email__iexact=email).first()
    if user is None:
        name = str(claims.get("name", "")).strip()[:150]
        try:
            user = User.objects.create_user(username=email, email=email, first_name=name)
        except IntegrityError:
            return JsonResponse({"detail": "This Google account could not be linked. Contact support."}, status=409)
    user.backend = "django.contrib.auth.backends.ModelBackend"
    login(request, user)
    return JsonResponse({"authenticated": True, "user": _user_data(user)})


@never_cache
@require_POST
def signout(request):
    logout(request)
    return JsonResponse({"authenticated": False, "user": None})

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import get_supabase

router = APIRouter()


class LoginRequest(BaseModel):
    phone: str


class VerifyOTPRequest(BaseModel):
    phone: str
    token: str


class LoginEmailRequest(BaseModel):
    email: str
    password: str


@router.post("/login-otp")
async def send_otp(body: LoginRequest):
    """Send OTP to phone number."""
    sb = get_supabase()
    try:
        sb.auth.sign_in_with_otp({"phone": body.phone})
        return {"message": "OTP sent"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/verify-otp")
async def verify_otp(body: VerifyOTPRequest):
    """Verify OTP and return session tokens."""
    sb = get_supabase()
    try:
        resp = sb.auth.verify_otp({"phone": body.phone, "token": body.token, "type": "sms"})
        return {
            "access_token": resp.session.access_token,
            "refresh_token": resp.session.refresh_token,
            "user_id": resp.user.id,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login")
async def login_email(body: LoginEmailRequest):
    """Login with email and password."""
    sb = get_supabase()
    try:
        resp = sb.auth.sign_in_with_password({"email": body.email, "password": body.password})
        return {
            "access_token": resp.session.access_token,
            "refresh_token": resp.session.refresh_token,
            "user_id": resp.user.id,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/refresh")
async def refresh_token(refresh_token: str):
    """Refresh access token."""
    sb = get_supabase()
    try:
        resp = sb.auth.refresh_session(refresh_token)
        return {
            "access_token": resp.session.access_token,
            "refresh_token": resp.session.refresh_token,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

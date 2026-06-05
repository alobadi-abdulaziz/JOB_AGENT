from fastapi import APIRouter

from app.api.v1 import auth, profile, settings, tailor

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(profile.router, prefix="/profile", tags=["Profile"])
api_router.include_router(tailor.router, prefix="/tailor", tags=["Tailor"])
api_router.include_router(settings.router, prefix="/settings", tags=["Settings"])

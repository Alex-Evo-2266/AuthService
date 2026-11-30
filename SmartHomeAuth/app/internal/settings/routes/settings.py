import logging

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from app.configuration.settings import ROUTE_PREFIX
from app.internal.auth.schemas.depends import UserDepData
from app.internal.auth.depends.auth import user_oauth_dep

from app.internal.settings.schemas.settings import SettingsUpdateSchema, SettingUpdateSchema, SettingSchema, SettingsMetaSchema, SettingMetaSchema
from app.internal.settings.logic.settings import get_user_settings, get_user_setting, update_user_settings, get_settings_meta
from app.internal.settings.exceptions.settings import SettingNotFoundException

logger = logging.getLogger(__name__)

router = APIRouter(
	prefix=f"{ROUTE_PREFIX}/oauth/settings",
	tags=["settings"],
	responses={404: {"description": "Not found"}},
)

@router.get("", response_model=dict)
async def get_all(session: UserDepData = Depends(user_oauth_dep)):
	try:
		return await get_user_settings(session.user)
	except Exception as e:
		return JSONResponse(status_code=400, content=str(e))

@router.get("/meta", response_model=SettingsMetaSchema)
async def get_meta(session: UserDepData = Depends(user_oauth_dep)):
	try:
		meta = [SettingMetaSchema(key=s.key, default=s.default, allowed_values=s.allowed_values) for s in get_settings_meta()]
		return SettingsMetaSchema(settings=meta)
	except Exception as e:
		return JSONResponse(status_code=400, content=str(e))

@router.get("/{key}", response_model=SettingSchema)
async def get_one(key: str, session: UserDepData = Depends(user_oauth_dep)):
	try:
		value = await get_user_setting(session.user, key)
		return SettingSchema(key=key, value=value)
	except SettingNotFoundException as e:
		return JSONResponse(status_code=404, content=str(e))
	except Exception as e:
		return JSONResponse(status_code=400, content=str(e))

@router.patch("", response_model=dict)
async def update(data: SettingsUpdateSchema, session: UserDepData = Depends(user_oauth_dep)):
	try:
		return await update_user_settings(session.user, data.settings)
	except Exception as e:
		return JSONResponse(status_code=400, content=str(e))

@router.put("/{key}", response_model=dict)
async def update_one(key: str, data: SettingUpdateSchema, session: UserDepData = Depends(user_oauth_dep)):
	try:
		return await update_user_settings(session.user, {key: data.value})
	except Exception as e:
		return JSONResponse(status_code=400, content=str(e))

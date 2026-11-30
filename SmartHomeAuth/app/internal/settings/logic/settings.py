import logging

from uuid import uuid4
from typing import Dict, List

from app.internal.settings.models.settings import UserSetting
from app.internal.settings.schemas.settings import SETTINGS_REGISTRY, SettingDef
from app.internal.settings.exceptions.settings import SettingNotFoundException, SettingValidationError
from app.internal.user.models.user import User

logger = logging.getLogger(__name__)

def get_settings_meta() -> List[SettingDef]:
	return list(SETTINGS_REGISTRY.values())

def validate_setting(key: str, value: str) -> None:
	setting_def = SETTINGS_REGISTRY.get(key)
	if not setting_def:
		raise SettingNotFoundException(key)
	if not setting_def.validate(value):
		raise SettingValidationError(key, value)

def _merge_with_defaults(stored: Dict[str, str]) -> Dict[str, str]:
	"""
	Возвращает полный набор настроек: значения по умолчанию,
	переопределённые сохранёнными значениями пользователя.
	"""
	result = {key: setting_def.default for key, setting_def in SETTINGS_REGISTRY.items()}
	for key, value in (stored or {}).items():
		if key in SETTINGS_REGISTRY and isinstance(value, str):
			result[key] = value
	return result

async def _get_or_create_settings(user: User) -> UserSetting:
	user_settings = await UserSetting.objects.get_or_none(user=user)
	if not user_settings:
		user_settings = await UserSetting.objects.create(id=uuid4().hex, user=user, data={})
	return user_settings

async def get_user_settings(user: User) -> Dict[str, str]:
	user_settings = await UserSetting.objects.get_or_none(user=user)
	stored = user_settings.data if user_settings else {}
	return _merge_with_defaults(stored)

async def get_user_setting(user: User, key: str) -> str:
	if key not in SETTINGS_REGISTRY:
		raise SettingNotFoundException(key)
	settings = await get_user_settings(user)
	return settings[key]

async def update_user_settings(user: User, data: Dict[str, str]) -> Dict[str, str]:
	for key, value in data.items():
		validate_setting(key, value)
	user_settings = await _get_or_create_settings(user)
	new_data = dict(user_settings.data or {})
	new_data.update(data)
	user_settings.data = new_data
	await user_settings.update()
	return _merge_with_defaults(new_data)

from pydantic import BaseModel
from typing import Callable, Dict, List, Optional

from app.internal.locales.logic.locales import get_supported_languages

DEFAULT_LANGUAGE = "ru"


class SettingDef:
	"""
	Описание одной пользовательской настройки.
	Чтобы добавить новую настройку, нужно добавить SettingDef в SETTINGS_REGISTRY
	— хранилище, API и механизм значений по умолчанию подхватят её автоматически.
	"""
	def __init__(
		self,
		key: str,
		default: str,
		allowed_values: Optional[List[str]] = None,
		allowed_values_fn: Optional[Callable[[], List[str]]] = None,
		validator: Optional[Callable[[str], bool]] = None,
	):
		self.key = key
		self.default = default
		self._allowed_values = allowed_values
		self._allowed_values_fn = allowed_values_fn
		self.validator = validator

	@property
	def allowed_values(self) -> Optional[List[str]]:
		if self._allowed_values_fn is not None:
			return self._allowed_values_fn()
		return self._allowed_values

	def validate(self, value: str) -> bool:
		if not isinstance(value, str):
			return False
		allowed_values = self.allowed_values
		if allowed_values is not None and value not in allowed_values:
			return False
		if self.validator is not None and not self.validator(value):
			return False
		return True


SETTINGS_REGISTRY: Dict[str, SettingDef] = {
	"language": SettingDef(
		key="language",
		default=DEFAULT_LANGUAGE,
		# Список языков формируется динамически из файлов переводов (locales/*.json),
		# поэтому новый язык становится доступен в настройках автоматически.
		allowed_values_fn=get_supported_languages,
	),
}


class SettingSchema(BaseModel):
	key: str
	value: str

class SettingsUpdateSchema(BaseModel):
	settings: Dict[str, str]

class SettingUpdateSchema(BaseModel):
	value: str

class SettingMetaSchema(BaseModel):
	key: str
	default: str
	allowed_values: Optional[List[str]] = None

class SettingsMetaSchema(BaseModel):
	settings: List[SettingMetaSchema]

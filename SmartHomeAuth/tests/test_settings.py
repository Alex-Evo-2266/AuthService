import pytest

from app.internal.settings.schemas.settings import SETTINGS_REGISTRY, DEFAULT_LANGUAGE, SettingDef
from app.internal.settings.logic.settings import validate_setting, _merge_with_defaults, get_settings_meta
from app.internal.settings.exceptions.settings import SettingNotFoundException, SettingValidationError
from app.internal.locales.logic.locales import get_supported_languages, load_locale, LOCALE_NAME_PATTERN


def test_registry_contains_language():
	assert "language" in SETTINGS_REGISTRY
	setting = SETTINGS_REGISTRY["language"]
	assert setting.default == DEFAULT_LANGUAGE
	assert setting.allowed_values == get_supported_languages()

def test_validate_language_ok():
	validate_setting("language", "en")
	validate_setting("language", "ru")

def test_validate_language_invalid():
	with pytest.raises(SettingValidationError):
		validate_setting("language", "fr")

def test_validate_unknown_key():
	with pytest.raises(SettingNotFoundException):
		validate_setting("unknown_setting", "value")

def test_validate_non_string_value():
	with pytest.raises(SettingValidationError):
		validate_setting("language", 123)

def test_merge_defaults_empty_storage():
	# новый пользователь: нет сохранённых настроек -> значения по умолчанию
	result = _merge_with_defaults({})
	assert result == {key: s.default for key, s in SETTINGS_REGISTRY.items()}
	assert result["language"] == DEFAULT_LANGUAGE

def test_merge_defaults_none_storage():
	result = _merge_with_defaults(None)
	assert result["language"] == DEFAULT_LANGUAGE

def test_merge_overrides_default():
	result = _merge_with_defaults({"language": "en"})
	assert result["language"] == "en"

def test_merge_ignores_unknown_keys():
	result = _merge_with_defaults({"hacked_key": "value"})
	assert "hacked_key" not in result

def test_merge_keeps_new_defaults():
	# имитация будущего добавления настройки: новый ключ с дефолтом
	# появляется в выдаче, даже если в хранилище его нет
	registry_backup = dict(SETTINGS_REGISTRY)
	try:
		SETTINGS_REGISTRY["theme"] = SettingDef(key="theme", default="light", allowed_values=["light", "dark"])
		result = _merge_with_defaults({"language": "en"})
		assert result["language"] == "en"
		assert result["theme"] == "light"
	finally:
		SETTINGS_REGISTRY.clear()
		SETTINGS_REGISTRY.update(registry_backup)

def test_meta_returns_all_settings():
	meta = get_settings_meta()
	keys = [m.key for m in meta]
	assert "language" in keys


def test_supported_languages_from_files():
	languages = get_supported_languages()
	assert "ru" in languages
	assert "en" in languages

def test_load_locale_ok():
	data = load_locale("ru")
	assert data is not None
	assert "settings" in data
	assert data["settings"]["title"]

def test_load_locale_unknown():
	assert load_locale("xx") is None

def test_load_locale_path_traversal_rejected():
	assert load_locale("../alembic/env") is None
	assert load_locale("../../etc/passwd") is None
	assert LOCALE_NAME_PATTERN.match("ru") is not None
	assert LOCALE_NAME_PATTERN.match("pt-BR") is not None
	assert LOCALE_NAME_PATTERN.match("../ru") is None

def test_locale_files_have_same_keys():
	import json, os
	from app.internal.locales.logic.locales import LOCALES_DIR
	def flat(d, prefix=""):
		keys = set()
		for k, v in d.items():
			key = f"{prefix}{k}"
			if isinstance(v, dict):
				keys |= flat(v, key + ".")
			else:
				keys.add(key)
		return keys
	ru = flat(load_locale("ru"))
	en = flat(load_locale("en"))
	assert ru == en

import json
import logging
import os
import re
from typing import Dict, List, Optional

from app.configuration.settings import BASE_DIR

logger = logging.getLogger(__name__)

LOCALES_DIR = os.path.join(BASE_DIR, "locales")

# Безопасное имя файла локали: только буквы, цифры, дефис и подчёркивание.
# Защищает от path traversal через параметр языка.
LOCALE_NAME_PATTERN = re.compile(r"^[a-zA-Z0-9_-]+$")

_locales_cache: Dict[str, dict] = {}


def get_supported_languages() -> List[str]:
	"""Список поддерживаемых языков на основе доступных JSON-файлов."""
	languages = []
	try:
		for filename in os.listdir(LOCALES_DIR):
			name, ext = os.path.splitext(filename)
			if ext == ".json" and LOCALE_NAME_PATTERN.match(name):
				languages.append(name)
	except FileNotFoundError:
		logger.error(f"locales directory not found: {LOCALES_DIR}")
	return sorted(languages)


def load_locale(lang: str) -> Optional[dict]:
	"""
	Загружает перевод языка из JSON-файла с кешированием в памяти.
	Возвращает None, если язык не поддерживается или файл повреждён.
	"""
	if not LOCALE_NAME_PATTERN.match(lang):
		logger.warning(f"invalid locale name requested: {lang}")
		return None
	if lang not in get_supported_languages():
		return None
	if lang in _locales_cache:
		return _locales_cache[lang]
	path = os.path.join(LOCALES_DIR, f"{lang}.json")
	try:
		with open(path, "r", encoding="utf-8") as f:
			data = json.load(f)
		_locales_cache[lang] = data
		return data
	except (OSError, json.JSONDecodeError) as e:
		logger.error(f"failed to load locale {lang}: {e}")
		return None

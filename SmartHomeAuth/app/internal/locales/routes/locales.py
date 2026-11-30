import logging
from typing import List

from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.configuration.settings import ROUTE_PREFIX
from app.internal.locales.logic.locales import get_supported_languages, load_locale

logger = logging.getLogger(__name__)

router = APIRouter(
	prefix=f"{ROUTE_PREFIX}/locales",
	tags=["locales"],
	responses={404: {"description": "Not found"}},
)

@router.get("", response_model=List[str])
async def get_languages():
	"""Список поддерживаемых языков (по доступным JSON-файлам)."""
	return get_supported_languages()

@router.get("/{lang}")
async def get_locale(lang: str):
	"""JSON-перевод конкретного языка."""
	data = load_locale(lang)
	if data is None:
		return JSONResponse(status_code=404, content="locale not found")
	return JSONResponse(
		content=data,
		headers={"Cache-Control": "public, max-age=300"},
	)

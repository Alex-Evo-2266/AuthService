import ormar
from ormar import ReferentialAction
from typing import Optional
from app.pkg.ormar.dbormar import base_ormar_config

from app.internal.user.models.user import User

class UserSetting(ormar.Model):
	ormar_config = base_ormar_config.copy(
		constraints = [ormar.UniqueColumns("user")]
	)

	id: str = ormar.String(max_length=100, primary_key=True)
	user: Optional[User] = ormar.ForeignKey(User, related_name="settings", ondelete=ReferentialAction.CASCADE)
	data: dict = ormar.JSON(default=dict, nullable=False)

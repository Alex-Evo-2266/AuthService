class SettingNotFoundException(Exception):
	def __init__(self, key: str) -> None:
		self.key = key
		self.message = f"unknown setting: {key}"
		super().__init__(self.message)

class SettingValidationError(Exception):
	def __init__(self, key: str, value: str) -> None:
		self.key = key
		self.value = value
		self.message = f"invalid value '{value}' for setting '{key}'"
		super().__init__(self.message)

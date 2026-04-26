import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    data_lake_account_name: str
    require_auth: bool

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            data_lake_account_name=os.environ.get("DATA_LAKE_ACCOUNT_NAME", ""),
            require_auth=os.environ.get("REQUIRE_AUTH", "true").lower() == "true",
        )


settings = Settings.from_env()

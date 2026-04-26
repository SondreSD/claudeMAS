"""ADLS Gen 2 access via Managed Identity.

Locally, `DefaultAzureCredential` falls back to the developer's `az login`.
In Azure, it uses the Function App's system-assigned MI.
"""
from __future__ import annotations

import logging
from functools import lru_cache

from azure.identity import DefaultAzureCredential
from azure.storage.filedatalake import DataLakeServiceClient
from pydantic import BaseModel

from ..core.settings import settings


class ContainerInfo(BaseModel):
    name: str


@lru_cache(maxsize=1)
def _client() -> DataLakeServiceClient:
    if not settings.data_lake_account_name:
        raise RuntimeError("DATA_LAKE_ACCOUNT_NAME is not configured")
    account_url = f"https://{settings.data_lake_account_name}.dfs.core.windows.net"
    return DataLakeServiceClient(
        account_url=account_url,
        credential=DefaultAzureCredential(),
    )


def list_containers() -> list[ContainerInfo]:
    client = _client()
    try:
        return [
            ContainerInfo(name=fs.name)
            for fs in client.list_file_systems()
        ]
    except Exception:
        logging.exception("failed to list ADLS containers")
        raise

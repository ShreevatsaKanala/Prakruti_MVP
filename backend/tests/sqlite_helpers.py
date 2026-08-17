from __future__ import annotations

from sqlalchemy.engine import Connection


def create_farmer_profiles_table_sqlite(connection: Connection) -> None:
    connection.exec_driver_sql(
        """
        CREATE TABLE farmer_profiles (
            id TEXT PRIMARY KEY,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            deleted_at TEXT,
            user_id TEXT NOT NULL UNIQUE,
            district TEXT,
            taluk TEXT,
            hobli TEXT,
            village TEXT,
            latitude NUMERIC,
            longitude NUMERIC,
            soil_type TEXT,
            water_source TEXT,
            irrigation TEXT,
            preferred_crops TEXT,
            onboarding_completed_at TEXT,
            season_phase TEXT,
            has_sown_this_season BOOLEAN,
            previous_season_crop TEXT,
            season_before_crop TEXT,
            subscription_tier TEXT NOT NULL DEFAULT 'free'
        )
        """
    )

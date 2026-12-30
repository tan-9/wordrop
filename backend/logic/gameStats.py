import logging
import os

from round_telemetry import REQUIRED_TIDB_SETTINGS, connect_to_tidb

def get_total_words(round_id):
    if not round_id:
        return None
    if any(not os.getenv(setting) for setting in REQUIRED_TIDB_SETTINGS):
        return None

    try:
        with connect_to_tidb() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """SELECT word_count FROM baseline_solutions
                       WHERE round_id = %s
                       ORDER BY dictionary_version, solver_version
                       LIMIT 1""",
                    (round_id,),
                )
                row = cursor.fetchone()
    except Exception:
        logging.getLogger(__name__).exception("Could not fetch game stats")
        return None

    return row[0] if row else None

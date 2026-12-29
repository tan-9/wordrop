import logging
import uuid

from flask import Blueprint, jsonify

from round_telemetry import REQUIRED_TIDB_SETTINGS, connect_to_tidb
import os

ledger_bp = Blueprint("ledger", __name__)


@ledger_bp.after_request
def prevent_ledger_caching(response):
    response.cache_control.no_store = True
    return response


@ledger_bp.route("/player-ledger/<player_id>", methods=["GET"])
def get_player_ledger(player_id):
    try:
        player_id = str(uuid.UUID(player_id))
    except (ValueError, AttributeError, TypeError):
        return jsonify({"error": "A valid player ID is required"}), 400

    if any(not os.getenv(setting) for setting in REQUIRED_TIDB_SETTINGS):
        return jsonify({"error": "Ledger data is not available right now"}), 503

    try:
        with connect_to_tidb() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """SELECT COUNT(*), COALESCE(MAX(score), 0), COALESCE(AVG(score), 0)
                       FROM player_ledger WHERE player_id = %s""",
                    (player_id,),
                )
                games_played, highest_score, average_score = cursor.fetchone()
                cursor.execute(
                    """SELECT best_word, best_word_points
                       FROM player_ledger
                       WHERE player_id = %s AND best_word IS NOT NULL
                       ORDER BY best_word_points DESC, completed_at_utc ASC, round_id ASC
                       LIMIT 1""",
                    (player_id,),
                )
                best_word = cursor.fetchone()
    except Exception:
        logging.getLogger(__name__).exception("Could not fetch ledger for player")
        return jsonify({"error": "Ledger data is not available right now"}), 503

    return jsonify({
        "gamesPlayed": games_played,
        "highestScore": highest_score,
        "bestWord": best_word[0] if best_word else None,
        "bestWordPoints": best_word[1] if best_word else 0,
        "averageScore": round(float(average_score), 2),
    })

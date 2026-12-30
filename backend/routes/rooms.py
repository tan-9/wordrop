import random
import string
from flask import Blueprint, request, jsonify
from logic.gameStats import get_total_words
from state import rooms, emit_full_player_list, issue_player_token, request_member
import uuid

rooms_bp = Blueprint('rooms', __name__)


def validate_player(player_name, player_id):
    if not isinstance(player_name, str) or not player_name.strip():
        return None, None, (jsonify({"error": "A player name is required"}), 400)

    if not isinstance(player_id, str):
        return None, None, (jsonify({"error": "A valid player ID is required"}), 400)

    try:
        player_id = str(uuid.UUID(player_id))
    except (ValueError, AttributeError, TypeError):
        return None, None, (jsonify({"error": "A valid player ID is required"}), 400)

    return player_name.strip(), player_id, None


@rooms_bp.after_request
def prevent_room_caching(response):
    response.cache_control.no_store = True
    return response


@rooms_bp.route('/create-room', methods=['POST'])
def create_room():
    data = request.get_json(silent=True) or {}
    player, player_id, error = validate_player(data.get("player"), data.get("playerId"))
    if error:
        return error

    def generate_room_id():
        return ''.join(random.choices(string.digits, k=5))

    roomId = generate_room_id()

    while roomId in rooms:
        roomId = generate_room_id()

    rooms[roomId] = {
        "players": [player],
        "members": {},
        "member_player_ids": {},
        "round_members": set(),
        "words": {player: []},
        "scores": {player: 0},
        "grid": [],
        "in_progress": False
    }

    token = issue_player_token(rooms[roomId], player)
    rooms[roomId]["member_player_ids"][token] = player_id
    return jsonify({'roomId': roomId, 'playerToken': token}), 201


@rooms_bp.route('/join-game-room', methods=['POST'])
def joinroom():
    data = request.get_json(silent=True) or {}
    roomId = data.get("roomId")
    player, player_id, error = validate_player(data.get("player"), data.get("playerId"))
    if error:
        return error

    if roomId not in rooms:
        return jsonify({"error": "room not found"}), 404

    if rooms[roomId]["in_progress"]:
        return jsonify({"error": "Game already in progress. You can join after this round."}), 409

    if player in rooms[roomId]["players"]:
        return jsonify({"error": "Player already in room"}), 400

    member_player_ids = rooms[roomId].setdefault("member_player_ids", {})
    if player_id in member_player_ids.values():
        return jsonify({"error": "This browser is already in the room"}), 400

    rooms[roomId]["players"].append(player)

    token = issue_player_token(rooms[roomId], player)
    member_player_ids[token] = player_id
    emit_full_player_list(roomId)
    return jsonify({"message": f"{player} joined room {roomId}", "playerToken": token}), 200


@rooms_bp.route('/room/<roomId>', methods=['GET'])
def get_room(roomId):
    if roomId not in rooms:
        return jsonify({"error": "Room not found"}), 404
    room = rooms[roomId]
    player = request_member(room, request)
    if player is None:
        return jsonify({"error": "Room membership required"}), 403

    view = {key: room[key] for key in ("players", "grid", "in_progress")}
    if request.authorization.token not in room["round_members"]:
        view.update(words={player: []}, scores={player: 0})
    elif room["in_progress"]:
        view["words"] = {player: room["words"][player]}
        view["scores"] = {player: room["scores"][player]}
    else:
        view.update(words=room["words"], scores=room["scores"])
    return jsonify(view)


@rooms_bp.route('/game-results/<roomId>', methods=['GET'])
def get_game_results(roomId):
    if roomId not in rooms:
        return jsonify({"error": "Room not found"}), 404
    room = rooms[roomId]
    if request_member(room, request) is None:
        return jsonify({"error": "Room membership required"}), 403
    if room["in_progress"] or not room["round_members"]:
        return jsonify({"error": "Results are available after the round ends"}), 409
    if request.authorization.token not in room["round_members"]:
        return jsonify({"error": "Results are for players in this round"}), 403
    return jsonify(
        players=list(room["scores"]),
        words=room["words"],
        scores=room["scores"],
        roundId=room.get("baseline_round_id"),
        totalWords=get_total_words(room.get("baseline_round_id")),
    )

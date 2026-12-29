import { apiPost, apiGet } from "../client";

export const validateWord = async (word, roomId, token) => {
  return apiPost("/check_word", { word, roomId }, token);
};

export const getGameResults = async (roomId, token) => {
  return apiGet(`/game-results/${roomId}`, token);
};

export const createRoom = async (player, playerId) => {
  return apiPost("/create-room", { player, playerId });
};

export const joinRoom = async (roomId, player, playerId) => {
  return apiPost("/join-game-room", { roomId, player, playerId });
};

export const getPlayerLedger = async (playerId) => {
  return apiGet(`/player-ledger/${playerId}`);
};

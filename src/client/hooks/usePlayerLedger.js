import { useQuery } from "@tanstack/react-query";
import { getPlayerLedger } from "../../api/services/wordvaultService";

export const usePlayerLedger = (playerId) =>
  useQuery({
    queryKey: ["player-ledger", playerId],
    queryFn: () => getPlayerLedger(playerId),
    enabled: Boolean(playerId),
    retry: false,
  });

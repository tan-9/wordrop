import { useQuery } from "@tanstack/react-query";
import { getGameResults } from "../../api/services/wordvaultService";

export const useGameResult = (roomId, token, roundEndsAt) => {
  return useQuery({
    queryKey: ["game-results", roomId, roundEndsAt],
    queryFn: () => getGameResults(roomId, token),
    enabled: !!roomId && !!token,
    retry: (failureCount, error) => error.status !== 404 && failureCount < 3,
    refetchInterval: (query) =>
      query.state.data?.roundId && query.state.data.totalWords == null
        ? 1000
        : false,
  });
};

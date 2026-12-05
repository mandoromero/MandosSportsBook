import { useReducer, useEffect } from "react";
import axios from "axios";

const initialState = {
  games: [],
  loading: true,
  error: null,
};

function gamesReducer(state, action) {
  switch (action.type) {
    case "FETCH_START":
      return {
        ...state,
        loading: true,
        error: null,
      };

    case "FETCH_SUCCESS":
      return {
        ...state,
        games: action.payload,
        loading: false,
        error: null,
      };

    case "FETCH_ERROR":
      return {
        ...state,
        games: [],
        loading: false,
        error: action.payload,
      };

    default:
      return state;
  }
}

export default function useGames(token, nflWeek, season = 2026) {
  const [state, dispatch] = useReducer(gamesReducer, initialState);

  useEffect(() => {
    const fetchGames = async () => {
      dispatch({ type: "FETCH_START" });

      try {
        const res = await axios.get(
          `http://localhost:5001/api/nfl/schedule/season/${season}/week/${nflWeek}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log("🏈 NFL Games response:", res.data.games);
        console.log("🏈 Number of games:", res.data.games?.length);

        console.table(
          res.data.games.map((game) => ({
            game_id: game.game_id,
            week: game.week,
            away_team: game.away_team,
            home_team: game.home_team,
          }))
        );

        dispatch({
          type: "FETCH_SUCCESS",
          payload: res.data.games,
        });

      } catch (err) {
        console.error("🔥 useGames error:", err);

        dispatch({
          type: "FETCH_ERROR",
          payload: err.message,
        });

        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }
      }
    };

    if (token && nflWeek) {
      fetchGames();
    }
  }, [token, nflWeek, season]);

  return state;
}
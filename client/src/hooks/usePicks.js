import { useReducer } from "react";

const initialState = {
  selectedTeam: {},
  totalPoints: "",
};

function picksReducer(state, action) {
  switch (action.type) {
    case "SELECT_TEAM": {
      const { game, pick } = action.payload;

      const gameId = String(game.game_id);

      const gameDate = new Date(game.commence_time);

      // Identify Monday evening games
      const isMondayNight =
        gameDate.getDay() === 1 &&
        gameDate.getHours() >= 17;

      return {
        ...state,
        selectedTeam: {
          ...state.selectedTeam,
          [gameId]: {
            gameId: gameId,
            game,
            pick,
            team: pick === "A" ? game.away_team : game.home_team,
            isMondayNight,
          },
        },
      };
    }

    case "REMOVE_TEAM": {
      const updatedPicks = { ...state.selectedTeam };

      delete updatedPicks[action.payload];

      return {
        ...state,
        selectedTeam: updatedPicks,
      };
    }

    case "SET_POINTS":
      return {
        ...state,
        totalPoints: action.payload,
      };

    case "RESET_PICKS":
      return initialState;

    default:
      return state;
  }
}

export default function usePicks() {
  const [state, dispatch] = useReducer(
    picksReducer,
    initialState
  );

  const selectTeam = (game, pick) => {
    dispatch({
      type: "SELECT_TEAM",
      payload: { game, pick },
    });
  };

  const removeTeam = (gameId) => {
    dispatch({
      type: "REMOVE_TEAM",
      payload: gameId,
    });
  };

  const setPoints = (points) => {
    dispatch({
      type: "SET_POINTS",
      payload: points,
    });
  };

  const resetPicks = () => {
    dispatch({
      type: "RESET_PICKS",
    });
  };

  return {
    state,
    selectTeam,
    removeTeam,
    setPoints,
    resetPicks,
  };
}
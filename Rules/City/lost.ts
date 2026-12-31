import cityLost from '@civ-clone/base-player/lib/rules/cityLost';

// Losing a city, a computer player is out once it has no cities (v474.05 `StartGameMenu.cs` L644-716, checked after every
//  capture), and a person once they have no cities and no Settlers to found one with (`GameEngine.cs` L111-120).
export const getRules: ReturnType<typeof cityLost> = cityLost('civ1-player');

export default getRules;

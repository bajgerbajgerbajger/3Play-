import { PlayerMedia, Series } from './index';

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Series: { series: Series };
  Player: { media: PlayerMedia };
};

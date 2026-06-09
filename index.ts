export interface Movie {
  id: number;
  titulo: string;
  genero: string;
  ano: number;
  capa: string;
  favorito: boolean;
}

export interface MovieFormData {
  titulo: string;
  genero: string;
  ano: string;
  capa: string;
}

export type RootStackParamList = {
  MainTabs: undefined;
  Details: { movieId: number };
  AddMovie: undefined;
};

export type TabParamList = {
  Home: undefined;
  Favorites: undefined;
};
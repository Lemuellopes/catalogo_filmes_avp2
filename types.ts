// ==========================================================
// types.ts
// Centralização de todas as tipagens da aplicação.
// Requisito da AVP: TypeScript tipado.
// ==========================================================

// ==========================================================
// Interface principal do catálogo
// Representa um filme/série armazenado no JSON Server
// ==========================================================

export interface Movie {
  id: number;
  titulo: string;
  genero: string;
  ano: number;
  capa: string;
  favorito: boolean;
}

// ==========================================================
// Tipo utilizado no formulário de cadastro
// O id é gerado pelo JSON Server
// O favorito inicia como false automaticamente
// ==========================================================

export type MovieFormData = {
  titulo: string;
  genero: string;
  ano: string;
  capa: string;
};

// ==========================================================
// Navegação Stack
// Define quais parâmetros cada tela recebe
// Requisito da AVP: rotas tipadas
// ==========================================================

export type RootStackParamList = {
  MainTabs: undefined;

  AddMovie: undefined;

  Details: {
    movieId: number;
  };
};

// ==========================================================
// Navegação Bottom Tabs
// Abas inferiores da aplicação
// ==========================================================

export type TabParamList = {
  Home: undefined;
  Favorites: undefined;
};
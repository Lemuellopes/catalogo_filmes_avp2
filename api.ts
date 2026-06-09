// ==========================================================
// api.ts
// Serviço central de comunicação com a API fake.
// Requisito da AVP: usar Axios + JSON Server.
// ==========================================================

import axios from 'axios';
import { Platform } from 'react-native';
import { Movie } from './types';

// ==========================================================
// BASE URL - Endereço do JSON Server
// Web: localhost
// Android Emulator: 10.0.2.2
// Celular físico: trocar LOCAL_IP pelo IPv4 do computador
// ==========================================================

const LOCALHOST_WEB = 'http://localhost:3000';
const LOCALHOST_ANDROID = 'http://10.0.2.2:3000';

// Exemplo para celular físico:
// const LOCAL_IP = 'http://192.168.0.10:3000';
const LOCAL_IP = 'http://localhost:3000';

const BASE_URL =
  Platform.OS === 'android'
    ? LOCALHOST_ANDROID
    : Platform.OS === 'web'
    ? LOCALHOST_WEB
    : LOCAL_IP;

// ==========================================================
// AXIOS - Instância principal da API
// Todas as requisições do app passam por aqui.
// ==========================================================

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==========================================================
// GET - Buscar todos os filmes/séries
// Usado na HomeScreen para carregar o catálogo.
// Endpoint do JSON Server: /filmes
// ==========================================================

export const getMovies = async (): Promise<Movie[]> => {
  const response = await api.get<Movie[]>('/filmes');
  return response.data;
};

// ==========================================================
// GET POR ID - Buscar detalhes de um filme/série
// Usado na DetailsScreen.
// Exemplo: /filmes/1
// ==========================================================

export const getMovieById = async (id: number): Promise<Movie> => {
  const response = await api.get<Movie>(`/filmes/${id}`);
  return response.data;
};

// ==========================================================
// GET COM FILTRO - Buscar apenas favoritos
// Usado na FavoritesScreen.
// Exemplo: /filmes?favorito=true
// ==========================================================

export const getFavorites = async (): Promise<Movie[]> => {
  const response = await api.get<Movie[]>('/filmes?favorito=true');
  return response.data;
};

// ==========================================================
// POST - Adicionar novo filme/série
// Usado na AddMovieScreen.
// O id é gerado automaticamente pelo JSON Server.
// ==========================================================

export const addMovie = async (movie: Omit<Movie, 'id'>): Promise<Movie> => {
  const response = await api.post<Movie>('/filmes', movie);
  return response.data;
};

// ==========================================================
// DELETE - Excluir filme/série do catálogo
// Usado na DetailsScreen.
// Remove o item também do db.json.
// ==========================================================

export const deleteMovie = async (id: number): Promise<void> => {
  await api.delete(`/filmes/${id}`);
};

// ==========================================================
// PATCH - Favoritar ou desfavoritar filme/série
// Usado na HomeScreen, DetailsScreen e FavoritesScreen.
// Atualiza apenas o campo "favorito".
// ==========================================================

export const toggleFavorite = async (
  id: number,
  favorito: boolean
): Promise<Movie> => {
  const response = await api.patch<Movie>(`/filmes/${id}`, {
    favorito,
  });

  return response.data;
};
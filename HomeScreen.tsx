// ==========================================================
// HomeScreen.tsx
// Tela principal do catálogo.
// Requisitos da AVP:
// - GET para listar filmes/séries
// - PATCH para favoritar/desfavoritar
// - DELETE para excluir filme diretamente da lista
// - useState, useEffect e useFocusEffect
// ==========================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  StatusBar,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

import { Movie } from './types';
import { RootStackParamList } from './types';
import { getMovies, toggleFavorite, deleteMovie } from './api';
import MovieCard from './MovieCard';
import SearchBar from './SearchBar';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';
import { colors, spacing, fontSize, fontWeight, radius } from './theme';

type HomeNavProp = StackNavigationProp<RootStackParamList, 'MainTabs'>;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeNavProp>();

  // ==========================================================
  // useState - Estados principais da tela
  // movies: lista original vinda da API
  // filtered: lista filtrada pela busca
  // search: texto digitado na busca
  // loading: carregamento inicial
  // refreshing: atualização manual
  // error: mensagem de erro de conexão
  // ==========================================================
  const [movies, setMovies] = useState<Movie[]>([]);
  const [filtered, setFiltered] = useState<Movie[]>([]);
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // ==========================================================
  // useFocusEffect - Recarrega os filmes sempre que a tela
  // recebe foco. Isso faz o filme recém-cadastrado aparecer
  // ao voltar da AddMovieScreen.
  // ==========================================================
  useFocusEffect(
    useCallback(() => {
      fetchMovies();
    }, [])
  );

  // ==========================================================
  // useEffect - Filtra filmes conforme o texto de busca
  // Executa sempre que search ou movies for alterado.
  // ==========================================================
  useEffect(() => {
    const query = search.toLowerCase().trim();

    setFiltered(
      movies.filter(
        (movie) =>
          movie.titulo.toLowerCase().includes(query) ||
          movie.genero.toLowerCase().includes(query)
      )
    );
  }, [search, movies]);

  // ==========================================================
  // GET - Busca todos os filmes/séries no JSON Server
  // Função getMovies está no api.ts
  // Endpoint: /filmes
  // ==========================================================
  const fetchMovies = async () => {
    try {
      setError(null);

      const data = await getMovies();
      setMovies(data);
    } catch {
      setError(
        'Não foi possível conectar ao servidor.\nVerifique se o JSON Server está rodando.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ==========================================================
  // Atualização manual da lista
  // Permite puxar a tela para recarregar os dados da API.
  // ==========================================================
  const handleRefresh = () => {
    setRefreshing(true);
    fetchMovies();
  };

  // ==========================================================
  // PATCH - Favoritar/desfavoritar filme
  // Atualiza o campo favorito no db.json e no estado local.
  // ==========================================================
  const handleFavorite = async (movie: Movie) => {
    try {
      const updatedMovie = await toggleFavorite(movie.id, !movie.favorito);

      setMovies((prevMovies) =>
        prevMovies.map((item) =>
          item.id === movie.id ? updatedMovie : item
        )
      );
    } catch {
      Alert.alert('Erro', 'Não foi possível atualizar o favorito.');
    }
  };

  // ==========================================================
  // DELETE - Excluir filme diretamente da Home
  // Remove do JSON Server e também da lista local.
  // ==========================================================
  const handleDelete = async (movie: Movie) => {
  const confirmar = globalThis.confirm(
    `Deseja realmente excluir "${movie.titulo}"?`
  );

  if (!confirmar) return;

  try {
    await deleteMovie(movie.id);

    setMovies((prevMovies) =>
      prevMovies.filter((item) => item.id !== movie.id)
    );
  } catch {
    globalThis.alert('Não foi possível excluir o filme.');
  }
};

  const renderItem = ({ item }: { item: Movie }) => (
    <MovieCard
      movie={item}
      onPress={() => navigation.navigate('Details', { movieId: item.id })}
      onFavorite={() => handleFavorite(item)}
      onDelete={() => handleDelete(item)}
    />
  );

  if (loading) {
    return <LoadingSpinner message="Carregando catálogo..." />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* ======================================================
          HEADER - Título, contador e botão de cadastro
      ====================================================== */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>🎬 CineLog</Text>

          <Text style={styles.headerSub}>
            {movies.length} título{movies.length !== 1 ? 's' : ''} no catálogo
          </Text>
        </View>

        {/* Navegação para AddMovieScreen */}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddMovie')}
        >
          <Ionicons name="add" size={24} color={colors.black} />
        </TouchableOpacity>
      </View>

      {/* ======================================================
          BUSCA - Filtra por título ou gênero
      ====================================================== */}
      <SearchBar value={search} onChangeText={setSearch} />

      {/* ======================================================
          ERRO - Aparece se a API não estiver rodando
      ====================================================== */}
      {error && (
        <View style={styles.errorBox}>
          <Ionicons name="wifi-outline" size={20} color={colors.accent} />

          <Text style={styles.errorText}>{error}</Text>

          <TouchableOpacity style={styles.retryBtn} onPress={fetchMovies}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ======================================================
          LISTA - Renderiza os cards dos filmes
      ====================================================== */}
      {!error && (
        <FlatList<Movie>
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title={search ? 'Nenhum resultado encontrado' : 'Catálogo vazio'}
              subtitle={
                search
                  ? `Nenhum filme ou série para "${search}"`
                  : 'Toque em + para adicionar o primeiro título'
              }
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  headerTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.black,
    letterSpacing: -0.5,
  },
  headerSub: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  addBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    justifyContent: 'space-between',
  },
  listContent: {
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  errorBox: {
    backgroundColor: 'rgba(224,92,92,0.1)',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(224,92,92,0.3)',
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  errorText: {
    color: colors.accent,
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  retryText: {
    color: colors.white,
    fontWeight: fontWeight.bold,
    fontSize: fontSize.sm,
  },
});

export default HomeScreen;
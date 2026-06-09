// ==========================================================
// FavoritesScreen.tsx
// Tela de favoritos.
// Requisitos da AVP:
// - GET com filtro na API fake
// - PATCH para remover dos favoritos
// - React Hooks: useState e useFocusEffect
// ==========================================================

import React, { useState, useCallback } from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
  Alert,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { Movie, RootStackParamList } from './types';
import { getFavorites, toggleFavorite } from './api';
import MovieCard from './MovieCard';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';
import { colors, spacing, fontSize, fontWeight } from './theme';

type FavNavProp = StackNavigationProp<RootStackParamList, 'MainTabs'>;

const FavoritesScreen: React.FC = () => {
  const navigation = useNavigation<FavNavProp>();

  // ==========================================================
  // useState - Controle dos favoritos carregados da API
  // favorites: lista apenas com favorito = true
  // loading: controla carregamento inicial
  // refreshing: controla atualização manual da lista
  // ==========================================================
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // ==========================================================
  // useFocusEffect - Recarrega favoritos ao entrar na aba
  // Importante porque o usuário pode favoritar na Home/Detalhes
  // ==========================================================
  useFocusEffect(
    useCallback(() => {
      fetchFavorites();
    }, [])
  );

  // ==========================================================
  // GET COM FILTRO - Busca somente filmes favoritos
  // Endpoint usado no api.ts: /filmes?favorito=true
  // Requisito da AVP: visualizar apenas favoritos
  // ==========================================================
  const fetchFavorites = async () => {
    try {
      const data = await getFavorites();
      setFavorites(data);
    } catch {
      Alert.alert(
        'Erro',
        'Não foi possível carregar os favoritos. Verifique se o JSON Server está rodando.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ==========================================================
  // Atualização manual - Pull to refresh
  // Permite recarregar a lista sem reiniciar o app
  // ==========================================================
  const handleRefresh = () => {
    setRefreshing(true);
    fetchFavorites();
  };

  // ==========================================================
  // PATCH - Remove filme dos favoritos
  // Atualiza favorito=false no servidor fake
  // e remove imediatamente da lista local
  // ==========================================================
  const handleFavorite = async (movie: Movie) => {
    try {
      await toggleFavorite(movie.id, false);

      setFavorites((prev) =>
        prev.filter((item) => item.id !== movie.id)
      );
    } catch {
      Alert.alert('Erro', 'Não foi possível remover dos favoritos.');
    }
  };

  const renderItem = ({ item }: { item: Movie }) => (
    <MovieCard
      movie={item}
      onPress={() => navigation.navigate('Details', { movieId: item.id })}
      onFavorite={() => handleFavorite(item)}
    />
  );

  if (loading) {
    return <LoadingSpinner message="Carregando favoritos..." />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* ======================================================
          HEADER - Contador de favoritos
      ====================================================== */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⭐ Favoritos</Text>

        <Text style={styles.headerSub}>
          {favorites.length} título{favorites.length !== 1 ? 's' : ''}{' '}
          favoritado{favorites.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* ======================================================
          LISTA - Exibe apenas filmes retornados pelo GET filtrado
      ====================================================== */}
      <FlatList<Movie>
        data={favorites}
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
            icon="star-outline"
            title="Nenhum favorito ainda"
            subtitle="Marque filmes com ⭐ para vê-los aqui"
          />
        }
      />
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
  row: {
    justifyContent: 'space-between',
  },
  listContent: {
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
});

export default FavoritesScreen;
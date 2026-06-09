// ==========================================================
// DetailsScreen.tsx
// Tela de detalhes do filme/série.
// Requisitos da AVP:
// - GET por ID usando Axios
// - PATCH para favoritar/desfavoritar
// - DELETE para excluir do catálogo
// - React Hooks: useState e useEffect
// ==========================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

import { Movie, RootStackParamList } from './types';
import { getMovieById, deleteMovie, toggleFavorite } from './api';
import LoadingSpinner from './LoadingSpinner';
import ConfirmModal from './ConfirmModal';
import { colors, spacing, fontSize, fontWeight, radius } from './theme';

type DetailsRouteProp = RouteProp<RootStackParamList, 'Details'>;
type DetailsNavProp = StackNavigationProp<RootStackParamList, 'Details'>;

const { width } = Dimensions.get('window');

const DetailsScreen: React.FC = () => {
  // ==========================================================
  // NAVEGAÇÃO - Recebe o ID do filme enviado pela HomeScreen
  // navigation: permite voltar para a tela anterior
  // route.params.movieId: ID usado para buscar o filme na API
  // ==========================================================
  const route = useRoute<DetailsRouteProp>();
  const navigation = useNavigation<DetailsNavProp>();
  const { movieId } = route.params;

  // ==========================================================
  // useState - Estados locais da tela
  // movie: armazena os dados retornados da API
  // loading: controla carregamento inicial
  // deleteLoading: controla carregamento do DELETE
  // showConfirm: controla exibição do modal de confirmação
  // ==========================================================
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);

  // ==========================================================
  // useEffect - Ciclo de vida do componente
  // Executa a busca do filme sempre que a tela abre
  // ou quando o movieId for alterado
  // ==========================================================
  useEffect(() => {
    fetchMovie();
  }, [movieId]);

  // ==========================================================
  // GET POR ID - Busca os detalhes de um filme específico
  // Requisito da AVP: consumo de API com Axios
  // Função getMovieById está implementada no api.ts
  // ==========================================================
  const fetchMovie = async () => {
    try {
      const data = await getMovieById(movieId);
      setMovie(data);
    } catch {
      Alert.alert(
        'Erro',
        'Não foi possível carregar os detalhes. Verifique se o JSON Server está rodando.'
      );
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // PATCH - Favoritar ou desfavoritar filme
  // Atualiza o campo "favorito" no servidor fake
  // e também atualiza o estado local da tela
  // ==========================================================
  const handleFavorite = async () => {
    if (!movie) return;

    try {
      const updatedMovie = await toggleFavorite(movie.id, !movie.favorito);
      setMovie(updatedMovie);
    } catch {
      Alert.alert('Erro', 'Não foi possível atualizar o favorito.');
    }
  };

  // ==========================================================
  // DELETE - Remove filme do catálogo
  // Requisito da AVP: excluir título usando Axios
  // Após excluir, o usuário volta para a tela principal
  // ==========================================================
  const handleDelete = async () => {
    if (!movie) return;

    setDeleteLoading(true);

    try {
      await deleteMovie(movie.id);

      setShowConfirm(false);

      Alert.alert(
        'Filme excluído',
        `"${movie.titulo}" foi removido do catálogo e do db.json.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch {
      Alert.alert(
        'Erro ao excluir',
        'Não foi possível excluir o filme. Verifique o JSON Server.'
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading || !movie) {
    return <LoadingSpinner message="Carregando detalhes..." />;
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      <ScrollView showsVerticalScrollIndicator={false} bounces>
        {/* ======================================================
            CAPA PRINCIPAL - Imagem grande do filme/série
        ====================================================== */}
        <View style={styles.heroWrapper}>
          <Image
            source={{ uri: movie.capa }}
            style={styles.hero}
            resizeMode="cover"
          />

          <View style={styles.heroOverlay} />

          {/* Botão de voltar */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={22} color={colors.white} />
          </TouchableOpacity>

          {/* Botão PATCH favorito no topo */}
          <TouchableOpacity style={styles.favBtn} onPress={handleFavorite}>
            <Ionicons
              name={movie.favorito ? 'star' : 'star-outline'}
              size={22}
              color={movie.favorito ? colors.favorite : colors.white}
            />
          </TouchableOpacity>
        </View>

        {/* ======================================================
            INFORMAÇÕES - Dados essenciais exigidos no PDF
            título, gênero, ano e capa
        ====================================================== */}
        <View style={styles.content}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{movie.genero}</Text>
          </View>

          <Text style={styles.title}>{movie.titulo}</Text>

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Ionicons
                name="calendar-outline"
                size={16}
                color={colors.primary}
              />
              <Text style={styles.statText}>{movie.ano}</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Ionicons
                name={movie.favorito ? 'star' : 'star-outline'}
                size={16}
                color={colors.primary}
              />
              <Text style={styles.statText}>
                {movie.favorito ? 'Favoritado' : 'Não favoritado'}
              </Text>
            </View>
          </View>

          {/* ======================================================
              AÇÕES - PATCH favorito e DELETE excluir
          ====================================================== */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[
                styles.actionBtn,
                movie.favorito ? styles.favActionActive : styles.favAction,
              ]}
              onPress={handleFavorite}
            >
              <Ionicons
                name={movie.favorito ? 'star' : 'star-outline'}
                size={20}
                color={movie.favorito ? colors.black : colors.primary}
              />
              <Text
                style={[
                  styles.actionText,
                  {
                    color: movie.favorito ? colors.black : colors.primary,
                  },
                ]}
              >
                {movie.favorito ? 'Remover favorito' : 'Favoritar'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, styles.deleteAction]}
              onPress={() => setShowConfirm(true)}
            >
              <Ionicons name="trash-outline" size={20} color={colors.white} />
              <Text style={[styles.actionText, { color: colors.white }]}>
                Excluir
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* ======================================================
          MODAL DE CONFIRMAÇÃO
          Evita exclusão acidental antes do DELETE
      ====================================================== */}
      <ConfirmModal
        visible={showConfirm}
        title="Excluir título"
        message={`Tem certeza que deseja excluir "${movie.titulo}" do catálogo? Essa ação não pode ser desfeita.`}
        onConfirm={handleDelete}
        onCancel={() => setShowConfirm(false)}
        loading={deleteLoading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  heroWrapper: {
    width: '100%',
    height: width * 1.3,
    position: 'relative',
  },
  hero: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.surfaceAlt,
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  backBtn: {
    position: 'absolute',
    top: 52,
    left: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: radius.full,
    padding: 10,
  },
  favBtn: {
    position: 'absolute',
    top: 52,
    right: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: radius.full,
    padding: 10,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  badge: {
    backgroundColor: colors.badge,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: colors.badgeText,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xxxl,
    fontWeight: fontWeight.black,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  statDivider: {
    width: 1,
    height: 16,
    backgroundColor: colors.border,
  },
  actions: {
    flexDirection: 'column',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  favAction: {
    backgroundColor: 'transparent',
    borderColor: colors.primary,
  },
  favActionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  deleteAction: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  actionText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
});

export default DetailsScreen;
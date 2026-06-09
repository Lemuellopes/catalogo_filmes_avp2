import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Movie } from './types';
import { colors, spacing, radius, fontSize, fontWeight } from './theme';

const CARD_WIDTH = (Dimensions.get('window').width - spacing.md * 3) / 2;

interface MovieCardProps {
  movie: Movie;
  onPress: () => void;
  onFavorite: () => void;
  onDelete?: () => void;
}

const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  onPress,
  onFavorite,
  onDelete,
}) => {
  return (
    <View style={styles.card}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
        <Image source={{ uri: movie.capa }} style={styles.cover} />

        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {movie.titulo}
          </Text>

          <View style={styles.badge}>
            <Text style={styles.badgeText} numberOfLines={1}>
              {movie.genero}
            </Text>
          </View>

          <Text style={styles.year}>{movie.ano}</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={onFavorite}>
          <Ionicons
            name={movie.favorito ? 'star' : 'star-outline'}
            size={16}
            color={movie.favorito ? colors.favorite : colors.textMuted}
          />
          <Text style={styles.actionText}>
            {movie.favorito ? 'Favorito' : 'Favoritar'}
          </Text>
        </TouchableOpacity>

        {onDelete && (
          <TouchableOpacity style={styles.deleteActionBtn} onPress={onDelete}>
            <Ionicons name="trash-outline" size={16} color={colors.white} />
            <Text style={styles.deleteActionText}>Excluir</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cover: {
    width: '100%',
    height: CARD_WIDTH * 1.4,
    backgroundColor: colors.surfaceAlt,
  },
  info: {
    padding: spacing.sm,
    gap: 4,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    lineHeight: 18,
  },
  badge: {
    backgroundColor: colors.badge,
    borderRadius: radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  badgeText: {
    color: colors.badgeText,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  year: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
  },
  actionBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  actionText: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  deleteActionBtn: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  deleteActionText: {
    color: colors.white,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
  },
});

export default MovieCard;
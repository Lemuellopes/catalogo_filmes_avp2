// ==========================================================
// AddMovieScreen.tsx
// Tela de cadastro de filmes/séries.
// Requisito da AVP: formulário + POST usando Axios.
// ==========================================================

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { MovieFormData } from './types';
import { addMovie } from './api';
import { colors, spacing, fontSize, fontWeight, radius } from './theme';

const GENRES = [
  'Ação',
  'Aventura',
  'Animação',
  'Comédia',
  'Crime',
  'Drama',
  'Ficção Científica',
  'Romance',
  'Terror',
  'Thriller',
];

const AddMovieScreen: React.FC = () => {
  const navigation = useNavigation();

  // ==========================================================
  // useState - Controle dos dados do formulário
  // ==========================================================
  const [form, setForm] = useState<MovieFormData>({
    titulo: '',
    genero: '',
    ano: '',
    capa: '',
  });

  // ==========================================================
  // useState - Estados visuais
  // loading: carregamento durante o POST
  // previewError: erro ao carregar imagem da capa
  // ==========================================================
  const [loading, setLoading] = useState<boolean>(false);
  const [previewError, setPreviewError] = useState<boolean>(false);

  // ==========================================================
  // Atualiza campos do formulário
  // ==========================================================
  const updateField = (field: keyof MovieFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    if (field === 'capa') {
      setPreviewError(false);
    }
  };

  // ==========================================================
  // Validação antes do POST
  // ==========================================================
  const validate = (): string | null => {
    if (!form.titulo.trim()) return 'Informe o título.';
    if (!form.genero.trim()) return 'Selecione o gênero.';

    const anoNum = Number(form.ano);

    if (
      !Number.isInteger(anoNum) ||
      anoNum < 1888 ||
      anoNum > new Date().getFullYear() + 2
    ) {
      return 'Informe um ano válido. Exemplo: 2014.';
    }

    if (!form.capa.trim() || !form.capa.trim().startsWith('http')) {
      return 'Informe uma URL válida para a capa. Ela deve começar com http.';
    }

    return null;
  };

  // ==========================================================
  // POST - Adiciona filme no JSON Server usando Axios
  // Depois do cadastro, volta para a Home.
  // A Home recarrega a lista com useFocusEffect.
  // ==========================================================
  const handleSubmit = async () => {
  const errorMessage = validate();

  if (errorMessage) {
    globalThis.alert(errorMessage);
    return;
  }

  setLoading(true);

  try {
    const novoFilme = await addMovie({
      titulo: form.titulo.trim(),
      genero: form.genero.trim(),
      ano: Number(form.ano),
      capa: form.capa.trim(),
      favorito: false,
    });

    console.log('Filme cadastrado:', novoFilme);

    globalThis.alert(`"${novoFilme.titulo}" foi adicionado ao catálogo.`);

    navigation.goBack();
  } catch (error) {
    console.log('Erro ao cadastrar:', error);

    globalThis.alert(
      'Erro ao cadastrar. Verifique se o JSON Server está rodando.'
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* NAVEGAÇÃO - Voltar */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Novo Título</Text>

          <View style={{ width: 24 }} />
        </View>

        {/* PREVIEW - Capa do filme */}
        <View style={styles.previewBox}>
          {form.capa && !previewError ? (
            <Image
              source={{ uri: form.capa }}
              style={styles.preview}
              resizeMode="cover"
              onError={() => setPreviewError(true)}
            />
          ) : (
            <View style={styles.previewPlaceholder}>
              <Ionicons
                name="image-outline"
                size={48}
                color={colors.textMuted}
              />
              <Text style={styles.previewPlaceholderText}>
                {previewError ? 'URL de imagem inválida' : 'Preview da capa'}
              </Text>
            </View>
          )}
        </View>

        {/* FORMULÁRIO */}
        <View style={styles.form}>
          {/* TÍTULO */}
          <View style={styles.field}>
            <Text style={styles.label}>
              <Ionicons name="film-outline" size={14} color={colors.primary} />{' '}
              Título *
            </Text>

            <TextInput
              style={styles.input}
              value={form.titulo}
              onChangeText={(value) => updateField('titulo', value)}
              placeholder="Ex: Interestelar"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          {/* GÊNERO - Chips clicáveis, sem dropdown bugado */}
          <View style={styles.field}>
            <Text style={styles.label}>
              <Ionicons
                name="pricetag-outline"
                size={14}
                color={colors.primary}
              />{' '}
              Gênero *
            </Text>

            <View style={styles.genreGrid}>
              {GENRES.map((genre) => (
                <TouchableOpacity
                  key={genre}
                  style={[
                    styles.genreChip,
                    form.genero === genre && styles.genreChipActive,
                  ]}
                  onPress={() => updateField('genero', genre)}
                >
                  <Text
                    style={[
                      styles.genreChipText,
                      form.genero === genre && styles.genreChipTextActive,
                    ]}
                  >
                    {genre}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ANO */}
          <View style={styles.field}>
            <Text style={styles.label}>
              <Ionicons
                name="calendar-outline"
                size={14}
                color={colors.primary}
              />{' '}
              Ano de Lançamento *
            </Text>

            <TextInput
              style={styles.input}
              value={form.ano}
              onChangeText={(value) => updateField('ano', value)}
              placeholder="Ex: 2014"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              maxLength={4}
            />
          </View>

          {/* URL DA CAPA */}
          <View style={styles.field}>
            <Text style={styles.label}>
              <Ionicons name="link-outline" size={14} color={colors.primary} />{' '}
              URL da Capa *
            </Text>

            <TextInput
              style={[styles.input, styles.inputMulti]}
              value={form.capa}
              onChangeText={(value) => updateField('capa', value)}
              placeholder="https://..."
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              keyboardType="url"
              multiline
            />
          </View>

          {/* BOTÃO POST */}
          <TouchableOpacity
            style={[styles.submitBtn, loading && styles.submitDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.black} />
            ) : (
              <>
                <Ionicons
                  name="cloud-upload-outline"
                  size={20}
                  color={colors.black}
                />
                <Text style={styles.submitText}>Adicionar ao Catálogo</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  headerTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  previewBox: {
    width: '100%',
    height: 220,
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  preview: {
    width: '100%',
    height: '100%',
  },
  previewPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  previewPlaceholderText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  form: {
    gap: spacing.lg,
  },
  field: {
    gap: 6,
  },
  label: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    color: colors.textPrimary,
    fontSize: fontSize.md,
  },
  inputMulti: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  genreChip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  genreChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  genreChipText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  genreChipTextActive: {
    color: colors.black,
    fontWeight: fontWeight.bold,
  },
  submitBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  submitDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: colors.black,
    fontWeight: fontWeight.bold,
    fontSize: fontSize.md,
  },
});

export default AddMovieScreen;
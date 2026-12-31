/**
 * Photo de profil (application mobile).
 * - <UserAvatar> : photo ronde, ou initiales sur fond bleu si aucune photo.
 * - pickAvatar() : choix dans la galerie ou prise de vue, recadrage carré, réduction à 256 px,
 *   puis renvoie une image JPEG en « data URL » prête à être envoyée à l'API (PUT /auth/avatar).
 */
import { Image, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { fileUrl } from '../lib/api';
import { colors, fonts } from '../lib/theme';

const SIZE = 256; // côté de la photo envoyée (px)

export function UserAvatar({ user, size = 54, uri }) {
  // Cloudinary (https…) tel quel, sinon chemin relatif servi par l'API
  const src = uri || (!user?.avatar_url ? null : user.avatar_url.startsWith('https://') ? user.avatar_url : fileUrl(user.avatar_url));
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (src) return <Image source={{ uri: src }} style={[box, { backgroundColor: colors.primary50 }]} accessibilityIgnoresInvertColors />;
  return (
    <View style={[box, { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: '#fff', fontFamily: fonts.headBlack, fontSize: Math.round(size * 0.34) }}>
        {(user?.first_name?.[0] || '') + (user?.last_name?.[0] || '')}
      </Text>
    </View>
  );
}

/**
 * Ouvre la galerie (source = 'library') ou l'appareil photo (source = 'camera').
 * Renvoie la data URL JPEG 256 × 256, ou null si l'utilisateur annule.
 */
export async function pickAvatar(source = 'library') {
  const perm = source === 'camera'
    ? await ImagePicker.requestCameraPermissionsAsync()
    : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error(source === 'camera'
    ? 'Autorisez l’accès à l’appareil photo dans les réglages du téléphone.'
    : 'Autorisez l’accès à vos photos dans les réglages du téléphone.');

  const options = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1 };
  const result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled || !result.assets?.length) return null;

  // Décodage limité à 1024 px (économise la mémoire avec les photos d'appareils récents), puis 256 × 256
  const ctx = ImageManipulator.manipulate(result.assets[0].uri, { maxWidth: 1024, maxHeight: 1024 });
  ctx.resize({ width: SIZE, height: SIZE });
  const img = await ctx.renderAsync();
  const saved = await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
  if (!saved.base64) throw new Error('Impossible de préparer la photo.');
  return `data:image/jpeg;base64,${saved.base64}`;
}

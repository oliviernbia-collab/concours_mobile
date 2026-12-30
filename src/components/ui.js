/**
 * Composants d'interface mobiles réutilisables : écran défilant, titres, cartes, cartes KPI colorées,
 * cartes statistiques, badges, boutons, champs, alertes et états vides.
 */
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { colors, fonts, radius, STATUS, SUBJECT_ICONS } from '../lib/theme';

export const Icon = ({ name, size = 16, color = colors.text2, solid = true, style }) => (
  <FontAwesome6 name={name} size={size} color={color} solid={solid} style={style} />
);

// Écran défilant avec « tirer pour rafraîchir ».
export function Screen({ children, refreshing, onRefresh, padded = true, contentStyle }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[padded && { padding: 16, paddingBottom: 32 }, contentStyle]}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} /> : undefined}
    >
      {children}
    </ScrollView>
  );
}

export const H1 = ({ children, style }) => <Text style={[s.h1, style]}>{children}</Text>;
export const H2 = ({ children, style }) => <Text style={[s.h2, style]}>{children}</Text>;
export const P = ({ children, muted, small, style, ...rest }) => (
  <Text style={[s.p, muted && { color: colors.muted }, small && { fontSize: 12.5 }, style]} {...rest}>{children}</Text>
);

// Carte blanche avec en-tête facultatif.
export function Card({ children, style, title, subtitle, right }) {
  return (
    <View style={[s.card, style]}>
      {(title || right) && (
        <View style={s.cardHead}>
          <View style={{ flex: 1 }}>
            {title && <Text style={s.cardTitle}>{title}</Text>}
            {subtitle && <P muted small>{subtitle}</P>}
          </View>
          {right}
        </View>
      )}
      {children}
    </View>
  );
}

const KPI = { purple: colors.purple, teal: colors.teal, navy: colors.navy, blue: colors.blue };
/** Carte KPI colorée (même langage visuel que le tableau de bord web). */
export function Kpi({ color = 'blue', icon, label, value, pill }) {
  return (
    <View style={[s.kpi, { backgroundColor: KPI[color] }]}>
      <View style={s.kpiCircle} />
      <View style={s.kpiIco}><Icon name={icon} size={17} color={KPI[color]} /></View>
      <View style={{ flex: 1 }}>
        <Text style={s.kpiLabel} numberOfLines={1}>{label}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Text style={s.kpiValue}>{value}</Text>
          {pill ? <Text style={[s.kpiPill, { color: KPI[color] }]}>{pill}</Text> : null}
        </View>
      </View>
    </View>
  );
}

// Couleurs douces des icônes (fond clair + icône foncée).
const TINTS = {
  orange: ['#FFF1E6', '#EA580C'], green: ['#E6F7F1', '#059669'], blue: ['#EAF1FF', '#2563EB'],
  purple: ['#F1EBFF', '#6D3FE0'], amber: ['#FFF5E0', '#D97706'], navy: ['#E7EDF5', '#0F2B4C'], red: ['#FDECEC', '#DC2626'],
};
export function TintIcon({ name, tint = 'blue', size = 40 }) {
  const [bg, fg] = TINTS[tint];
  return <View style={{ width: size, height: size, borderRadius: 10, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Icon name={name} color={fg} size={size * 0.4} /></View>;
}

// Carte statistique blanche.
export function Stat({ value, label, icon, tint = 'blue', foot }) {
  return (
    <View style={[s.card, { flex: 1, padding: 14 }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <Text style={s.statValue}>{value}</Text>
          <P muted small>{label}</P>
        </View>
        <TintIcon name={icon} tint={tint} size={36} />
      </View>
      {foot ? <View style={s.statFoot}><P muted small>{foot}</P></View> : null}
    </View>
  );
}

// Pastilles de statut.
const TONES = {
  success: [colors.successBg, colors.success], warning: [colors.warningBg, colors.warning], danger: [colors.dangerBg, colors.danger],
  info: [colors.infoBg, colors.info], muted: ['#F1F3F7', colors.muted],
};
export function Badge({ status, label, tone }) {
  const [l, t] = STATUS[status] || [status, 'muted'];
  const [bg, fg] = TONES[tone || t];
  return (
    <View style={[s.badge, { backgroundColor: bg }]}>
      <View style={[s.badgeDot, { backgroundColor: fg }]} />
      <Text style={[s.badgeText, { color: fg }]}>{label || l}</Text>
    </View>
  );
}

// Bouton (variantes : primaire, contour, succès, doux, danger).
export function Button({ title, onPress, icon, variant = 'primary', disabled, loading, small, style }) {
  const v = {
    primary: [colors.primary, '#fff', colors.primary], outline: ['#fff', colors.text2, colors.border],
    success: [colors.success, '#fff', colors.success], soft: [colors.primary50, colors.primary, colors.primary50],
    danger: [colors.danger, '#fff', colors.danger],
  }[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [s.btn, small && s.btnSm, { backgroundColor: v[0], borderColor: v[2], opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, style]}
    >
      {loading ? <ActivityIndicator color={v[1]} size="small" /> : icon ? <Icon name={icon} color={v[1]} size={small ? 12 : 14} /> : null}
      <Text style={[s.btnText, small && { fontSize: 13 }, { color: v[1] }]}>{title}</Text>
    </Pressable>
  );
}

// Champ de saisie avec icône et élément à droite (ex. œil du mot de passe).
export function Input({ label, icon, right, style, ...props }) {
  return (
    <View style={{ marginBottom: 14 }}>
      {label && <Text style={s.label}>{label}</Text>}
      <View style={s.inputWrap}>
        {icon && <Icon name={icon} color={colors.muted2} size={14} style={{ marginRight: 10 }} />}
        <TextInput placeholderTextColor={colors.muted2} style={[s.input, style]} {...props} />
        {right}
      </View>
    </View>
  );
}

// Icône colorée d'une matière.
export function SubjectBadge({ color, icon, size = 36 }) {
  return (
    <View style={{ width: size, height: size, borderRadius: 10, backgroundColor: color || colors.primary, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={SUBJECT_ICONS[icon] || 'book-open'} color="#fff" size={size * 0.42} />
    </View>
  );
}

// Message d'information, d'avertissement, d'erreur ou de succès.
export function Alert({ tone = 'info', children, icon }) {
  const [bg, fg] = TONES[tone];
  const ic = icon || { info: 'circle-info', warning: 'triangle-exclamation', danger: 'circle-xmark', success: 'circle-check' }[tone];
  return (
    <View style={[s.alert, { backgroundColor: bg }]} accessibilityRole="alert">
      <Icon name={ic} color={fg} size={15} style={{ marginTop: 2 }} />
      <Text style={[s.p, { color: fg, flex: 1, fontSize: 13.5 }]}>{children}</Text>
    </View>
  );
}

export const Loader = () => <View style={{ padding: 48, alignItems: 'center' }}><ActivityIndicator color={colors.primary} size="large" /></View>;

export function Empty({ icon = 'box-archive', title, text }) {
  return (
    <View style={{ alignItems: 'center', padding: 36 }}>
      <Icon name={icon} size={30} color={colors.muted2} />
      <Text style={[s.cardTitle, { marginTop: 12, textAlign: 'center' }]}>{title}</Text>
      {text && <P muted style={{ textAlign: 'center', marginTop: 4 }}>{text}</P>}
    </View>
  );
}

export const Row = ({ children, style }) => <View style={[{ flexDirection: 'row', gap: 12 }, style]}>{children}</View>;
export const Divider = () => <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 12 }} />;

// Feuille de styles partagée.
export const s = StyleSheet.create({
  h1: { fontFamily: fonts.headBlack, fontSize: 22, color: colors.text },
  h2: { fontFamily: fonts.head, fontSize: 17, color: colors.text },
  p: { fontFamily: fonts.regular, fontSize: 14, color: colors.text2, lineHeight: 20 },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 16, marginBottom: 12 },
  cardHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
  cardTitle: { fontFamily: fonts.head, fontSize: 15.5, color: colors.text },
  kpi: { borderRadius: radius.md, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14, overflow: 'hidden', marginBottom: 12, minHeight: 84 },
  kpiCircle: { position: 'absolute', right: -30, top: -30, width: 110, height: 110, borderRadius: 55, backgroundColor: 'rgba(255,255,255,0.08)' },
  kpiIco: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  kpiLabel: { color: 'rgba(255,255,255,0.92)', fontFamily: fonts.medium, fontSize: 13.5 },
  kpiValue: { color: '#fff', fontFamily: fonts.headBlack, fontSize: 22 },
  kpiPill: { backgroundColor: 'rgba(255,255,255,0.92)', fontFamily: fonts.semibold, fontSize: 11, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  statValue: { fontFamily: fonts.head, fontSize: 19, color: colors.text },
  statFoot: { borderTopWidth: 1, borderTopColor: colors.border, marginTop: 12, paddingTop: 10 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, alignSelf: 'flex-start' },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontFamily: fonts.semibold, fontSize: 11.5 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 46, paddingHorizontal: 18, borderRadius: 11, borderWidth: 1 },
  btnSm: { height: 34, paddingHorizontal: 12, borderRadius: 8 },
  btnText: { fontFamily: fonts.semibold, fontSize: 14.5 },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text2, marginBottom: 6 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: '#fff', paddingHorizontal: 12, minHeight: 48 },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.text, paddingVertical: 10 },
  alert: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 10, marginBottom: 12 },
});

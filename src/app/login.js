/**
 * Écran de connexion (candidats et responsables d'établissement).
 * Identifiant : e-mail, téléphone ou numéro de candidat.
 */
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Alert, Button, Icon, Input, P } from '../components/ui';
import { useAuth } from '../lib/auth';
import { API_URL } from '../lib/api';
import { colors, fonts } from '../lib/theme';
import { CONTACT } from '../lib/contact';

// Comptes de démonstration (à retirer en production).
const DEMO = [
  ['Candidat 3e', 'candidat@concours.ci', 'Candidat@2027'],
  ['Candidat Terminale', 'candidat.tle@concours.ci', 'Candidat@2027'],
  ['Établissement', 'etablissement@concours.ci', 'Ecole@2027'],
];

export default function Login() {
  const { login, verifyMfa } = useAuth();
  const [identifier, setId] = useState('');
  const [password, setPwd] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [mfaToken, setMfaToken] = useState(null); // étape 2 : double authentification
  const [code, setCode] = useState('');

  // Connexion puis redirection vers les onglets.
  const submit = async () => {
    setBusy(true); setError('');
    try {
      if (mfaToken) await verifyMfa(mfaToken, code);
      else {
        const r = await login(identifier.trim(), password);
        if (r?.mfa_required) { setMfaToken(r.mfa_token); return; } // on demande le code
      }
      router.replace('/(tabs)');
    }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.navy }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          {/* Bandeau tricolore (orange, blanc, vert) */}
          <View style={{ flexDirection: 'row', height: 4 }}>
            <View style={{ flex: 1, backgroundColor: colors.orange }} /><View style={{ flex: 1, backgroundColor: '#fff' }} /><View style={{ flex: 1, backgroundColor: colors.green }} />
          </View>
          <View style={{ padding: 24, paddingTop: 36 }}>
            {/* Logo officiel du concours */}
            <View style={{ width: 76, height: 76, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              <Image source={require('../../assets/images/logo-mark.png')} style={{ width: 66, height: 66 }} resizeMode="contain" accessibilityLabel="Logo du Concours d’Excellence" />
            </View>
            <Text style={{ fontFamily: fonts.headBlack, fontSize: 28, color: '#fff', marginTop: 18, lineHeight: 34 }}>Concours d’Excellence</Text>
            <Text style={{ fontFamily: fonts.semibold, color: 'rgba(255,255,255,0.7)', fontSize: 12, letterSpacing: 1 }}>INTERSCOLAIRE · CÔTE D’IVOIRE</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 }}>
            {/* Carte blanche du formulaire */}
            <Text style={{ fontFamily: fonts.headBlack, fontSize: 22, color: colors.text }}>Connexion</Text>
            <P muted style={{ marginBottom: 20 }}>E-mail, téléphone ou numéro de candidat.</P>
            {!!error && <Alert tone="danger">{error}</Alert>}
            {mfaToken ? (
              <>
                {/* Étape 2 : code de l'application d'authentification */}
                <Alert tone="info">Double authentification : saisissez le code à 6 chiffres affiché dans votre application.</Alert>
                <Input label="Code de vérification" icon="shield-halved" value={code} onChangeText={(v) => setCode(v.replace(/D/g, '').slice(0, 6))}
                  keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" placeholder="000000" maxLength={6} autoFocus
                  style={{ fontSize: 22, letterSpacing: 8, fontFamily: fonts.bold }} onSubmitEditing={submit} />
                <Button title="Vérifier et se connecter" icon="check" onPress={submit} loading={busy} disabled={code.length !== 6} />
                <Button title="Retour" variant="outline" onPress={() => { setMfaToken(null); setCode(''); setError(''); }} style={{ marginTop: 10 }} />
              </>
            ) : (<>
            <Input label="Identifiant" icon="user" value={identifier} onChangeText={setId} autoCapitalize="none" autoCorrect={false} placeholder="ex. 27300001" textContentType="username" />
            <Input label="Mot de passe" icon="lock" value={password} onChangeText={setPwd} secureTextEntry={!show} textContentType="password" onSubmitEditing={submit}
              right={<Pressable onPress={() => setShow(!show)} accessibilityLabel={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} hitSlop={10}><Icon name={show ? 'eye-slash' : 'eye'} color={colors.muted} /></Pressable>} />
            <Button title="Se connecter" icon="right-to-bracket" onPress={submit} loading={busy} disabled={!identifier || !password} />
            </>)}
            <P muted small style={{ textAlign: 'center', marginTop: 14 }}>Mot de passe oublié ? Adressez-vous à votre établissement ou appelez le {CONTACT.phone}.</P>
            {/* Comptes de démonstration : affichés uniquement en développement (__DEV__) */}
            {__DEV__ && <View style={{ marginTop: 22, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border, borderRadius: 12, padding: 12 }}>
              <Text style={{ fontFamily: fonts.bold, fontSize: 12.5, color: colors.text, marginBottom: 6 }}>Comptes de démonstration</Text>
              {DEMO.map(([l, u, p]) => (
                <Pressable key={u} onPress={() => { setId(u); setPwd(p); }} style={{ paddingVertical: 7, flexDirection: 'row', justifyContent: 'space-between' }}>
                  <P small>{l}</P><P small muted>{u}</P>
                </Pressable>
              ))}
            </View>}
            <P muted small style={{ textAlign: 'center', marginTop: 16, fontSize: 11 }}>Serveur : {API_URL}</P>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

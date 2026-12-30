import { useState } from 'react';
import { Text, View } from 'react-native';
import { Alert, Badge, Button, Card, Empty, Loader, P, Screen } from '../components/ui';
import { useApi } from '../lib/useApi';
import { api } from '../lib/api';
import { fmtDate } from '../lib/format';
import { colors, fonts } from '../lib/theme';

/** Certificats du candidat ; l'authenticité est vérifiée auprès du service public de vérification. */
export default function Certificates() {
  const { data, loading, refreshing, reload } = useApi('/awards/certificates');
  const [checked, setChecked] = useState({});
  const verify = async (ref) => {
    try { const r = await api(`/public/verify/${ref}`); setChecked({ ...checked, [ref]: r.valid ? 'ok' : 'ko' }); }
    catch { setChecked({ ...checked, [ref]: 'ko' }); }
  };
  return (
    <Screen refreshing={refreshing} onRefresh={reload}>
      <Alert tone="info">Le PDF imprimable est téléchargeable depuis le site web, rubrique « Mes certificats ».</Alert>
      {loading ? <Loader /> : !data?.length ? <Empty icon="certificate" title="Aucun certificat" text="Les certificats sont délivrés après la publication des résultats définitifs." /> : data.map((c) => (
        <Card key={c.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.head, fontSize: 15.5, color: colors.text }}>{c.subject || 'Certificat'}</Text>
            <Badge status={c.type} />
          </View>
          <P style={{ marginTop: 8 }}>{c.mention}</P>
          <P muted small style={{ marginTop: 4 }}>{c.edition} · délivré le {fmtDate(c.issued_at)}</P>
          <View style={{ backgroundColor: colors.surface2, borderRadius: 10, padding: 10, marginVertical: 12, borderWidth: 1, borderColor: colors.border }}>
            <P muted small>Référence de vérification</P>
            <Text style={{ fontFamily: fonts.bold, fontSize: 16, letterSpacing: 1, color: colors.navy }} selectable>{c.reference}</Text>
          </View>
          {checked[c.reference] === 'ok' ? <Alert tone="success">Certificat authentique.</Alert>
            : checked[c.reference] === 'ko' ? <Alert tone="danger">Vérification impossible.</Alert>
            : <Button small variant="soft" icon="qrcode" title="Vérifier l’authenticité" onPress={() => verify(c.reference)} />}
        </Card>
      ))}
    </Screen>
  );
}

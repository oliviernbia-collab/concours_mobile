/**
 * Accueil : tableau de bord du candidat (épreuves, notes, convocations)
 * ou de l'établissement (candidats, copies, moyennes par discipline).
 */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Alert, Badge, Button, Card, Empty, H1, Kpi, Loader, P, Row, Screen, Stat, SubjectBadge } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useApi } from '../../lib/useApi';
import { fmtDate, fmtDateTime } from '../../lib/format';
import { colors, fonts } from '../../lib/theme';

// Barres de progression des notes publiées.
function ScoreBars({ results }) {
  return results.map((r) => (
    <View key={r.subject} style={{ marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
        <P style={{ fontFamily: fonts.semibold }}>{r.subject}</P>
        <P style={{ fontFamily: fonts.bold, color: colors.text }}>{Number(r.score).toLocaleString('fr-FR')}/{r.max_score}</P>
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: '#EDF0F6', overflow: 'hidden' }}>
        <View style={{ width: `${(r.score / r.max_score) * 100}%`, height: '100%', backgroundColor: r.color, borderRadius: 4 }} />
      </View>
    </View>
  ));
}

// Accueil du candidat.
function StudentHome({ d, user }) {
  const k = d.kpis;
  const [now] = useState(() => Date.now()); // heure de référence pour « ouverte / à venir »
  const st = d.student;
  return (
    <>
      <H1>Bonjour {user.first_name} 👋</H1>
      <P muted style={{ marginBottom: 16 }}>N° {st.candidate_number} · {st.level_name}{st.series_code ? ` ${st.series_code}` : ''} · {st.school_name}</P>
      {st.status !== 'verified' && <Alert tone="warning">Inscription en cours de vérification : vous pourrez composer après validation.</Alert>}
      <Kpi color="purple" icon="file-lines" label="Épreuves programmées" value={k.exams} pill={`${k.done} passée(s)`} />
      <Kpi color="teal" icon="chart-column" label="Moyenne publiée" value={k.average != null ? `${k.average}/100` : '—'} />
      <Row>
        <Stat value={k.convocations} label="Convocation(s)" icon="id-card" tint="navy" />
        <Stat value={k.certificates} label="Certificat(s)" icon="certificate" tint="amber" />
      </Row>
      <View style={{ height: 12 }} />
      <Card title="Mes épreuves" right={<Pressable onPress={() => router.push('/(tabs)/epreuves')}><P style={{ color: colors.primary, fontFamily: fonts.semibold }}>Tout voir</P></Pressable>}>
        {d.exams.length === 0 && <Empty title="Aucune épreuve programmée" />}
        {d.exams.map((e) => {
          const open = new Date(e.window_start).getTime() <= now && new Date(e.window_end).getTime() > now && e.status === 'published';
          return (
            <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
              <SubjectBadge color={e.color} icon={e.icon} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.semibold, color: colors.text }}>{e.subject}</Text>
                <P muted small>{fmtDateTime(e.window_start)} · {e.duration_minutes} min</P>
              </View>
              {e.submitted_at ? <Badge status="submitted" label="Rendue" /> : open ? <Badge status="open" /> : <Badge status={new Date(e.window_start).getTime() > now ? 'upcoming' : 'closed'} />}
            </View>
          );
        })}
      </Card>
      {d.results.length > 0 && <Card title="Mes notes publiées"><ScoreBars results={d.results} /></Card>}
    </>
  );
}

// Accueil de l'établissement.
function SchoolHome({ d }) {
  const k = d.kpis;
  const s = d.school;
  return (
    <>
      <H1>{s.name}</H1>
      <P muted style={{ marginBottom: 16 }}>{s.code} · {s.region}</P>
      {s.status !== 'validated' && <Alert tone="warning">Dossier {s.status === 'pending' ? 'en attente de validation' : 'non validé'} par le comité d’organisation.</Alert>}
      <Kpi color="purple" icon="users" label="Candidats inscrits" value={k.students || 0} pill={`${k.girls || 0} filles`} />
      <Kpi color="teal" icon="user-check" label="Candidats vérifiés" value={k.verified || 0} pill={`${k.pending || 0} en attente`} />
      <Kpi color="navy" icon="file-lines" label="Copies soumises" value={k.copies || 0} pill={`${k.participants || 0} élèves`} />
      <Kpi color="blue" icon="trophy" label="Finalistes" value={k.finalists || 0} />
      <Row>
        <Stat value={k.level3 || 0} label="Candidats de 3e" icon="graduation-cap" tint="orange" />
        <Stat value={k.levelT || 0} label="En Terminale" icon="graduation-cap" tint="green" />
      </Row>
      <View style={{ height: 12 }} />
      <Card title="Moyennes par discipline" subtitle="Votre établissement / moyenne nationale">
        {d.charts.bySubject.map((x, i) => (
          <View key={x.subject} style={{ marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <P style={{ fontFamily: fonts.semibold }}>{x.subject}</P>
              <P muted small>{x.average ?? '—'} / {d.charts.nationalBySubject[i]?.average ?? '—'}</P>
            </View>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: '#EDF0F6', marginTop: 6 }}>
              <View style={{ width: `${x.average || 0}%`, height: 8, borderRadius: 4, backgroundColor: x.color }} />
            </View>
          </View>
        ))}
      </Card>
      {d.edition && <P muted small style={{ textAlign: 'center' }}>Clôture des inscriptions : {fmtDate(d.edition.registration_end, { month: 'long' })}</P>}
    </>
  );
}

// Choix de la vue selon le type de tableau de bord renvoyé par l'API.
export default function Home() {
  const { user } = useAuth();
  const { data, loading, error, refreshing, reload } = useApi('/dashboard');
  return (
    <Screen refreshing={refreshing} onRefresh={reload}>
      {loading ? <Loader /> : error ? <><Alert tone="danger">{error}</Alert><Button title="Réessayer" variant="outline" onPress={reload} /></>
        : data.kind === 'student' ? <StudentHome d={data} user={user} />
        : data.kind === 'school' ? <SchoolHome d={data} />
        : <Empty title="Espace non disponible sur mobile" text="Utilisez le site web pour ce compte." />}
    </Screen>
  );
}

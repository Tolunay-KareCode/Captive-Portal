import { useState } from 'react';
import { Copy, Plus, Trash2, X } from 'lucide-react';
import { newId, setText } from '../../captive/localized';
import { activeSurvey } from '../../captive/schedule';
import { withBlock } from '../../captive/success';
import { createChoice, createQuestion, hasChoices, isRated, QUESTION_TYPES, questionType, SURVEY_TEMPLATES } from '../../captive/surveys';
import { stockText } from '../../captive/i18n';
import type { GuestScreen, QuestionType, Survey, SurveyKind, SurveyMoment, SurveyQuestion } from '../../captive/types';
import { StudioSwitch } from '../../components/ui/Controls';
import { appliesTo } from '../../data/workspace';
import { SiteScope } from '../SiteList';
import { useStudio } from '../StudioContext';
import { Card, ContentLangSelect, DateField, Dialog, Empty, Group, LocalizedField, Note, NumberField, orderBy, Segmented, SelectField, Sides, SortableList, SwitchItem, TextField, Tiles } from '../ui';

const KINDS: Array<{ value: SurveyKind; label: string }> = [{ value: 'survey', label: 'Anket' }, { value: 'satisfaction', label: 'Memnuniyet' }, { value: 'quiz', label: 'Yarışma' }];
const MOMENTS: Array<{ value: SurveyMoment; label: string; hint: string }> = [
  { value: 'entry', label: 'Girişten önce', hint: 'Sayfa açılınca' },
  { value: 'connect', label: 'Bağlanmadan önce', hint: 'Doğrulamadan sonra' },
  { value: 'success', label: 'Başarı ekranında', hint: 'İnternet açıldıktan sonra' },
];
const REPEATS = [
  { value: '0', label: 'Her girişte' }, { value: '1', label: 'Günde bir' }, { value: '7', label: 'Haftada bir' }, { value: '30', label: 'Ayda bir' }, { value: '90', label: '3 ayda bir' }, { value: '-1', label: 'Yalnızca bir kez' },
];
const SCREENS: Record<SurveyMoment, GuestScreen> = { entry: 'survey-entry', connect: 'survey-connect', success: 'success' };

function QuestionBody({ question, survey, index, onChange }: { question: SurveyQuestion; survey: Survey; index: number; onChange: (patch: Partial<SurveyQuestion>) => void }) {
  const { contentLang } = useStudio();
  const { choices } = question;
  const rated = survey.questions.slice(0, index).reverse().find((q) => isRated(q.type));
  const max = rated ? questionType(rated.type).max : 0;
  return (
    <>
      <LocalizedField label="Soru" value={question.text} onChange={(text) => onChange({ text })} />
      <SelectField
        label="Yanıt türü" value={question.type} choices={QUESTION_TYPES.map((t) => ({ value: t.type, label: `${t.label} (${t.hint})` }))}
        onChange={(type) => onChange({ type, choices: hasChoices(type) && !choices.length ? createQuestion(type).choices : choices })}
      />
      {hasChoices(question.type) && (
        <Group label="Şıklar" hint={survey.kind === 'quiz' ? 'Doğru cevabı işaretleyin' : undefined}>
          <div className="ks-col" style={{ gap: 8 }}>
            {choices.map((choice, i) => (
              <span key={choice.id} className="ks-row" style={{ flexWrap: 'nowrap' }}>
                {survey.kind === 'quiz' && (
                  <input
                    type="checkbox" className="np-check" aria-label={`${i + 1}. şık doğru`} checked={Boolean(choice.correct)}
                    onChange={(e) => onChange({ choices: choices.map((c) => (c.id === choice.id ? { ...c, correct: e.target.checked } : question.type === 'single' ? { ...c, correct: false } : c)) })}
                  />
                )}
                <input className="ks-input" aria-label={`${i + 1}. şık`} placeholder={choice.text.tr || `${i + 1}. şık`} value={choice.text[contentLang] ?? ''} onChange={(e) => onChange({ choices: choices.map((c) => (c.id === choice.id ? { ...c, text: setText(c.text, contentLang, e.target.value) } : c)) })} />
                <button type="button" className="ks-ib ks-ib--danger" aria-label={`${i + 1}. şıkkı sil`} disabled={choices.length < 3} onClick={() => onChange({ choices: choices.filter((c) => c.id !== choice.id) })}><X size={15} /></button>
              </span>
            ))}
            <button type="button" className="ks-btn ks-btn--dashed ks-btn--small" onClick={() => onChange({ choices: [...choices, createChoice()] })}><Plus size={14} /> Şık ekle</button>
          </div>
        </Group>
      )}
      <label className="ks-item" style={{ padding: 0 }}>
        <span className="ks-item-text"><strong>Zorunlu soru</strong></span>
        <StudioSwitch checked={question.required} onChange={(required) => onChange({ required })} ariaLabel="Zorunlu soru" />
      </label>
      {max > 0 && (
        <SelectField
          label="Ne zaman sorulsun?" value={String(question.onlyIfBelow)} hint="Önceki puanlı sorunun yanıtına bakar"
          choices={[{ value: '0', label: 'Her zaman' }, ...Array.from({ length: max - 1 }, (_, i) => i + 2).map((n) => ({ value: String(n), label: `Puan ${n} altındaysa` }))]}
          onChange={(value) => onChange({ onlyIfBelow: Number(value) })}
        />
      )}
    </>
  );
}

interface EditorProps {
  survey: Survey;
  onChange: (patch: Partial<Survey>) => void;
}

function QuestionsCard({ survey, onChange }: EditorProps) {
  const { contentLang } = useStudio();
  const [openId, setOpenId] = useState<string | null>(null);
  const { questions } = survey;
  const patchQuestion = (id: string, patch: Partial<SurveyQuestion>) => onChange({ questions: questions.map((q) => (q.id === id ? { ...q, ...patch } : q)) });
  const add = (type: QuestionType) => {
    const question = createQuestion(type);
    onChange({ questions: [...questions, question] });
    setOpenId(question.id);
  };
  return (
      <Card title="Sorular" hint={`${questions.length} soru`} aside={<ContentLangSelect />}>
        <SortableList
          onOrder={(ids) => onChange({ questions: orderBy(questions, ids) })}
          items={questions.map((q, i) => ({
            id: q.id,
            title: q.text[contentLang] || q.text.tr || 'Yazılmamış soru',
            hint: `${questionType(q.type).label}${q.onlyIfBelow ? `, puan ${q.onlyIfBelow} altındaysa` : ''}${q.required ? '' : ', isteğe bağlı'}`,
            open: openId === q.id,
            onClick: () => setOpenId(openId === q.id ? null : q.id),
            actions: <button type="button" className="ks-ib ks-ib--danger" aria-label={`${i + 1}. soruyu sil`} title="Sil" onClick={() => onChange({ questions: questions.filter((x) => x.id !== q.id) })}><Trash2 size={15} /></button>,
            body: <QuestionBody question={q} survey={survey} index={i} onChange={(patch) => patchQuestion(q.id, patch)} />,
          }))}
        />
        <Group label="Soru ekle">
          <div className="ks-checks">
            {QUESTION_TYPES.map((t) => <button key={t.type} type="button" className="ks-check" title={t.hint} onClick={() => add(t.type)}><Plus size={13} />{t.label}</button>)}
          </div>
        </Group>
      </Card>
  );
}

function LookCard({ survey, onChange }: EditorProps) {
  const { contentLang } = useStudio();
  return (
      <Card title="Başlık ve görünüm">
        <TextField label="Anketin adı" value={survey.name} hint="Yalnızca siz görürsünüz" onChange={(name) => onChange({ name })} />
        <Group label="Tür"><Segmented label="Anket türü" fill value={survey.kind} choices={KINDS} onChange={(kind) => onChange({ kind })} /></Group>
        <LocalizedField label="Başlık" value={survey.title} ready={survey.name} onChange={(title) => onChange({ title })} />
        <LocalizedField label="Açıklama" value={survey.intro} onChange={(intro) => onChange({ intro })} />
        <LocalizedField label="Teşekkür mesajı" value={survey.thanks} ready={stockText(contentLang, 'surveyThanks')} onChange={(thanks) => onChange({ thanks })} />
        <Group label="Sorular nasıl gelsin?"><Segmented label="Soru düzeni" fill value={survey.layout} choices={[{ value: 'list', label: 'Hepsi bir arada' }, { value: 'steps', label: 'Tek tek' }]} onChange={(layout) => onChange({ layout })} /></Group>
      </Card>
  );
}

function ScheduleCard({ survey, onChange }: EditorProps) {
  const { show } = useStudio();
  return (
      <Card title="Hangi lokasyonda, ne sıklıkta?">
        <SiteScope siteIds={survey.siteIds} onChange={(siteIds) => onChange({ siteIds })} />
        <Tiles label="Gösterileceği yer" value={survey.moment} choices={MOMENTS} min={130} onChange={(moment) => { onChange({ moment }); show(SCREENS[moment]); }} />
        <SwitchItem label="Doldurmadan geçilemesin" hint="Kapalıysa Geç düğmesi görünür" checked={survey.required} onChange={(required) => onChange({ required })} />
        <div className="ks-two">
          <DateField label="Başlangıç" placeholder="Hemen" value={survey.startDate} onChange={(startDate) => onChange({ startDate })} />
          <DateField label="Bitiş" placeholder="Süresiz" min={survey.startDate} value={survey.endDate} onChange={(endDate) => onChange({ endDate })} />
          <SelectField label="Aynı kişiye" value={String(survey.repeatDays)} choices={REPEATS} onChange={(value) => onChange({ repeatDays: Number(value) })} />
          <NumberField label="Rastgele soru sayısı" value={survey.randomCount} min={0} max={Math.max(0, survey.questions.length)} zeroLabel="hepsi" onChange={(randomCount) => onChange({ randomCount })} />
        </div>
        <TextField label="Yanıtlar kime gitsin?" type="email" value={survey.reportEmail} placeholder="kalite@firma.com" onChange={(reportEmail) => onChange({ reportEmail })} />
        {survey.kind === 'satisfaction' && <NumberField label="Düşük puan uyarısı" value={survey.alertBelow} min={0} max={10} hint="Puan bu sayının altındaysa hemen e-posta gider. 0 = kapalı" onChange={(alertBelow) => onChange({ alertBelow })} />}
      </Card>
  );
}

export function SurveysPanel() {
  const { config, update, updateWithUndo, show, simulatedDate, site, selectSite } = useStudio();
  const { surveys } = config;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const selected = surveys.find((s) => s.id === selectedId) ?? surveys[0];
  const change = (id: string, patch: Partial<Survey>) => update({
    surveys: surveys.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    ...(patch.moment === 'success' && { success: withBlock(config.success, 'survey') }),
  });
  const isLive = (s: Survey) => activeSurvey(surveys.filter((x) => appliesTo(x, site.id)), s.moment, simulatedDate)?.id === s.id;
  const add = (survey: Survey) => {
    update({ surveys: [...surveys, survey], ...(survey.moment === 'success' && { success: withBlock(config.success, 'survey') }) });
    setSelectedId(survey.id);
    setAdding(false);
    show(SCREENS[survey.moment]);
  };

  return (
    <Sides
      left={<>
        <Card title="Anketler" hint="Aynı yerde birden fazla varsa üstteki gösterilir" aside={<button type="button" className="ks-btn ks-btn--small" onClick={() => setAdding(true)}><Plus size={15} /> Ekle</button>}>
          {surveys.length ? (
            <SortableList
              onOrder={(ids) => update({ surveys: orderBy(surveys, ids) })}
              items={surveys.map((s) => ({
                id: s.id, title: s.name, hint: `${MOMENTS.find((m) => m.value === s.moment)!.label}, ${s.questions.length} soru${s.siteIds ? `, ${s.siteIds.length} lokasyon` : ''}`, off: !s.enabled, active: s.id === selected?.id,
                badge: isLive(s) && <span className="ks-badge ks-badge--indigo">Gösteriliyor</span>,
                onClick: () => { setSelectedId(s.id); if (s.siteIds?.length && !s.siteIds.includes(site.id)) selectSite(s.siteIds[0]); show(SCREENS[s.moment]); },
                actions: (
                  <>
                    <StudioSwitch checked={s.enabled} onChange={(enabled) => change(s.id, { enabled })} ariaLabel={`${s.name} açık`} />
                    <button type="button" className="ks-ib" aria-label={`${s.name} anketini kopyala`} title="Kopyala" onClick={() => add({ ...structuredClone(s), id: newId(), name: `${s.name} (kopya)` })}><Copy size={15} /></button>
                    <button type="button" className="ks-ib ks-ib--danger" aria-label={`${s.name} anketini sil`} title="Sil" onClick={() => updateWithUndo({ surveys: surveys.filter((x) => x.id !== s.id) }, `${s.name} silindi`)}><Trash2 size={15} /></button>
                  </>
                ),
              }))}
            />
          ) : <Empty>Henüz anket yok. Hazır şablonla başlayabilirsiniz.<button type="button" className="ks-btn ks-btn--small" onClick={() => setAdding(true)}>Şablon seç</button></Empty>}
          {selected && !isLive(selected) && <Note>{selected.enabled ? `Seçili anket bu tarihte ${site.name} lokasyonunda gösterilmiyor: tarihi, lokasyonları, soruları veya listedeki sırayı kontrol edin.` : 'Seçili anket kapalı, önizlemede görünmez.'}</Note>}
        </Card>
        {selected && <ScheduleCard survey={selected} onChange={(patch) => change(selected.id, patch)} />}
      </>}
      right={<>
        {selected ? <QuestionsCard key={selected.id} survey={selected} onChange={(patch) => change(selected.id, patch)} /> : <Empty>Anket ekleyince soruları burada düzenlenir.</Empty>}
        {selected && <LookCard survey={selected} onChange={(patch) => change(selected.id, patch)} />}
      {adding && (
        <Dialog title="Anket ekle" hint="Hazır sorularla gelir, sonra değiştirirsiniz" onClose={() => setAdding(false)}>
          <div className="ks-tiles">
            {SURVEY_TEMPLATES.map((t) => <button key={t.id} type="button" className="ks-tile" onClick={() => add(t.create())}><strong>{t.label}</strong><small>{t.hint}</small></button>)}
          </div>
        </Dialog>
      )}
      </>}
    />
  );
}

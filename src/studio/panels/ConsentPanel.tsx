import { useState } from 'react';
import { Search } from 'lucide-react';
import { ALL_TEXT_KEYS, LANGUAGES, stockText } from '../../captive/i18n';
import { setText } from '../../captive/localized';
import type { ConsentMode, LegalDocument } from '../../captive/types';
import { useStudio } from '../StudioContext';
import { Card, CheckGroup, ContentLangSelect, Field, Group, LocalizedField, Note, Segmented, SelectField, Sides, SwitchItem, TextField, Tiles } from '../ui';

const MODES: Array<{ value: ConsentMode; label: string; hint: string }> = [
  { value: 'separate', label: 'Ayrı ayrı', hint: 'Her metin için bir kutu' },
  { value: 'combined', label: 'Tek kutu', hint: 'Hepsi birlikte' },
  { value: 'notice', label: 'Bilgilendirme', hint: 'Aydınlatma ve sözleşme, açık rıza yok' },
];
const DOCUMENTS: Array<{ value: LegalDocument; label: string }> = [
  { value: 'privacy', label: 'Aydınlatma' }, { value: 'agreement', label: 'Sözleşme' }, { value: 'consent', label: 'Açık rıza' },
];
const MAX_TEXTS = 40;

function TextsCard() {
  const { config, update, contentLang } = useStudio();
  const [query, setQuery] = useState('');
  const [onlyChanged, setOnlyChanged] = useState(false);
  const q = query.trim().toLocaleLowerCase('tr');
  const keys = ALL_TEXT_KEYS.filter((key) => {
    const changed = config.texts[key]?.[contentLang];
    if (onlyChanged && !changed) return false;
    return !q || [key, stockText('tr', key), stockText(contentLang, key), changed ?? ''].some((t) => t.toLocaleLowerCase('tr').includes(q));
  });
  const change = (key: string, value: string) => {
    const next = setText(config.texts[key] ?? {}, contentLang, value);
    const { [key]: _old, ...rest } = config.texts;
    update({ texts: Object.keys(next).length ? { ...rest, [key]: next } : rest });
  };
  return (
    <Card title="Ekrandaki bütün yazılar" hint={`${ALL_TEXT_KEYS.length} hazır metin. Boş kutu hazır metni kullanır.`} aside={<ContentLangSelect />}>
      <div className="ks-row">
        <span className="ks-suffix" style={{ flex: 1, minWidth: 200 }}>
          <input className="ks-input" type="search" aria-label="Metinlerde ara" placeholder="Ara: Bağlan, Şifremi unuttum…" value={query} onChange={(e) => setQuery(e.target.value)} /><span><Search size={15} /></span>
        </span>
        <Segmented label="Metin süzgeci" value={onlyChanged ? 'changed' : 'all'} choices={[{ value: 'all', label: 'Hepsi' }, { value: 'changed', label: 'Değiştirdiklerim' }]} onChange={(v) => setOnlyChanged(v === 'changed')} />
      </div>
      <div className="ks-two">
        {keys.slice(0, MAX_TEXTS).map((key) => (
          <Field key={key} label={stockText('tr', key)}>
            <input className="ks-input" value={config.texts[key]?.[contentLang] ?? ''} placeholder={stockText(contentLang, key)} onChange={(e) => change(key, e.target.value)} />
          </Field>
        ))}
      </div>
      {!keys.length && <Note>Eşleşen metin yok.</Note>}
      {keys.length > MAX_TEXTS && <Note>{keys.length - MAX_TEXTS} metin daha var, aramayla daraltın.</Note>}
    </Card>
  );
}

export function ConsentPanel() {
  const { config, updateSection, contentLang } = useStudio();
  const { consent, languages } = config;
  const [openDocument, setOpenDocument] = useState<LegalDocument>('privacy');
  const setC = (patch: Partial<typeof consent>) => updateSection('consent', patch);
  const setL = (patch: Partial<typeof languages>) => updateSection('languages', patch);
  const partial = languages.enabled.filter((code) => !LANGUAGES.find((l) => l.code === code)?.full);

  return (
    <Sides
      left={<>
        <Card title="Onay kutuları" hint="KVKK ve kullanım sözleşmesi">
          <Tiles label="Onaylar nasıl alınsın?" value={consent.mode} choices={MODES} min={130} onChange={(mode) => setC({ mode })} />
          <SwitchItem label="Okumadan onaylatma" hint="Metin sonuna kadar kaydırılınca onaylanır" checked={consent.requireReading} onChange={(requireReading) => setC({ requireReading })} />
          <TextField label="Metin sürümü" value={consent.documentVersion} hint="Her onayla birlikte kaydedilir. Metni değiştirince artırın." onChange={(documentVersion) => setC({ documentVersion })} />
        </Card>
        <Card title="Ticari ileti izni" hint="İYS için, her zaman isteğe bağlı" list>
          <SwitchItem label="İzin kutusunu göster" hint="İşaretlenmese de internet açılır" checked={consent.marketing.enabled} onChange={(enabled) => setC({ marketing: { ...consent.marketing, enabled } })}>
            <CheckGroup label="Kanallar" values={consent.marketing.channels} choices={[{ value: 'sms', label: 'SMS' }, { value: 'email', label: 'E-posta' }, { value: 'call', label: 'Arama' }]} onChange={(channels) => setC({ marketing: { ...consent.marketing, channels } })} />
            <LocalizedField label="Kutunun yazısı" rows={2} value={consent.marketing.text} ready={stockText(contentLang, 'marketing')} onChange={(text) => setC({ marketing: { ...consent.marketing, text } })} />
          </SwitchItem>
        </Card>
        <Card title="Diller" hint={`${languages.enabled.length} dil açık`}>
          <CheckGroup
            label="Misafirin seçebileceği diller" values={languages.enabled} choices={LANGUAGES.map((l) => ({ value: l.code, label: l.label }))}
            onChange={(enabled) => enabled.length && setL({ enabled, fallback: enabled.includes(languages.fallback) ? languages.fallback : enabled[0] })}
          />
          {partial.length > 0 && <Note level="warning">{partial.map((c) => LANGUAGES.find((l) => l.code === c)?.label).join(', ')}: yeni ekranların bazı yazıları İngilizce görünür. Aşağıdan çevirebilirsiniz.</Note>}
          <SelectField label="Varsayılan dil" value={languages.fallback} choices={LANGUAGES.filter((l) => languages.enabled.includes(l.code)).map((l) => ({ value: l.code, label: l.label }))} onChange={(fallback) => setL({ fallback })} />
          <SwitchItem label="Telefonun diline göre aç" hint="Açık diller arasındaysa" checked={languages.detectBrowser} onChange={(detectBrowser) => setL({ detectBrowser })} />
        </Card>
      </>}
      right={<>
      <Card title="Metinler" hint="Hukuk biriminizin onayladığı metni yapıştırın" aside={<ContentLangSelect />}>
        <Group label="Belge"><Segmented label="Belge" fill value={openDocument} choices={DOCUMENTS} onChange={setOpenDocument} /></Group>
        <LocalizedField label={DOCUMENTS.find((d) => d.value === openDocument)!.label} rows={16} value={consent.documents[openDocument]} onChange={(text) => setC({ documents: { ...consent.documents, [openDocument]: text } })} />
        {consent.mode === 'notice' && openDocument === 'consent' && <Note>Bilgilendirme seçiliyken açık rıza metni gösterilmez.</Note>}
      </Card>
      <TextsCard />
      </>}
    />
  );
}

import { createTranslator } from '../../captive/i18n';
import type { ReturningMode, WhatsappMode, WhatsappScope } from '../../captive/types';
import { useStudio } from '../StudioContext';
import { Card, ContentLangSelect, Group, LocalizedField, Note, NumberField, Segmented, Sides, SwitchItem, TextField, Tiles } from '../ui';

const SCOPES: Array<{ value: WhatsappScope; label: string; hint: string }> = [
  { value: 'none', label: 'Herkese SMS', hint: 'WhatsApp kullanılmaz' },
  { value: 'foreign', label: 'Yabancıya WhatsApp', hint: 'Türk numaralarına SMS' },
  { value: 'everyone', label: 'Herkese WhatsApp', hint: 'SMS ücreti düşer' },
];
const MODES: Array<{ value: WhatsappMode; label: string; hint: string }> = [
  { value: 'reply', label: '"TAMAM" yazar', hint: 'Misafir size mesaj atar' },
  { value: 'button', label: 'Düğmeye basar', hint: 'Gelen mesajdaki Onayla' },
  { value: 'code', label: 'Kod yazar', hint: 'SMS gibi, WhatsApp\'tan' },
];
const RETURNING: Array<{ value: ReturningMode; label: string; hint: string }> = [
  { value: 'ask', label: 'Her seferinde sor', hint: 'Giriş formu açılır' },
  { value: 'one-tap', label: 'Tek dokunuş', hint: 'Hoş geldiniz, Bağlan' },
  { value: 'silent', label: 'Kendiliğinden', hint: 'Ekran görmeden bağlanır' },
];

export function VerificationPanel() {
  const { config, updateSection, contentLang, show } = useStudio();
  const { verification: v, membership: m } = config;
  const setV = (patch: Partial<typeof v>) => updateSection('verification', patch);
  const setM = (patch: Partial<typeof m>) => updateSection('membership', patch);
  const sample = createTranslator(contentLang, config.languages, {}).l(v.smsTemplate, undefined, { code: '482913'.padEnd(v.codeLength, '7').slice(0, v.codeLength), brand: config.brandName || 'Marka' });

  return (
    <Sides
      left={<>
        <Card title="Doğrulama kodu" hint="SMS, WhatsApp ve e-posta kodları">
          <Group label="Kaç haneli olsun?"><Segmented label="Kod uzunluğu" fill value={String(v.codeLength)} choices={['4', '5', '6', '8'].map((n) => ({ value: n, label: `${n} hane` }))} onChange={(n) => { setV({ codeLength: Number(n) }); show('verify'); }} /></Group>
          <Group label="Kod kutusu"><Segmented label="Kod kutusu" fill value={config.form.otpStyle} choices={[{ value: 'boxes', label: 'Ayrı kutular' }, { value: 'single', label: 'Tek kutu' }]} onChange={(otpStyle) => { updateSection('form', { otpStyle }); show('verify'); }} /></Group>
          <div className="ks-two">
            <NumberField label="Geçerlilik" value={v.expirySeconds} min={30} max={900} unit="sn" onChange={(expirySeconds) => setV({ expirySeconds })} />
            <NumberField label="Yeniden gönderme" value={v.resendSeconds} min={15} max={600} unit="sn" onChange={(resendSeconds) => setV({ resendSeconds })} />
            <NumberField label="Hatalı deneme hakkı" value={v.maxAttempts} min={1} max={10} onChange={(maxAttempts) => setV({ maxAttempts })} />
            <NumberField label="Kilit süresi" value={v.lockMinutes} min={1} max={240} unit="dk" onChange={(lockMinutes) => setV({ lockMinutes })} />
          </div>
        </Card>
        <Card title="SMS mi, WhatsApp mı?" hint="Ülke koduna göre seçilir">
          <Tiles label="Kimlere WhatsApp?" value={v.whatsappScope} choices={SCOPES} min={130} onChange={(whatsappScope) => setV({ whatsappScope })} />
          {v.whatsappScope !== 'none' && (
            <>
              <Tiles label="WhatsApp nasıl doğrulasın?" value={v.whatsappMode} choices={MODES} min={130} onChange={(whatsappMode) => { setV({ whatsappMode }); show('verify'); }} />
              <SwitchItem label="SMS ile doğrulama seçeneği" hint="WhatsApp'ı olmayan misafir için" checked={v.whatsappFallbackSms} onChange={(whatsappFallbackSms) => setV({ whatsappFallbackSms })} />
            </>
          )}
        </Card>
        <Card title="SMS metni" aside={<ContentLangSelect />}>
          <TextField label="Gönderici adı" value={v.smsSender} placeholder="FIRMAADI" hint="En fazla 11 karakter, operatörde onaylı başlık" onChange={(smsSender) => setV({ smsSender: smsSender.slice(0, 11) })} />
          <LocalizedField label="Mesaj" rows={2} value={v.smsTemplate} hint="{code} yerine kod, {brand} yerine marka adı gelir" onChange={(smsTemplate) => setV({ smsTemplate })} />
          <Note>{sample} <strong>({sample.length} karakter)</strong></Note>
          {Object.values(v.smsTemplate).some((text) => text && !text.includes('{code}')) && <Note level="error">Mesajda {'{code}'} olmayan bir dil var, o misafir kodu göremez.</Note>}
        </Card>
      </>}
      right={<>
        <Card title="Tekrar gelen misafir" hint="Aynı cihaz yeniden bağlanınca">
          <Tiles label="Ne yapılsın?" value={m.returning} choices={RETURNING} min={130} onChange={(returning) => { setM({ returning }); show(returning === 'ask' ? 'entry' : 'welcome-back'); }} />
          {m.returning !== 'ask' && <NumberField label="Cihaz ne kadar hatırlansın?" value={m.rememberDays} min={1} max={365} unit="gün" onChange={(rememberDays) => setM({ rememberDays })} />}
        </Card>
        <Card title="Üyelik ve şifre" hint="Üyelikli yöntemlerde geçerli" list>
          <SwitchItem label="Yeni kayıt açık" checked={m.allowRegister} onChange={(allowRegister) => setM({ allowRegister })}>
            <NumberField label="En kısa şifre" value={m.passwordMinLength} min={4} max={32} unit="karakter" onChange={(passwordMinLength) => setM({ passwordMinLength })} />
          </SwitchItem>
          <SwitchItem label="Şifrede harf iste" checked={m.passwordLetter} onChange={(passwordLetter) => setM({ passwordLetter })} />
          <SwitchItem label="Şifrede rakam iste" checked={m.passwordDigit} onChange={(passwordDigit) => setM({ passwordDigit })} />
          <SwitchItem label="Şifrede özel karakter iste" checked={m.passwordSpecial} onChange={(passwordSpecial) => setM({ passwordSpecial })} />
          <SwitchItem label="Şifremi unuttum" checked={m.allowForgot} onChange={(allowForgot) => setM({ allowForgot })}>
            <Group label="Kod nereye gitsin?"><Segmented label="Şifre sıfırlama kanalı" fill value={m.forgotChannel} choices={[{ value: 'phone', label: 'Telefona' }, { value: 'email', label: 'E-postaya' }]} onChange={(forgotChannel) => setM({ forgotChannel })} /></Group>
          </SwitchItem>
          <SwitchItem label="Eski üyeden eksik bilgiyi iste" hint="Sonradan eklediğiniz zorunlu alanlar girişte tamamlatılır" checked={m.completeMissing} onChange={(completeMissing) => setM({ completeMissing })} />
        </Card>
      </>}
    />
  );
}

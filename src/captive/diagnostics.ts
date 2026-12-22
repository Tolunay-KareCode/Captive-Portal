import { birthInfo } from './birth';
import { enabledMethods } from './flow';
import { fieldDefinition } from './fields';
import { safeLink } from './campaigns';
import { methodDefinition } from './methods';
import type { CaptiveSettings, MethodConfig } from './types';

/** error: bu haliyle misafir bağlanamaz · warning: çalışır ama düzeltilmesi iyi olur */
export interface Finding {
  level: 'error' | 'warning';
  tab: 'login' | 'verification' | 'surveys' | 'campaigns' | 'success' | 'consent' | 'network';
  text: string;
}

const nameOf = (method: MethodConfig) => method.label.tr || methodDefinition(method.id).label;
const has = (method: MethodConfig, ...types: string[]) => method.fields.some((field) => types.includes(field.type));

type Rule = (settings: CaptiveSettings) => Finding[];

const when = (condition: boolean, finding: Finding): Finding[] => (condition ? [finding] : []);

const loginRules: Rule = (settings) => {
  const methods = enabledMethods(settings);
  if (!methods.length) return [{ level: 'error', tab: 'login', text: 'Hiç giriş yöntemi açık değil, misafir bağlanamaz.' }];
  return methods.flatMap((method) => {
    const definition = methodDefinition(method.id);
    const name = nameOf(method);
    const s = method.settings;
    const birth = method.fields.find((field) => field.type === 'birth');
    const customWithoutLabel = method.fields.some((field) => field.type === 'custom' && !field.label.tr?.trim());
    return [
      ...when(!definition.identifies && !method.verify && !has(method, 'phone', 'tckn', 'passport', 'identity'), {
        level: 'warning', tab: 'login', text: `${name}: kişiyi belirleyen bilgi toplanmıyor. 5651 kaydı için telefon veya kimlik alanı ekleyin.`,
      }),
      ...when(method.id === 'ldap' && (s.directory === 'ad' || s.directory === 'openldap') && !s.host, { level: 'error', tab: 'login', text: `${name}: dizin sunucusu yazılmadı.` }),
      ...when(method.id === 'ldap' && (s.directory === 'entra' || s.directory === 'google') && !s.tenant, { level: 'error', tab: 'login', text: `${name}: alan adı yazılmadı.` }),
      ...when(method.id === 'ldap' && s.security === 'plain', { level: 'warning', tab: 'login', text: `${name}: personel şifreleri ağda şifresiz taşınır, LDAPS seçin.` }),
      ...when(method.id === 'hotel-room' && !s.hotelId, { level: 'error', tab: 'login', text: `${name}: otel kodu yazılmadı.` }),
      ...when(method.id === 'pnr' && !s.serviceUrl, { level: 'error', tab: 'login', text: `${name}: rezervasyon servisi adresi yazılmadı.` }),
      ...when(method.approval === 'sponsor' && Array.isArray(s.domains) && !s.domains.length, { level: 'warning', tab: 'login', text: `${name}: onaylayabilecek alan adı yok, misafir kendi adresini yazıp kendini onaylayabilir.` }),
      ...when(method.approval === 'admin' && Array.isArray(s.approvers) && !s.approvers.length, { level: 'error', tab: 'login', text: `${name}: onaylayacak e-posta eklenmedi.` }),
      ...when(method.id === 'social' && !(s.providers as string[]).length, { level: 'error', tab: 'login', text: `${name}: hiç hesap türü seçilmedi.` }),
      ...when(method.id === 'social' && methods.length === 1, { level: 'warning', tab: 'login', text: `${name}: tek yöntem bu. Hesap girişini tamamlayamayan misafir için SMS veya e-posta kodu da açın.` }),
      ...when(method.id === 'social' && !s.shortLink, { level: 'warning', tab: 'login', text: `${name}: kısa giriş adresi yazılmadı, iPhone kullanan misafir tarayıcıda devam edemez.` }),
      ...when(method.id === 'passport' && !s.scan && !s.manual, { level: 'error', tab: 'login', text: `${name}: okutma ve elle giriş birlikte kapalı.` }),
      ...when(Boolean(birth && birth.options.minAge && birthInfo(birth.options.birthFormat).id === 'dayMonth'), { level: 'warning', tab: 'login', text: `${name}: gün ve aydan yaş hesaplanamaz, yaş sınırı uygulanmaz.` }),
      ...when(customWithoutLabel, { level: 'warning', tab: 'login', text: `${name}: adı yazılmamış özel alan var.` }),
      ...when(method.fields.length > 7, { level: 'warning', tab: 'login', text: `${name}: formda ${method.fields.length} alan var. Uzun form telefonda girişi azaltır.` }),
    ];
  });
};

const verificationRules: Rule = ({ verification: v, membership, ...settings }) => [
  ...when(v.resendSeconds > v.expirySeconds, { level: 'warning', tab: 'verification', text: 'Kod, yeniden gönderme süresi dolmadan geçersiz oluyor.' }),
  ...when(membership.returning === 'silent' && settings.consent.mode !== 'notice', { level: 'warning', tab: 'verification', text: 'Tanınan cihaz hiç ekran görmeden bağlanıyor. Metinler değişirse yeniden onay alınmaz.' }),
];

const consentRules: Rule = ({ consent, methods }) => {
  const personal = methods.some((m) => m.enabled && m.fields.some((f) => fieldDefinition(f.type).personal));
  const shown = consent.mode === 'notice' ? (['privacy', 'agreement'] as const) : (['privacy', 'agreement', 'consent'] as const);
  const names = { privacy: 'Aydınlatma metni', agreement: 'Kullanıcı sözleşmesi', consent: 'Açık rıza metni' };
  return [
    ...shown.filter((id) => !consent.documents[id].tr?.trim()).map((id): Finding => ({ level: 'error', tab: 'consent', text: `${names[id]} boş.` })),
    ...when(consent.mode === 'combined' && personal, { level: 'warning', tab: 'consent', text: 'Sözleşme ve açık rıza tek kutuda. KVKK açısından ayrı ayrı alınması daha güvenlidir.' }),
    ...when(consent.marketing.enabled && !consent.marketing.channels.length, { level: 'error', tab: 'consent', text: 'Ticari ileti izni açık ama kanal seçilmedi.' }),
  ];
};

const surveyRules: Rule = ({ surveys }) => {
  const live = surveys.filter((s) => s.enabled);
  const moments = live.filter((s) => s.siteIds === null).map((s) => s.moment);
  return [
    ...live.filter((s) => !s.questions.length).map((s): Finding => ({ level: 'warning', tab: 'surveys', text: `${s.name}: soru yok, gösterilmez.` })),
    ...live.filter((s) => s.questions.some((q) => !Object.values(q.text).some((text) => text?.trim()))).map((s): Finding => ({ level: 'warning', tab: 'surveys', text: `${s.name}: yazılmamış soru var, misafir boş soru görür.` })),
    ...live.filter((s) => s.endDate && s.startDate > s.endDate).map((s): Finding => ({ level: 'warning', tab: 'surveys', text: `${s.name}: bitiş tarihi başlangıçtan önce.` })),
    ...live.filter((s) => s.kind === 'quiz' && s.questions.some((q) => q.choices.length > 0 && !q.choices.some((c) => c.correct))).map((s): Finding => ({ level: 'warning', tab: 'surveys', text: `${s.name}: doğru cevabı işaretlenmemiş soru var.` })),
    ...live.filter((s) => s.siteIds?.length === 0).map((s): Finding => ({ level: 'warning', tab: 'surveys', text: `${s.name}: hiç lokasyon seçilmedi, gösterilmez.` })),
    ...when(moments.some((m, i) => moments.indexOf(m) !== i), { level: 'warning', tab: 'surveys', text: 'Aynı anda gösterilecek birden fazla anket var, listede üstteki gösterilir.' }),
  ];
};

const campaignRules: Rule = ({ campaigns }) =>
  campaigns.filter((c) => c.enabled).flatMap((c) => [
    ...when(c.media !== 'text' && !c.mediaUrl, { level: 'warning', tab: 'campaigns', text: `${c.name}: görsel veya video eklenmedi.` }),
    ...when(Boolean(c.link) && !safeLink(c.link), { level: 'warning', tab: 'campaigns', text: `${c.name}: bağlantı adresi geçersiz.` }),
    ...when(Boolean(c.endDate) && c.startDate > c.endDate, { level: 'warning', tab: 'campaigns', text: `${c.name}: bitiş tarihi başlangıçtan önce.` }),
    ...when(c.siteIds?.length === 0, { level: 'warning', tab: 'campaigns', text: `${c.name}: hiç lokasyon seçilmedi, gösterilmez.` }),
    ...when(!c.days.length, { level: 'warning', tab: 'campaigns', text: `${c.name}: hiç gün seçilmedi, gösterilmez.` }),
  ]);

const successRules: Rule = ({ success, surveys, campaigns }) => {
  const blocks = success.blocks.filter((b) => b.enabled);
  const shows = (type: string) => blocks.some((b) => b.type === type);
  return [
    ...when(success.redirectMode !== 'none' && !success.keepOriginalUrl && !safeLink(success.redirectUrl), { level: 'error', tab: 'success', text: 'Yönlendirme adresi geçersiz.' }),
    ...when(surveys.some((s) => s.enabled && s.moment === 'success') && !shows('survey'), { level: 'warning', tab: 'success', text: 'Başarı ekranı için anket var ama ekranda Anket bloğu yok.' }),
    ...when(campaigns.some((c) => c.enabled && c.placement === 'success') && !shows('campaign'), { level: 'warning', tab: 'success', text: 'Başarı ekranı için kampanya var ama ekranda Kampanya bloğu yok.' }),
  ];
};

const networkRules: Rule = ({ access }) => [
  ...when(access.maintenance, { level: 'warning', tab: 'network', text: 'Bakım sayfası açık, misafirler bağlanamıyor.' }),
  ...when(access.scheduleEnabled && !access.windows.some((w) => w.days.length), { level: 'error', tab: 'network', text: 'Çalışma saati açık ama hiç aralık yok, ağ hep kapalı görünür.' }),
];

const RULES: Rule[] = [loginRules, verificationRules, consentRules, surveyRules, campaignRules, successRules, networkRules];

/** Yayınlamadan önce kurulumu denetler; hatalar önce gelir. */
export function inspectSettings(settings: CaptiveSettings): Finding[] {
  return RULES.flatMap((rule) => rule(settings)).sort((a, b) => Number(b.level === 'error') - Number(a.level === 'error'));
}

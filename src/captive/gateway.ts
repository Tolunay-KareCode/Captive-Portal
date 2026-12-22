import { emailError } from './validate';
import type { FlowIntent } from './flow';
import type { ApprovalMode, FormValues, MethodId, WhatsappMode } from './types';

/**
 * Misafir ekranının dış dünyayla tek bağlantısı.
 * Gerçek arka uç hazır olunca bu arayüzü uygulayan bir httpGateway yazılır; ekranlara dokunulmaz.
 */
export interface PortalGateway {
  /** Formu doğrular. Üyelikte hesap açar, LDAP/otel/PNR'de ilgili servise sorar. */
  submit(request: SubmitRequest): Promise<GatewayResult>;
  sendCode(request: CodeRequest): Promise<GatewayResult & { demoCode?: string }>;
  verifyCode(code: string): Promise<GatewayResult>;
  /** Sponsor veya yönetici kararını bekler */
  waitApproval(mode: ApprovalMode, signal: AbortSignal): Promise<GatewayResult>;
  /**
   * Geçici interneti açar, tarayıcıda devam için tek kullanımlık kod verir.
   * Kod; cihaz (MAC), IP, lokasyon ve link-login ile birlikte sunucuda saklanır, çünkü oturum çerezi tarayıcıya geçmez.
   */
  startSocial(provider: string): Promise<GatewayResult & { code?: string }>;
  /** Hesap doğrulandı mı; doğrulandıysa asıl hız profili uygulanır */
  confirmSocial(code: string): Promise<GatewayResult>;
  saveSurvey(surveyId: string, answers: Record<string, string>): Promise<GatewayResult>;
  connect(): Promise<GatewayResult & { reference?: string }>;
}

export interface SubmitRequest {
  method: MethodId;
  intent: FlowIntent;
  values: FormValues;
}

export interface CodeRequest {
  channel: 'sms' | 'whatsapp' | 'email';
  whatsappMode?: WhatsappMode;
  target: string;
  length: number;
}

/** error: misafir metinlerinden bir anahtar */
export interface GatewayResult {
  ok: boolean;
  error?: string;
}

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      window.clearTimeout(timer);
      reject(new DOMException('İptal edildi', 'AbortError'));
    });
  });

/** Elle yazılırken karışan harf ve rakamlar (0/O, 1/I/L) yoktur */
const CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function createDemoGateway(siteCode: string): PortalGateway {
  let expected = '';
  return {
    async submit({ values }) {
      await wait(350);
      return values.sponsorEmail && emailError(values.sponsorEmail) ? { ok: false, error: 'invalid_email' } : { ok: true };
    },
    async sendCode({ length }) {
      await wait(250);
      expected = Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
      return { ok: true, demoCode: expected };
    },
    async verifyCode(code) {
      await wait(300);
      return code === expected ? { ok: true } : { ok: false, error: 'invalid_otp' };
    },
    async waitApproval(_mode, signal) {
      await wait(4000, signal);
      return { ok: true };
    },
    async startSocial() {
      await wait(400);
      return { ok: true, code: Array.from({ length: 6 }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join('') };
    },
    async confirmSocial() {
      await wait(400);
      return { ok: true };
    },
    async saveSurvey() {
      await wait(200);
      return { ok: true };
    },
    async connect() {
      await wait(900);
      const stamp = new Date().toISOString().slice(0, 10).replaceAll('-', '');
      return { ok: true, reference: `${siteCode}-${stamp}-${Math.floor(1000 + Math.random() * 9000)}` };
    },
  };
}

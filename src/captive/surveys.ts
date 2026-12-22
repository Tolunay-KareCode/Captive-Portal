import { newId } from './localized';
import type { FormValues, Localized, QuestionType, Survey, SurveyChoice, SurveyQuestion } from './types';

export const QUESTION_TYPES: Array<{ type: QuestionType; label: string; hint: string; max: number }> = [
  { type: 'single', label: 'Tek seçim', hint: 'Şıklardan biri', max: 0 },
  { type: 'multi', label: 'Çoklu seçim', hint: 'Birden fazla şık', max: 0 },
  { type: 'stars', label: 'Yıldız', hint: '1-5', max: 5 },
  { type: 'emoji', label: 'Yüz ifadesi', hint: '1-5', max: 5 },
  { type: 'nps', label: 'Tavsiye puanı (NPS)', hint: '0-10', max: 10 },
  { type: 'yesno', label: 'Evet / Hayır', hint: 'Tek dokunuş', max: 0 },
  { type: 'text', label: 'Kısa yazı', hint: 'Tek satır', max: 0 },
  { type: 'long', label: 'Uzun yazı', hint: 'Yorum kutusu', max: 0 },
];

export const questionType = (type: QuestionType) => QUESTION_TYPES.find((q) => q.type === type)!;
export const hasChoices = (type: QuestionType) => type === 'single' || type === 'multi';

export const createChoice = (tr = '', en = '', correct = false): SurveyChoice => ({ id: newId(), text: { ...(tr && { tr }), ...(en && { en }) }, correct });

export function createQuestion(type: QuestionType, text: Localized = {}, patch: Partial<SurveyQuestion> = {}): SurveyQuestion {
  return {
    id: newId(), type, text, required: type !== 'long', onlyIfBelow: 0,
    choices: hasChoices(type) ? [createChoice('Seçenek 1', 'Option 1'), createChoice('Seçenek 2', 'Option 2')] : [],
    ...patch,
  };
}

export function createSurvey(patch: Partial<Survey> = {}): Survey {
  return {
    id: newId(), name: 'Yeni anket', siteIds: null, kind: 'survey', enabled: true, moment: 'connect', required: false, layout: 'list',
    title: {}, intro: {}, thanks: {}, startDate: '', endDate: '', repeatDays: 30, randomCount: 0, reportEmail: '', alertBelow: 0, questions: [],
    ...patch,
  };
}

export interface SurveyTemplate {
  id: string;
  label: string;
  hint: string;
  create: () => Survey;
}

export const SURVEY_TEMPLATES: SurveyTemplate[] = [
  { id: 'satisfaction', label: 'Memnuniyet', hint: 'Puan, düşükse nedeni', create: () => createSurvey({
    name: 'Memnuniyet anketi', kind: 'satisfaction', moment: 'success', alertBelow: 3,
    title: { tr: 'Bizi değerlendirir misiniz?', en: 'How was your visit?' },
    questions: [
      createQuestion('emoji', { tr: 'Hizmetimizden ne kadar memnun kaldınız?', en: 'How satisfied are you with our service?' }),
      createQuestion('long', { tr: 'Neyi daha iyi yapabilirdik?', en: 'What could we do better?' }, { required: false, onlyIfBelow: 4 }),
    ],
  }) },
  { id: 'nps', label: 'Tavsiye puanı (NPS)', hint: '0-10 arası tek soru', create: () => createSurvey({
    name: 'NPS', kind: 'satisfaction', moment: 'success',
    title: { tr: 'Tek bir sorumuz var', en: 'Just one question' },
    questions: [createQuestion('nps', { tr: 'Bizi arkadaşlarınıza önerir misiniz?', en: 'Would you recommend us to a friend?' })],
  }) },
  { id: 'hotel', label: 'Otel', hint: 'Oda, yemek, personel', create: () => createSurvey({
    name: 'Otel memnuniyeti', kind: 'satisfaction', layout: 'steps', alertBelow: 3,
    title: { tr: 'Konaklamanız nasıl geçiyor?', en: 'How is your stay?' },
    questions: [
      createQuestion('stars', { tr: 'Odanızın temizliği', en: 'Room cleanliness' }),
      createQuestion('stars', { tr: 'Kahvaltı ve restoran', en: 'Breakfast and restaurant' }),
      createQuestion('stars', { tr: 'Personelimizin ilgisi', en: 'Staff friendliness' }),
      createQuestion('long', { tr: 'Eklemek istedikleriniz', en: 'Anything to add?' }, { required: false }),
    ],
  }) },
  { id: 'market', label: 'Araştırma', hint: 'Şıklı sorular', create: () => createSurvey({
    name: 'Müşteri araştırması', moment: 'connect',
    title: { tr: 'Sizi tanıyalım', en: 'Tell us about you' },
    questions: [
      createQuestion('single', { tr: 'Bizi nereden duydunuz?', en: 'How did you hear about us?' }, { choices: [createChoice('Sosyal medya', 'Social media'), createChoice('Arkadaş', 'A friend'), createChoice('Yoldan geçerken', 'Passing by')] }),
      createQuestion('multi', { tr: 'Hangi kampanyalar ilginizi çeker?', en: 'Which offers interest you?' }, { required: false, choices: [createChoice('Yiyecek ve içecek', 'Food and drinks'), createChoice('Giyim', 'Clothing'), createChoice('Etkinlik', 'Events')] }),
    ],
  }) },
  { id: 'quiz', label: 'Yarışma', hint: 'Doğru cevaplı', create: () => createSurvey({
    name: 'Yarışma', kind: 'quiz', layout: 'steps', repeatDays: -1,
    title: { tr: 'Bil ve kazan', en: 'Play and win' },
    questions: [createQuestion('single', { tr: 'Cumhuriyet hangi yıl ilan edildi?', en: 'In which year was the Republic of Türkiye founded?' }, { choices: [createChoice('1920', '1920'), createChoice('1923', '1923', true), createChoice('1938', '1938')] })],
  }) },
  { id: 'blank', label: 'Boş anket', hint: 'Sıfırdan', create: () => createSurvey({ questions: [createQuestion('single')] }) },
];

/** Rastgele soru seçimi oturum boyunca sabit kalsın diye bir kez yapılır. */
export function pickQuestions(survey: Survey): SurveyQuestion[] {
  if (!survey.randomCount || survey.randomCount >= survey.questions.length) return survey.questions;
  const pool = [...survey.questions];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const chosen = new Set(pool.slice(0, survey.randomCount));
  return survey.questions.filter((q) => chosen.has(q));
}

export const isRated = (type: QuestionType) => type === 'stars' || type === 'emoji' || type === 'nps';

/** "Puan düşükse sor" koşulu, bir önceki puanlı sorunun yanıtına bakar. */
export function visibleQuestions(questions: SurveyQuestion[], answers: FormValues): SurveyQuestion[] {
  return questions.filter((question, index) => {
    if (!question.onlyIfBelow) return true;
    const rated = questions.slice(0, index).reverse().find((q) => isRated(q.type));
    if (!rated) return true;
    return answers[rated.id] !== undefined && Number(answers[rated.id]) < question.onlyIfBelow;
  });
}

export function quizScore(questions: SurveyQuestion[], answers: FormValues): { correct: number; total: number } {
  const scored = questions.filter((q) => hasChoices(q.type) && q.choices.some((c) => c.correct));
  const correct = scored.filter((q) => {
    const given = (answers[q.id] ?? '').split(',').filter(Boolean).sort().join();
    return given === q.choices.filter((c) => c.correct).map((c) => c.id).sort().join();
  });
  return { correct: correct.length, total: scored.length };
}


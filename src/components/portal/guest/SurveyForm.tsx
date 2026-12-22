import { useMemo, useState } from 'react';
import { Angry, Annoyed, Frown, Laugh, Smile, Star } from 'lucide-react';
import { hasChoices, pickQuestions, quizScore, visibleQuestions } from '../../../captive/surveys';
import type { FormValues, Survey, SurveyQuestion } from '../../../captive/types';
import type { GuestFlow } from './useGuestFlow';

const FACES = [{ Icon: Angry, color: '#dc2626' }, { Icon: Frown, color: '#ea580c' }, { Icon: Annoyed, color: '#ca8a04' }, { Icon: Smile, color: '#65a30d' }, { Icon: Laugh, color: '#16a34a' }];

function Question({ question, value, onChange, flow, reveal }: { question: SurveyQuestion; value: string; onChange: (value: string) => void; flow: GuestFlow; reveal: boolean }) {
  const { text } = flow;
  const chosen = value.split(',').filter(Boolean);

  const body = () => {
    switch (question.type) {
      case 'stars':
        return (
          <span className="mc-stars" role="radiogroup" dir="ltr">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={value === String(n)} aria-label={String(n)} data-on={Number(value) >= n || undefined} onClick={() => onChange(String(n))}>
                <Star size={32} />
              </button>
            ))}
          </span>
        );
      case 'emoji':
        return (
          <span className="mc-faces" role="radiogroup" dir="ltr">
            {FACES.map(({ Icon, color }, i) => (
              <button key={i} type="button" role="radio" aria-checked={value === String(i + 1)} aria-label={`${i + 1} / 5`} style={value === String(i + 1) ? { color } : undefined} onClick={() => onChange(String(i + 1))}>
                <Icon size={36} strokeWidth={1.6} />
              </button>
            ))}
          </span>
        );
      case 'nps':
        return (
          <>
            <span className="mc-nps" role="radiogroup" dir="ltr">
              {Array.from({ length: 11 }, (_, n) => (
                <button key={n} type="button" role="radio" aria-checked={value === String(n)} onClick={() => onChange(String(n))}>{n}</button>
              ))}
            </span>
            <span className="mc-nps-ends"><small>{text.t('npsLow')}</small><small>{text.t('npsHigh')}</small></span>
          </>
        );
      case 'yesno':
        return (
          <span className="mc-chips">
            {(['yes', 'no'] as const).map((option) => (
              <button key={option} type="button" className="mc-chip" aria-pressed={value === option} onClick={() => onChange(option)}>{text.t(option)}</button>
            ))}
          </span>
        );
      case 'text':
        return <span className="mc-input-wrap"><input className="mc-input" maxLength={200} value={value} aria-label={text.l(question.text)} onChange={(e) => onChange(e.target.value)} /></span>;
      case 'long':
        return <span className="mc-input-wrap"><textarea className="mc-input" rows={3} maxLength={1000} value={value} aria-label={text.l(question.text)} onChange={(e) => onChange(e.target.value)} /></span>;
      default:
        return (
          <span className="mc-choices">
            {question.choices.map((choice) => {
              const active = chosen.includes(choice.id);
              const mark = reveal && choice.correct ? 'right' : reveal && active ? 'wrong' : undefined;
              return (
                <button
                  key={choice.id} type="button" className="mc-choice" role={question.type === 'multi' ? 'checkbox' : 'radio'} aria-checked={active} data-mark={mark} disabled={reveal}
                  onClick={() => onChange(question.type === 'single' ? choice.id : (active ? chosen.filter((c) => c !== choice.id) : [...chosen, choice.id]).join(','))}
                >
                  <i data-multi={question.type === 'multi' || undefined} />{text.l(choice.text)}
                </button>
              );
            })}
          </span>
        );
    }
  };

  return (
    <div className="mc-question">
      <p>{text.l(question.text)}{!question.required && <small> ({text.t('optional')})</small>}</p>
      {body()}
    </div>
  );
}

/** onDone verilmezse (başarı ekranı) form yerinde teşekkür mesajına döner. */
export function SurveyForm({ flow, survey, onDone }: { flow: GuestFlow; survey: Survey; onDone?: () => void }) {
  const { text } = flow;
  const questions = useMemo(() => pickQuestions(survey), [survey]);
  const [answers, setAnswers] = useState<FormValues>({});
  const [step, setStep] = useState(0);
  const [missing, setMissing] = useState(false);
  const [phase, setPhase] = useState<'answering' | 'saving' | 'done'>('answering');

  const visible = visibleQuestions(questions, answers);
  const oneByOne = survey.layout === 'steps';
  const index = Math.min(step, visible.length - 1);
  const shown = oneByOne ? visible.slice(index, index + 1) : visible;
  const isLast = !oneByOne || index === visible.length - 1;
  const isQuiz = survey.kind === 'quiz';

  const next = async () => {
    if (shown.some((q) => q.required && !answers[q.id]?.trim())) return setMissing(true);
    setMissing(false);
    if (!isLast) return setStep(index + 1);
    setPhase('saving');
    // Koşulu düşen sorunun eski yanıtı gönderilmez
    await flow.saveSurvey(survey.id, Object.fromEntries(visible.flatMap((q) => (answers[q.id] ? [[q.id, answers[q.id]]] : []))));
    if (onDone && !isQuiz) onDone();
    else setPhase('done');
  };

  if (phase === 'done') {
    const score = quizScore(questions, answers);
    return (
      <div className="mc-survey mc-survey--done" role="status">
        {isQuiz && <h3 className="mc-title">{text.t('quizScore', { n: score.total, c: score.correct })}</h3>}
        {isQuiz && questions.filter((q) => hasChoices(q.type)).map((q) => <Question key={q.id} question={q} value={answers[q.id] ?? ''} onChange={() => undefined} flow={flow} reveal />)}
        <p className="mc-subtitle">{text.l(survey.thanks, 'surveyThanks')}</p>
        {onDone && <button type="button" className="mc-btn" onClick={onDone}>{text.t('continue')}</button>}
      </div>
    );
  }

  return (
    <div className="mc-survey">
      <h3 className="mc-title">{text.l(survey.title) || survey.name}</h3>
      {text.l(survey.intro) && <p className="mc-subtitle">{text.l(survey.intro)}</p>}
      {oneByOne && visible.length > 1 && <div className="mc-progress" role="progressbar" aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={visible.length}><i style={{ width: `${((index + 1) / visible.length) * 100}%` }} /></div>}
      {shown.map((q) => (
        <Question key={q.id} question={q} value={answers[q.id] ?? ''} flow={flow} reveal={false} onChange={(value) => { setMissing(false); setAnswers((prev) => ({ ...prev, [q.id]: value })); }} />
      ))}
      {missing && <div className="mc-alert" role="alert">{text.t('surveyMissing')}</div>}
      <div className="mc-buttons">
        {oneByOne && index > 0 && <button type="button" className="mc-btn mc-btn--outline" onClick={() => setStep(index - 1)}>{text.t('previous')}</button>}
        <button type="button" className="mc-btn" disabled={phase === 'saving'} onClick={() => void next()}>{text.t(isLast ? 'send' : 'next')}</button>
      </div>
      {!survey.required && onDone && <button type="button" className="mc-btn-text" onClick={onDone}>{text.t('skip')}</button>}
    </div>
  );
}

import { type FormEvent, useState } from 'react';
import type { VivuController } from '../app/useVivuController';
import { defaultSprint4Client } from '../features/resources-surveys-recovery/sprint4-client';
import type { SurveyAnswer } from '../platform/api/vivu-api';

const SURVEY_CODE = 'SUR-WEEKLY-V1';
const SCALE = [1, 2, 3, 4, 5] as const;

export function WeeklyCheckin({ vm }: { vm: VivuController }) {
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const survey = defaultSprint4Client
    .getSurveys()
    .find((item) => item.code === SURVEY_CODE)!;

  const complete = survey.questions.every(
    (q) => !q.required || (answers[q.questionId] ?? '') !== '',
  );

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = survey.questions.flatMap((q): SurveyAnswer[] => {
      const value = (answers[q.questionId] ?? '').trim();
      if (!value) return [];
      return q.kind === 'likert_1_5'
        ? [
            {
              questionId: q.questionId,
              numericValue: Number(value) as 1 | 2 | 3 | 4 | 5,
            },
          ]
        : [{ questionId: q.questionId, textValue: value }];
    });
    vm.handleSubmitMicroSurvey(SURVEY_CODE, payload);
  };

  return (
    <section className="card">
      <h3>Check-in semanal</h3>
      <p className="muted">4 preguntas, menos de 2 minutos.</p>
      {vm.submittedSurveyCodes.includes(SURVEY_CODE) ? (
        <p>
          <strong>Check-in semanal completado esta semana.</strong>
        </p>
      ) : !open ? (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setOpen(true)}
        >
          Responder check-in semanal
        </button>
      ) : (
        <form className="stack" onSubmit={submit}>
          {survey.questions.map((q) =>
            q.kind === 'likert_1_5' ? (
              <fieldset key={q.questionId} className="chips scale">
                <legend>{q.prompt}</legend>
                {SCALE.map((value) => (
                  <label key={value} className="scale-option">
                    <input
                      type="radio"
                      name={q.questionId}
                      value={value}
                      checked={answers[q.questionId] === String(value)}
                      onChange={(e) =>
                        setAnswers({
                          ...answers,
                          [q.questionId]: e.target.value,
                        })
                      }
                    />
                    {value}
                  </label>
                ))}
              </fieldset>
            ) : (
              <div key={q.questionId} className="form-field">
                <label htmlFor={q.questionId}>{q.prompt}</label>
                <textarea
                  id={q.questionId}
                  className="vivu-input"
                  maxLength={500}
                  value={answers[q.questionId] ?? ''}
                  onChange={(e) =>
                    setAnswers({
                      ...answers,
                      [q.questionId]: e.target.value,
                    })
                  }
                />
              </div>
            ),
          )}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!complete}
          >
            Enviar respuestas
          </button>
        </form>
      )}
    </section>
  );
}

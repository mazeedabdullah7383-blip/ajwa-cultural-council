'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  judgeSubmission,
  listQuestions,
  publishCompetitionResults,
  submitCompetition,
  type CompetitionCode,
} from '../../lib/content/competitions';
import { isUuid } from '../../lib/content/shared';

function readId(formData: FormData, key: string): string | null {
  const value = formData.get(key);
  return typeof value === 'string' && isUuid(value) ? value : null;
}

function refresh(competitionId: string) {
  revalidatePath(`/competitions/${competitionId}`);
  revalidatePath('/competitions');
  revalidatePath('/account/competitions');
}

export async function submitAction(formData: FormData) {
  const competitionId = readId(formData, 'competitionId');
  if (!competitionId) {
    redirect('/competitions');
  }

  // نبني الحمولة من الأسئلة الحقيقية فقط، ونترك التحقق من الإجابات الصحيحة لقاعدة البيانات
  const questions = await listQuestions(competitionId);
  let payload: Record<string, unknown>;

  if (questions.length > 0) {
    const answers: Record<string, string> = {};
    for (const question of questions) {
      const value = formData.get(`q_${question.id}`);
      if (typeof value === 'string' && isUuid(value)) {
        answers[question.id] = value;
      }
    }
    payload = { answers };
  } else {
    const text = formData.get('text');
    payload = { text: typeof text === 'string' ? text.trim().slice(0, 5000) : '' };
  }

  const code: CompetitionCode = await submitCompetition(competitionId, payload);
  if (code === 'unauthenticated') {
    redirect('/login');
  }

  refresh(competitionId);
  redirect(`/competitions/${competitionId}?result=${code}`);
}

export async function judgeAction(formData: FormData) {
  const competitionId = readId(formData, 'competitionId');
  const submissionId = readId(formData, 'submissionId');
  if (!competitionId || !submissionId) {
    redirect('/competitions');
  }

  const raw = formData.get('score');
  const score = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : Number.NaN;

  const code: CompetitionCode = Number.isFinite(score)
    ? await judgeSubmission(submissionId, score)
    : 'invalid-score';

  if (code === 'unauthenticated') {
    redirect('/login');
  }

  refresh(competitionId);
  redirect(`/competitions/${competitionId}?result=${code}`);
}

export async function publishAction(formData: FormData) {
  const competitionId = readId(formData, 'competitionId');
  if (!competitionId) {
    redirect('/competitions');
  }

  const code: CompetitionCode = await publishCompetitionResults(competitionId);
  if (code === 'unauthenticated') {
    redirect('/login');
  }

  refresh(competitionId);
  redirect(`/competitions/${competitionId}?result=${code}`);
}

import { createClient } from '../supabase/server';
import type { Json, Tables } from '../supabase/types';
import { getCurrentUserId } from './events';
import { LOAD_ERROR_MESSAGE, isUuid } from './shared';

export type CompetitionStatus = 'upcoming' | 'open' | 'closed' | 'published';

export type CompetitionItem = Pick<
  Tables<'competitions'>,
  | 'id'
  | 'title'
  | 'category'
  | 'requires_manual_judging'
  | 'allow_multiple_submissions'
  | 'status'
  | 'created_at'
  | 'season_id'
>;

export type SeasonItem = Pick<Tables<'ramadan_seasons'>, 'id' | 'year_label' | 'edition_number' | 'summary'>;

export type ChoiceItem = {
  id: string;
  label: string;
};

export type QuestionItem = {
  id: string;
  prompt: string;
  points: number;
  choices: ChoiceItem[];
};

export type MySubmissionItem = {
  id: string;
  competitionId: string;
  status: string;
  createdAt: string;
};

export type MyResult = {
  bestScore: number | null;
  rank: number | null;
  published: boolean;
};

export type ScoreRow = {
  submissionId: string;
  memberId: string;
  memberName: string;
  score: number | null;
  status: string;
  submittedAt: string;
};

export type CompetitionCode =
  | 'submitted'
  | 'unauthenticated'
  | 'inactive'
  | 'closed'
  | 'already_submitted'
  | 'invalid'
  | 'forbidden'
  | 'not_found'
  | 'judged'
  | 'published'
  | 'invalid-score'
  | 'error';

type ListResult<T> = {
  items: T[];
  error: string | null;
};

type ItemResult<T> = {
  item: T | null;
  error: string | null;
};

const COMPETITION_COLUMNS =
  'id, title, category, requires_manual_judging, allow_multiple_submissions, status, created_at, season_id';
const SEASON_COLUMNS = 'id, year_label, edition_number, summary';

export const COMPETITION_STATUS_LABELS: Record<CompetitionStatus, string> = {
  upcoming: 'قريباً',
  open: 'مفتوحة للتقديم',
  closed: 'مغلقة',
  published: 'النتائج منشورة',
};

export const SUBMISSION_STATUS_LABELS: Record<string, string> = {
  pending: 'بانتظار التصحيح',
  scored: 'تم التصحيح',
  judged: 'تم التقييم',
};

export const COMPETITION_MESSAGES: Record<CompetitionCode, { tone: 'success' | 'error'; text: string }> = {
  submitted: { tone: 'success', text: 'تم استلام مشاركتك بنجاح.' },
  unauthenticated: { tone: 'error', text: 'سجّل دخولك أولاً للمشاركة في المسابقات.' },
  inactive: { tone: 'error', text: 'حسابك غير مفعّل، تواصل مع إدارة المجلس.' },
  closed: { tone: 'error', text: 'المسابقة غير مفتوحة للتقديم حالياً.' },
  already_submitted: { tone: 'error', text: 'لقد شاركت في هذه المسابقة من قبل.' },
  invalid: { tone: 'error', text: 'المشاركة غير مكتملة، تحقق من إجاباتك أو النص المرسل.' },
  forbidden: { tone: 'error', text: 'ليست لديك صلاحية تنفيذ هذا الإجراء.' },
  not_found: { tone: 'error', text: 'العنصر المطلوب غير موجود.' },
  judged: { tone: 'success', text: 'تم حفظ التقييم بنجاح.' },
  published: { tone: 'success', text: 'تم نشر النتائج وترتيب المشاركين.' },
  'invalid-score': { tone: 'error', text: 'الدرجة يجب أن تكون رقماً بين 0 و 1000.' },
  error: { tone: 'error', text: 'حدث خطأ أثناء تنفيذ الطلب، حاول مرة أخرى بعد قليل.' },
};

export function isCompetitionStatus(value: string | null | undefined): value is CompetitionStatus {
  return value === 'upcoming' || value === 'open' || value === 'closed' || value === 'published';
}

export function isCompetitionCode(value: string | null | undefined): value is CompetitionCode {
  return typeof value === 'string' && value in COMPETITION_MESSAGES;
}

// نحوّل رسائل الدوال في قاعدة البيانات إلى رموز مفهومة للواجهة
function codeFromRpcError(message: string): CompetitionCode {
  const known: CompetitionCode[] = [
    'unauthenticated',
    'inactive',
    'closed',
    'already_submitted',
    'invalid',
    'forbidden',
    'not_found',
  ];
  const match = known.find((code) => message.includes(code));
  return match ?? 'error';
}

export async function listCompetitions(
  options: { status?: string; seasonId?: string; limit?: number } = {}
): Promise<ListResult<CompetitionItem>> {
  try {
    const supabase = await createClient();
    let request = supabase
      .from('competitions')
      .select(COMPETITION_COLUMNS)
      .neq('status', 'draft')
      .order('created_at', { ascending: false })
      .limit(options.limit ?? 60);

    if (isCompetitionStatus(options.status)) {
      request = request.eq('status', options.status);
    }
    if (isUuid(options.seasonId)) {
      request = request.eq('season_id', options.seasonId);
    }

    const { data, error } = await request;
    if (error) {
      console.error('[competitions] listCompetitions', error.message);
      return { items: [], error: LOAD_ERROR_MESSAGE };
    }
    return { items: data ?? [], error: null };
  } catch (err) {
    console.error('[competitions] listCompetitions', err);
    return { items: [], error: LOAD_ERROR_MESSAGE };
  }
}

export async function getCompetition(id: string): Promise<ItemResult<CompetitionItem>> {
  if (!isUuid(id)) return { item: null, error: null };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('competitions')
      .select(COMPETITION_COLUMNS)
      .eq('id', id)
      .neq('status', 'draft')
      .maybeSingle();

    if (error) {
      console.error('[competitions] getCompetition', error.message);
      return { item: null, error: LOAD_ERROR_MESSAGE };
    }
    return { item: data, error: null };
  } catch (err) {
    console.error('[competitions] getCompetition', err);
    return { item: null, error: LOAD_ERROR_MESSAGE };
  }
}

export async function listSeasons(): Promise<ListResult<SeasonItem>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('ramadan_seasons')
      .select(SEASON_COLUMNS)
      .order('edition_number', { ascending: false });

    if (error) {
      console.error('[competitions] listSeasons', error.message);
      return { items: [], error: LOAD_ERROR_MESSAGE };
    }
    return { items: data ?? [], error: null };
  } catch (err) {
    console.error('[competitions] listSeasons', err);
    return { items: [], error: LOAD_ERROR_MESSAGE };
  }
}

// الأسئلة مع اختياراتها. الاختيارات تأتي من الـ view الآمن، فلا يصل is_correct إلى المتصفح
export async function listQuestions(competitionId: string): Promise<QuestionItem[]> {
  if (!isUuid(competitionId)) return [];

  try {
    const supabase = await createClient();
    const { data: questions, error } = await supabase
      .from('questions')
      .select('id, prompt, points')
      .eq('competition_id', competitionId);

    if (error) {
      console.error('[competitions] listQuestions', error.message);
      return [];
    }

    const rows = questions ?? [];
    if (rows.length === 0) return [];

    const { data: choices, error: choicesError } = await supabase
      .from('public_question_choices')
      .select('id, question_id, label')
      .in(
        'question_id',
        rows.map((row) => row.id)
      );

    if (choicesError) {
      console.error('[competitions] listQuestions choices', choicesError.message);
      return [];
    }

    const byQuestion = new Map<string, ChoiceItem[]>();
    for (const choice of choices ?? []) {
      const list = byQuestion.get(choice.question_id) ?? [];
      list.push({ id: choice.id, label: choice.label });
      byQuestion.set(choice.question_id, list);
    }

    return rows.map((row) => ({
      id: row.id,
      prompt: row.prompt,
      points: row.points,
      choices: byQuestion.get(row.id) ?? [],
    }));
  } catch (err) {
    console.error('[competitions] listQuestions', err);
    return [];
  }
}

// تقديمات المستخدم الحالي في مسابقة بعينها (RLS تقصرها على صاحبها)
export async function listMySubmissionsFor(competitionId: string): Promise<MySubmissionItem[]> {
  if (!isUuid(competitionId)) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('submissions')
      .select('id, competition_id, status, created_at')
      .eq('competition_id', competitionId);

    if (error) {
      console.error('[competitions] listMySubmissionsFor', error.message);
      return [];
    }
    return (data ?? []).map((row) => ({
      id: row.id,
      competitionId: row.competition_id,
      status: row.status,
      createdAt: row.created_at,
    }));
  } catch (err) {
    console.error('[competitions] listMySubmissionsFor', err);
    return [];
  }
}

// كل مشاركات المستخدم مع بيانات المسابقة لصفحة مشاركاتي
export async function listAllMySubmissions(): Promise<
  ListResult<{ submission: MySubmissionItem; competition: CompetitionItem | null }>
> {
  try {
    const supabase = await createClient();
    const { data: submissions, error: submissionsError } = await supabase
      .from('submissions')
      .select('id, competition_id, status, created_at')
      .order('created_at', { ascending: false });

    if (submissionsError) {
      console.error('[competitions] listAllMySubmissions', submissionsError.message);
      return { items: [], error: LOAD_ERROR_MESSAGE };
    }

    const rows = submissions ?? [];
    if (rows.length === 0) return { items: [], error: null };

    const competitionIds = Array.from(new Set(rows.map((row) => row.competition_id)));
    const { data: competitions, error: competitionsError } = await supabase
      .from('competitions')
      .select(COMPETITION_COLUMNS)
      .in('id', competitionIds);

    if (competitionsError) {
      console.error('[competitions] listAllMySubmissions competitions', competitionsError.message);
      return { items: [], error: LOAD_ERROR_MESSAGE };
    }

    const byId = new Map((competitions ?? []).map((item) => [item.id, item]));

    return {
      items: rows.map((row) => ({
        submission: {
          id: row.id,
          competitionId: row.competition_id,
          status: row.status,
          createdAt: row.created_at,
        },
        competition: byId.get(row.competition_id) ?? null,
      })),
      error: null,
    };
  } catch (err) {
    console.error('[competitions] listAllMySubmissions', err);
    return { items: [], error: LOAD_ERROR_MESSAGE };
  }
}

export async function getMyResult(competitionId: string): Promise<MyResult | null> {
  if (!isUuid(competitionId)) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('get_my_competition_result', {
      p_competition_id: competitionId,
    });

    if (error) {
      console.error('[competitions] getMyResult', error.message);
      return null;
    }

    const row = data?.[0];
    if (!row) return null;

    return {
      bestScore: row.best_score,
      rank: row.result_rank,
      published: row.is_published,
    };
  } catch (err) {
    console.error('[competitions] getMyResult', err);
    return null;
  }
}

export async function submitCompetition(
  competitionId: string,
  payload: Record<string, unknown>
): Promise<CompetitionCode> {
  if (!isUuid(competitionId)) return 'not_found';

  try {
    const supabase = await createClient();
    const { error } = await supabase.rpc('submit_competition', {
      p_competition_id: competitionId,
      p_payload: payload as Json,
    });

    if (error) {
      console.error('[competitions] submitCompetition', error.message);
      return codeFromRpcError(error.message);
    }
    return 'submitted';
  } catch (err) {
    console.error('[competitions] submitCompetition', err);
    return 'error';
  }
}

// لوحة التصحيح للمشرفين فقط، والدالة نفسها تتحقق من الدور
export async function getScoreboard(competitionId: string): Promise<ListResult<ScoreRow>> {
  if (!isUuid(competitionId)) return { items: [], error: null };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('competition_scoreboard', {
      p_competition_id: competitionId,
    });

    if (error) {
      // المستخدم غير المخوّل يحصل على "forbidden" وهذا طبيعي، فلا نعرض خطأ
      if (error.message.includes('forbidden')) return { items: [], error: null };
      console.error('[competitions] getScoreboard', error.message);
      return { items: [], error: LOAD_ERROR_MESSAGE };
    }

    return {
      items: (data ?? []).map((row) => ({
        submissionId: row.sub_id,
        memberId: row.member_id,
        memberName: row.member_name,
        score: row.sub_score,
        status: row.sub_status,
        submittedAt: row.sub_created_at,
      })),
      error: null,
    };
  } catch (err) {
    console.error('[competitions] getScoreboard', err);
    return { items: [], error: LOAD_ERROR_MESSAGE };
  }
}

export async function judgeSubmission(submissionId: string, score: number): Promise<CompetitionCode> {
  if (!isUuid(submissionId)) return 'not_found';
  if (!Number.isFinite(score) || score < 0 || score > 1000) return 'invalid-score';

  try {
    const supabase = await createClient();
    const { error } = await supabase.rpc('judge_submission', {
      p_submission_id: submissionId,
      p_score: score,
    });

    if (error) {
      console.error('[competitions] judgeSubmission', error.message);
      return codeFromRpcError(error.message);
    }
    return 'judged';
  } catch (err) {
    console.error('[competitions] judgeSubmission', err);
    return 'error';
  }
}

export async function publishCompetitionResults(competitionId: string): Promise<CompetitionCode> {
  if (!isUuid(competitionId)) return 'not_found';

  try {
    const supabase = await createClient();
    const { error } = await supabase.rpc('publish_competition_results', {
      p_competition_id: competitionId,
    });

    if (error) {
      console.error('[competitions] publishCompetitionResults', error.message);
      return codeFromRpcError(error.message);
    }
    return 'published';
  } catch (err) {
    console.error('[competitions] publishCompetitionResults', err);
    return 'error';
  }
}

export { getCurrentUserId };

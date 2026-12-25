import { createClient } from '../supabase/server';
import type { Tables } from '../supabase/types';
import { LOAD_ERROR_MESSAGE, isUuid } from './shared';

export type EventItem = Pick<
  Tables<'events'>,
  'id' | 'title' | 'category' | 'starts_at' | 'location' | 'registration_open' | 'created_at'
>;

export type RegistrationStatus = Tables<'event_registrations'>['status'];

export type MyRegistration = {
  id: string;
  eventId: string;
  status: RegistrationStatus;
  createdAt: string;
};

export type EventStatusFilter = 'all' | 'open' | 'upcoming' | 'past';

// رموز نتائج الإجراءات، تُعرض للمستخدم عبر ACTION_MESSAGES
export type ActionCode =
  | 'registered'
  | 'already'
  | 'closed'
  | 'unauthenticated'
  | 'not-found'
  | 'cancelled'
  | 'not-cancellable'
  | 'error';

type ListResult<T> = {
  items: T[];
  error: string | null;
};

type ItemResult<T> = {
  item: T | null;
  error: string | null;
};

const EVENT_COLUMNS = 'id, title, category, starts_at, location, registration_open, created_at';
const REGISTRATION_COLUMNS = 'id, event_id, status, created_at';

export const EVENT_STATUS_LABELS: Record<EventStatusFilter, string> = {
  all: 'الكل',
  open: 'التسجيل مفتوح',
  upcoming: 'القادمة',
  past: 'السابقة',
};

export const REGISTRATION_STATUS_LABELS: Record<RegistrationStatus, string> = {
  pending: 'قيد المراجعة',
  approved: 'مقبول',
  rejected: 'مرفوض',
};

export const ACTION_MESSAGES: Record<ActionCode, { tone: 'success' | 'error'; text: string }> = {
  registered: { tone: 'success', text: 'تم استلام طلب تسجيلك، وسنعلمك بالنتيجة عبر حسابك.' },
  already: { tone: 'error', text: 'أنت مسجّل في هذه الفعالية مسبقاً.' },
  closed: { tone: 'error', text: 'التسجيل مغلق لهذه الفعالية، أو لم يعد الموعد متاحاً.' },
  unauthenticated: { tone: 'error', text: 'سجّل دخولك أولاً للتسجيل في الفعاليات.' },
  'not-found': { tone: 'error', text: 'الفعالية غير موجودة أو لم تعد متاحة.' },
  cancelled: { tone: 'success', text: 'تم إلغاء تسجيلك في الفعالية.' },
  'not-cancellable': { tone: 'error', text: 'لا يمكن إلغاء هذا التسجيل، لأن الفعالية بدأت أو غير متاحة.' },
  error: { tone: 'error', text: 'حدث خطأ أثناء تنفيذ الطلب، حاول مرة أخرى بعد قليل.' },
};

export function isEventStatusFilter(value: string | null | undefined): value is EventStatusFilter {
  return value === 'all' || value === 'open' || value === 'upcoming' || value === 'past';
}

export function isActionCode(value: string | null | undefined): value is ActionCode {
  return typeof value === 'string' && value in ACTION_MESSAGES;
}

export function cleanCategory(value: string | null | undefined): string {
  return (value ?? '').trim().slice(0, 60);
}

export function formatEventDateTime(iso: string | null): string {
  if (!iso) return 'موعد يُحدَّد لاحقاً';
  return new Intl.DateTimeFormat('ar', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Aden',
  }).format(new Date(iso));
}

export function dayAndMonth(iso: string | null): { day: string; month: string } {
  if (!iso) return { day: '—', month: 'لاحقاً' };
  const date = new Date(iso);
  return {
    day: new Intl.DateTimeFormat('ar', { day: 'numeric', timeZone: 'Asia/Aden' }).format(date),
    month: new Intl.DateTimeFormat('ar', { month: 'short', timeZone: 'Asia/Aden' }).format(date),
  };
}

// الفعالية مفتوحة للتسجيل فقط إذا كان التسجيل مفعّلاً وموعدها محدد ولم يبدأ بعد
export function isOpenForRegistration(event: Pick<EventItem, 'registration_open' | 'starts_at'>): boolean {
  if (!event.registration_open || !event.starts_at) return false;
  return new Date(event.starts_at).getTime() > Date.now();
}

export function hasStarted(event: Pick<EventItem, 'starts_at'>): boolean {
  if (!event.starts_at) return false;
  return new Date(event.starts_at).getTime() <= Date.now();
}

// الإلغاء مسموح للتسجيلات النشطة (قيد المراجعة أو مقبولة) قبل بدء الفعالية
export function canCancelRegistration(
  event: Pick<EventItem, 'starts_at'> | null,
  status: RegistrationStatus
): boolean {
  if (!event || hasStarted(event)) return false;
  return status === 'pending' || status === 'approved';
}

export async function listEvents(
  options: { category?: string; status?: EventStatusFilter; limit?: number } = {}
): Promise<ListResult<EventItem>> {
  try {
    const supabase = await createClient();
    const nowIso = new Date().toISOString();
    const status = options.status ?? 'all';
    const ascending = status !== 'past';

    let request = supabase
      .from('events')
      .select(EVENT_COLUMNS)
      .order('starts_at', { ascending, nullsFirst: false })
      .limit(options.limit ?? 60);

    if (status === 'open') {
      request = request.eq('registration_open', true).gte('starts_at', nowIso);
    } else if (status === 'upcoming') {
      request = request.gte('starts_at', nowIso);
    } else if (status === 'past') {
      request = request.lt('starts_at', nowIso);
    }

    const category = cleanCategory(options.category);
    if (category) {
      request = request.eq('category', category);
    }

    const { data, error } = await request;
    if (error) {
      console.error('[events] listEvents', error.message);
      return { items: [], error: LOAD_ERROR_MESSAGE };
    }
    return { items: data ?? [], error: null };
  } catch (err) {
    console.error('[events] listEvents', err);
    return { items: [], error: LOAD_ERROR_MESSAGE };
  }
}

export async function listEventCategories(): Promise<string[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('events').select('category');
    if (error || !data) {
      if (error) console.error('[events] listEventCategories', error.message);
      return [];
    }
    const unique = new Set(data.map((row) => row.category));
    return Array.from(unique as Set<string>).sort((a, b) => a.localeCompare(b, 'ar'));
  } catch (err) {
    console.error('[events] listEventCategories', err);
    return [];
  }
}

export async function getEvent(id: string): Promise<ItemResult<EventItem>> {
  if (!isUuid(id)) {
    return { item: null, error: null };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('events')
      .select(EVENT_COLUMNS)
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('[events] getEvent', error.message);
      return { item: null, error: LOAD_ERROR_MESSAGE };
    }
    return { item: data, error: null };
  } catch (err) {
    console.error('[events] getEvent', err);
    return { item: null, error: LOAD_ERROR_MESSAGE };
  }
}

export async function getCurrentUserId(): Promise<string | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user?.id ?? null;
  } catch {
    return null;
  }
}

// نقيّد الاستعلام بالمستخدم صراحة، لأن المشرفين يرون تسجيلات الجميع بحكم RLS
export async function getMyRegistrationsMap(userId: string): Promise<Record<string, MyRegistration>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('event_registrations')
      .select(REGISTRATION_COLUMNS)
      .eq('user_id', userId);

    if (error) {
      console.error('[events] getMyRegistrationsMap', error.message);
      return {};
    }

    const map: Record<string, MyRegistration> = {};
    for (const row of data ?? []) {
      map[row.event_id] = {
        id: row.id,
        eventId: row.event_id,
        status: row.status,
        createdAt: row.created_at,
      };
    }
    return map;
  } catch (err) {
    console.error('[events] getMyRegistrationsMap', err);
    return {};
  }
}

export async function getMyRegistration(eventId: string, userId: string): Promise<MyRegistration | null> {
  if (!isUuid(eventId)) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('event_registrations')
      .select(REGISTRATION_COLUMNS)
      .eq('event_id', eventId)
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) {
      if (error) console.error('[events] getMyRegistration', error.message);
      return null;
    }
    return {
      id: data.id,
      eventId: data.event_id,
      status: data.status,
      createdAt: data.created_at,
    };
  } catch (err) {
    console.error('[events] getMyRegistration', err);
    return null;
  }
}

export type MyRegistrationRow = {
  registration: MyRegistration;
  event: EventItem | null;
};

// قائمة فعالياتي: نجلب التسجيلات أولاً ثم الفعاليات المرتبطة بها بالمعرّفات
export async function listMyRegistrations(userId: string): Promise<ListResult<MyRegistrationRow>> {
  try {
    const supabase = await createClient();
    const { data: registrations, error: registrationsError } = await supabase
      .from('event_registrations')
      .select(REGISTRATION_COLUMNS)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (registrationsError) {
      console.error('[events] listMyRegistrations', registrationsError.message);
      return { items: [], error: LOAD_ERROR_MESSAGE };
    }

    const rows = registrations ?? [];
    if (rows.length === 0) {
      return { items: [], error: null };
    }

    const eventIds = Array.from(new Set(rows.map((row) => row.event_id)));
    const { data: events, error: eventsError } = await supabase
      .from('events')
      .select(EVENT_COLUMNS)
      .in('id', eventIds);

    if (eventsError) {
      console.error('[events] listMyRegistrations events', eventsError.message);
      return { items: [], error: LOAD_ERROR_MESSAGE };
    }

    const eventsById = new Map((events ?? []).map((event) => [event.id, event]));

    return {
      items: rows.map((row) => ({
        registration: {
          id: row.id,
          eventId: row.event_id,
          status: row.status,
          createdAt: row.created_at,
        },
        event: eventsById.get(row.event_id) ?? null,
      })),
      error: null,
    };
  } catch (err) {
    console.error('[events] listMyRegistrations', err);
    return { items: [], error: LOAD_ERROR_MESSAGE };
  }
}

export async function registerForEvent(eventId: string): Promise<ActionCode> {
  if (!isUuid(eventId)) return 'not-found';

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return 'unauthenticated';

    const { item: event, error: eventError } = await getEvent(eventId);
    if (eventError) return 'error';
    if (!event) return 'not-found';
    if (!isOpenForRegistration(event)) return 'closed';

    const { data: existing, error: existingError } = await supabase
      .from('event_registrations')
      .select('id')
      .eq('event_id', eventId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existingError) {
      console.error('[events] registerForEvent check', existingError.message);
      return 'error';
    }
    if (existing) return 'already';

    // الحالة تُفرض 'pending' هنا وفي سياسة RLS، فلا يستطيع المستخدم اعتماد نفسه
    const { error: insertError } = await supabase.from('event_registrations').insert({
      event_id: eventId,
      user_id: user.id,
      status: 'pending',
    });

    if (insertError) {
      // 23505 تعني أن القيد الفريد منع تكرار التسجيل في حال تزامن طلبين
      if (insertError.code === '23505') return 'already';
      console.error('[events] registerForEvent insert', insertError.message);
      return 'error';
    }

    return 'registered';
  } catch (err) {
    console.error('[events] registerForEvent', err);
    return 'error';
  }
}

export async function cancelRegistration(eventId: string): Promise<ActionCode> {
  if (!isUuid(eventId)) return 'not-found';

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return 'unauthenticated';

    // RLS تسمح بالحذف للتسجيلات النشطة قبل بدء الفعالية فقط.
    // إن لم يُحذف أي صف فالسبب غالباً أن الإلغاء غير مسموح.
    const { data, error } = await supabase
      .from('event_registrations')
      .delete()
      .eq('event_id', eventId)
      .eq('user_id', user.id)
      .select('id');

    if (error) {
      console.error('[events] cancelRegistration', error.message);
      return 'error';
    }
    if (!data || data.length === 0) return 'not-cancellable';
    return 'cancelled';
  } catch (err) {
    console.error('[events] cancelRegistration', err);
    return 'error';
  }
}

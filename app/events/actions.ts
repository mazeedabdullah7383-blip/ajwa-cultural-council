'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cancelRegistration, registerForEvent, type ActionCode } from '../../lib/content/events';
import { isUuid } from '../../lib/content/shared';

function readEventId(formData: FormData): string | null {
  const value = formData.get('eventId');
  return typeof value === 'string' && isUuid(value) ? value : null;
}

// نسمح بالعودة إلى صفحتين معروفتين فقط، لمنع إعادة توجيه إلى مواقع خارجية
function safeReturnTo(value: FormDataEntryValue | null, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  if (value === '/account/events') return value;
  if (/^\/events\/[0-9a-f-]{36}$/i.test(value)) return value;
  return fallback;
}

function refresh(eventId: string) {
  revalidatePath(`/events/${eventId}`);
  revalidatePath('/events');
  revalidatePath('/account/events');
}

export async function registerAction(formData: FormData) {
  const eventId = readEventId(formData);
  if (!eventId) {
    redirect('/events');
  }

  const code: ActionCode = await registerForEvent(eventId);
  if (code === 'unauthenticated') {
    redirect('/login');
  }

  refresh(eventId);
  redirect(`/events/${eventId}?result=${code}`);
}

export async function cancelAction(formData: FormData) {
  const eventId = readEventId(formData);
  if (!eventId) {
    redirect('/events');
  }

  const returnTo = safeReturnTo(formData.get('returnTo'), `/events/${eventId}`);
  const code: ActionCode = await cancelRegistration(eventId);
  if (code === 'unauthenticated') {
    redirect('/login');
  }

  refresh(eventId);
  redirect(`${returnTo}?result=${code}`);
}

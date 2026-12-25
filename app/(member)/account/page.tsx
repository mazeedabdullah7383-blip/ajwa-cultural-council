import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ROLE_LABELS, isAdminRole } from '../../../lib/auth/permissions';
import { getCurrentProfile } from '../../../lib/auth/roles';
import { createClient } from '../../../lib/supabase/server';

export const metadata = {
  title: 'حسابي',
};

const dateFormatter = new Intl.DateTimeFormat('ar', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Aden',
});

function formatDate(iso: string | undefined) {
  if (!iso) return '—';
  return dateFormatter.format(new Date(iso));
}

function SignOutForm() {
  return (
    <form action="/auth/signout" method="post" className="signout-form">
      <button type="submit" className="btn btn-ghost btn-sm">
        تسجيل الخروج
      </button>
    </form>
  );
}

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const profile = await getCurrentProfile();

  // الحساب موجود في الدخول لكن ملف الصلاحيات لم يُنشأ أو عُطّل
  if (!profile) {
    return (
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">حسابي</p>
          <h1>حسابك غير مكتمل بعد</h1>
          <p>
            تم تسجيل دخولك، لكن ملفك الشخصي لم يُفعَّل بعد. تواصل مع إدارة المجلس لتفعيل حسابك،
            وستظهر بياناتك هنا فور اكتمال التفعيل.
          </p>
          <div style={{ marginTop: 24 }}>
            <SignOutForm />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-hero">
      <div className="container">
        <p className="eyebrow">حسابي</p>
        <h1>أهلاً، {profile.fullName}</h1>
        <p>هذه بياناتك الشخصية وصلاحياتك داخل المنصة.</p>

        <div className="grid cols-2" style={{ marginTop: 32 }}>
          <article className="card">
            <h2 className="card-title">بياناتي</h2>
            <dl className="profile-list">
              <div className="profile-row">
                <dt>الاسم الكامل</dt>
                <dd>{profile.fullName}</dd>
              </div>
              <div className="profile-row">
                <dt>البريد الإلكتروني</dt>
                <dd dir="ltr">{user.email ?? '—'}</dd>
              </div>
              <div className="profile-row">
                <dt>تاريخ الانضمام</dt>
                <dd>{formatDate(user.created_at)}</dd>
              </div>
              <div className="profile-row">
                <dt>حالة الحساب</dt>
                <dd>
                  <span className="badge badge-success">{profile.isActive ? 'فعّال' : 'موقوف'}</span>
                </dd>
              </div>
            </dl>
          </article>

          <article className="card">
            <h2 className="card-title">صلاحياتي</h2>
            <dl className="profile-list">
              <div className="profile-row">
                <dt>الدور الحالي</dt>
                <dd>
                  <span className="badge badge-accent">{ROLE_LABELS[profile.roleId]}</span>
                </dd>
              </div>
            </dl>
            <p className="card-body">
              {isAdminRole(profile.roleId)
                ? 'يمكنك الوصول إلى لوحة الإدارة وفق صلاحيات دورك.'
                : 'الحساب مخصص للمشاركة في فعاليات المجلس ومسابقاته ومتابعة شهاداتك.'}
            </p>
            <p style={{ marginTop: 8 }}>
              <Link href="/account/events" className="back-link">
                فعالياتي والتسجيلات ←
              </Link>
            </p>
            <div className="card-foot">
              {isAdminRole(profile.roleId) ? (
                <Link href="/admin" className="btn btn-primary btn-sm">
                  لوحة الإدارة
                </Link>
              ) : (
                <span />
              )}
              <SignOutForm />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

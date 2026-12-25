import Link from 'next/link';
import { ROLE_LABELS, canSee, sectionsFor } from '../../../lib/auth/permissions';
import { requireAdmin } from '../../../lib/auth/roles';
import { createClient } from '../../../lib/supabase/server';

export const metadata = {
  title: 'لوحة الإدارة',
};

type StatDef = {
  id: string;
  label: string;
  roles: Parameters<typeof canSee>[1];
  value: number | null;
};

export default async function AdminPage() {
  // الحماية الأساسية: إن لم يكن الدور إدارياً يُعاد التوجيه
  const profile = await requireAdmin();
  const supabase = await createClient();

  // الأعداد تمر عبر سياسات RLS، فيرى كل دور ما تسمح له قاعدة البيانات برؤيته فقط
  const [registrations, talents, volunteers, suggestions] = await Promise.all([
    supabase
      .from('event_registrations')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
    supabase.from('talents').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase
      .from('volunteer_applications')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
    supabase.from('suggestions').select('id', { count: 'exact', head: true }).eq('status', 'open'),
  ]);

  const stats: StatDef[] = [
    {
      id: 'registrations',
      label: 'تسجيلات فعاليات بانتظار المراجعة',
      roles: ['events_manager'],
      value: registrations.error ? null : (registrations.count ?? 0),
    },
    {
      id: 'talents',
      label: 'مواهب بانتظار الاعتماد',
      roles: ['talents_manager'],
      value: talents.error ? null : (talents.count ?? 0),
    },
    {
      id: 'volunteers',
      label: 'طلبات تطوع بانتظار الرد',
      roles: ['talents_manager', 'moderator'],
      value: volunteers.error ? null : (volunteers.count ?? 0),
    },
    {
      id: 'suggestions',
      label: 'اقتراحات مفتوحة',
      roles: ['moderator'],
      value: suggestions.error ? null : (suggestions.count ?? 0),
    },
  ];

  const visibleStats = stats.filter((stat) => canSee(profile.roleId, stat.roles));
  const sections = sectionsFor(profile.roleId);

  return (
    <section className="page-hero">
      <div className="container">
        <div className="admin-head">
          <div>
            <p className="eyebrow">لوحة الإدارة</p>
            <h1>مرحباً، {profile.fullName}</h1>
            <p>تظهر لك الأقسام المرتبطة بدورك فقط.</p>
          </div>
          <span className="badge badge-accent">{ROLE_LABELS[profile.roleId]}</span>
        </div>

        {visibleStats.length > 0 ? (
          <div className="stat-grid">
            {visibleStats.map((stat) => (
              <div key={stat.id} className="stat-card">
                <span className="stat-value">{stat.value ?? '—'}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        ) : null}

        <h2 className="admin-section-title">الأقسام</h2>
        {sections.length === 0 ? (
          <div className="empty-state">
            <strong>لا توجد أقسام مرتبطة بدورك حالياً</strong>
            <p>تواصل مع المدير العام إذا كنت تتوقع رؤية أقسام معينة.</p>
          </div>
        ) : (
          <div className="grid cols-3">
            {sections.map((section) => (
              <Link key={section.id} href={section.href} className="card card-interactive">
                <h3 className="card-title">{section.title}</h3>
                <p className="card-body">{section.description}</p>
                <div className="role-chips">
                  {section.roles.map((role) => (
                    <span key={role} className="badge">
                      {ROLE_LABELS[role]}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

import type { RoleId } from './roles';

// أسماء الأدوار بالعربية للعرض
export const ROLE_LABELS: Record<RoleId, string> = {
  visitor: 'زائر',
  member: 'مشارك',
  editor: 'مدير المحتوى',
  events_manager: 'مسؤول الفعاليات',
  competitions_manager: 'مسؤول المسابقات',
  talents_manager: 'مسؤول المواهب',
  moderator: 'مشرف',
  admin: 'المدير العام',
};

export type AdminSection = {
  id: string;
  title: string;
  description: string;
  href: string;
  // الأدوار التي ترى القسم. الدور admin يرى كل الأقسام دائماً
  roles: RoleId[];
};

export const ADMIN_SECTIONS: AdminSection[] = [
  {
    id: 'news',
    title: 'الأخبار والإعلانات',
    description: 'نشر الأخبار وإدارة الإعلانات العاجلة في الواجهة الرئيسية.',
    href: '/admin/news',
    roles: ['editor'],
  },
  {
    id: 'library',
    title: 'المكتبة والمقالات',
    description: 'تصنيفات المكتبة، ونشر المقالات ومراجعتها.',
    href: '/admin/library',
    roles: ['editor'],
  },
  {
    id: 'archive',
    title: 'الأرشيف',
    description: 'رفع عناصر الأرشيف وتحديد ما يُعرض للجمهور.',
    href: '/admin/archive',
    roles: ['editor'],
  },
  {
    id: 'events',
    title: 'الفعاليات والتسجيل',
    description: 'إنشاء الفعاليات، وفتح التسجيل، ومراجعة طلبات المشاركين.',
    href: '/admin/events',
    roles: ['events_manager'],
  },
  {
    id: 'ramadan',
    title: 'المواسم الرمضانية',
    description: 'إدارة مواسم رمضان وطبعاتها وملخصاتها.',
    href: '/admin/ramadan',
    roles: ['competitions_manager'],
  },
  {
    id: 'competitions',
    title: 'المسابقات والتصحيح',
    description: 'بناء الأسئلة، ومتابعة الإجابات، واعتماد النتائج.',
    href: '/admin/competitions',
    roles: ['competitions_manager'],
  },
  {
    id: 'talents',
    title: 'المواهب',
    description: 'مراجعة طلبات عرض المواهب واعتمادها.',
    href: '/admin/talents',
    roles: ['talents_manager'],
  },
  {
    id: 'volunteers',
    title: 'التطوع واللجان',
    description: 'طلبات التطوع، وتوزيع المتطوعين على اللجان.',
    href: '/admin/volunteers',
    roles: ['talents_manager', 'moderator'],
  },
  {
    id: 'suggestions',
    title: 'الاقتراحات والإشعارات',
    description: 'الرد على الاقتراحات، وإرسال الإشعارات للأعضاء.',
    href: '/admin/suggestions',
    roles: ['moderator'],
  },
  {
    id: 'users',
    title: 'المستخدمون والأدوار',
    description: 'تفعيل الحسابات وتعيين الأدوار للأعضاء.',
    href: '/admin/users',
    roles: ['admin'],
  },
  {
    id: 'audit',
    title: 'سجل التدقيق',
    description: 'متابعة كل الإجراءات الإدارية الحساسة.',
    href: '/admin/audit',
    roles: ['admin'],
  },
];

// هل يملك الدور أحد الأدوار المسموح بها؟ الدور admin يملك كل شيء
export function canSee(role: RoleId, allowed: readonly RoleId[]): boolean {
  return role === 'admin' || allowed.includes(role);
}

export function sectionsFor(role: RoleId): AdminSection[] {
  return ADMIN_SECTIONS.filter((section) => canSee(role, section.roles));
}

export function isAdminRole(role: RoleId): boolean {
  return role === 'admin' || canSee(role, ['editor', 'events_manager', 'competitions_manager', 'talents_manager', 'moderator']);
}

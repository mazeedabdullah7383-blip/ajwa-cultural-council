import { redirect } from 'next/navigation';
import { createClient } from '../supabase/server';

// الأدوار الثمانية كما في جدول roles
export const ROLE_IDS = [
  'visitor',
  'member',
  'editor',
  'events_manager',
  'competitions_manager',
  'talents_manager',
  'moderator',
  'admin',
] as const;

export type RoleId = (typeof ROLE_IDS)[number];

// الأدوار التي تُعتبر إدارية، مطابقة لدالة public.is_admin() في SQL
export const ADMIN_ROLES: readonly RoleId[] = [
  'admin',
  'editor',
  'events_manager',
  'competitions_manager',
  'talents_manager',
  'moderator',
];

export type CurrentProfile = {
  id: string;
  fullName: string;
  roleId: RoleId;
  isActive: boolean;
};

export function isRoleId(value: string): value is RoleId {
  return (ROLE_IDS as readonly string[]).includes(value);
}

export function isAdminRole(role: RoleId): boolean {
  return ADMIN_ROLES.includes(role);
}

// يقرأ المستخدم الحالي من الخادم عبر getUser (وليس getSession) للتحقق من الهوية
export async function getCurrentProfile(): Promise<CurrentProfile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role_id, is_active')
    .eq('id', user.id)
    .single();

  if (error || !data || !data.is_active || !isRoleId(data.role_id)) {
    return null;
  }

  return {
    id: data.id,
    fullName: data.full_name,
    roleId: data.role_id,
    isActive: data.is_active,
  };
}

// يستخدم في الصفحات المحمية: يعيد التوجيه إن لم يكن الدور مسموحاً
export async function requireRole(allowed: readonly RoleId[], redirectTo = '/login') {
  const profile = await getCurrentProfile();
  if (!profile || !allowed.includes(profile.roleId)) {
    redirect(redirectTo);
  }
  return profile;
}

export function requireAdmin() {
  return requireRole(ADMIN_ROLES, '/login');
}

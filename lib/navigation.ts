export type NavItem = {
  href: string;
  label: string;
};

// روابط الشريط العلوي (الشاشات الكبيرة)
export const primaryNav: NavItem[] = [
  { href: '/events', label: 'الفعاليات' },
  { href: '/ramadan', label: 'رمضان' },
  { href: '/competitions', label: 'المسابقات' },
  { href: '/talents', label: 'المواهب' },
  { href: '/library', label: 'المكتبة' },
  { href: '/archive', label: 'الأرشيف' },
  { href: '/committees', label: 'اللجان' },
];

// روابط التنقل السفلي (الجوال)
export const bottomNav: NavItem[] = [
  { href: '/', label: 'الرئيسية' },
  { href: '/events', label: 'الفعاليات' },
  { href: '/competitions', label: 'المسابقات' },
  { href: '/library', label: 'المكتبة' },
  { href: '/account', label: 'حسابي' },
];

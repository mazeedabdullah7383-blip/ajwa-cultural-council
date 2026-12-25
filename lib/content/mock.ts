import type { HomeSections } from './home';

// بيانات تجريبية تُعرض فقط عندما لا تكون متغيرات Supabase مضبوطة
export const demoHomeSections: HomeSections = {
  announcements: [
    {
      id: 'demo-a1',
      title: 'فتح باب التسجيل في موسم المسابقات الجديد',
      body: 'تفقّد المسابقات المفتوحة وشارك قبل انتهاء المهلة.',
    },
  ],
  events: [
    {
      id: 'demo-e1',
      title: 'أمسية الشعر الفصيح',
      category: 'شعر',
      starts_at: '2027-01-10T16:00:00Z',
      location: 'قاعة المجلس الرئيسية',
      registration_open: true,
    },
    {
      id: 'demo-e2',
      title: 'ملتقى القصة القصيرة',
      category: 'أدب',
      starts_at: '2027-01-24T17:30:00Z',
      location: 'مقر المجلس، الدور الثاني',
      registration_open: true,
    },
    {
      id: 'demo-e3',
      title: 'ورشة الخط العربي للمبتدئين',
      category: 'فنون',
      starts_at: '2027-02-06T15:00:00Z',
      location: 'قاعة الفنون',
      registration_open: false,
    },
  ],
  competitions: [
    { id: 'demo-c1', title: 'مسابقة القصيدة الوطنية', category: 'شعر', status: 'open' },
    { id: 'demo-c2', title: 'مسابقة التصوير الفوتوغرافي', category: 'فنون بصرية', status: 'open' },
    { id: 'demo-c3', title: 'مسابقة المعرفة الثقافية', category: 'ثقافة عامة', status: 'upcoming' },
  ],
  articles: [
    {
      id: 'demo-l1',
      title: 'الخط العربي: من الكوفي إلى الثلث',
      content: 'رحلة مختصرة عبر أشهر الأقلام العربية وسماتها الجمالية.',
      created_at: '2026-11-02T10:00:00Z',
    },
    {
      id: 'demo-l2',
      title: 'أدب المدن الساحلية',
      content: 'قراءة في الذاكرة الأدبية للموانئ وأثرها في الشعر والسرد.',
      created_at: '2026-10-15T10:00:00Z',
    },
    {
      id: 'demo-l3',
      title: 'المسرح المجتمعي وصناعة الحوار',
      content: 'كيف يسهم المسرح في بناء الحوار داخل الأحياء والمدارس.',
      created_at: '2026-09-20T10:00:00Z',
    },
  ],
  archive: [
    { id: 'demo-r1', title: 'ليالي رمضان الثقافية', item_type: 'موسم', year_label: '2025' },
    { id: 'demo-r2', title: 'معرض الفنون المحلية', item_type: 'معرض', year_label: '2025' },
    { id: 'demo-r3', title: 'ملتقى الكتّاب الشباب', item_type: 'فعالية', year_label: '2024' },
    { id: 'demo-r4', title: 'أمسيات الإنشاد', item_type: 'فعالية', year_label: '2024' },
  ],
  talents: [
    {
      id: 'demo-t1',
      title: 'لوحات من البيئة الساحلية',
      category: 'تشكيل',
      bio: 'مجموعة لوحات تستلهم تفاصيل الميناء والبحر.',
    },
    {
      id: 'demo-t2',
      title: 'أصوات من الحي القديم',
      category: 'موسيقى',
      bio: 'تسجيلات إنشادية تحتفي بالتراث الشفهي المحلي.',
    },
    {
      id: 'demo-t3',
      title: 'قصص قصيرة للناشئة',
      category: 'أدب',
      bio: 'نصوص قصيرة موجهة للقراء من عمر عشر سنوات.',
    },
  ],
};

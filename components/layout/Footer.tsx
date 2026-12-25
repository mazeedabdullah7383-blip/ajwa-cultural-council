import Link from 'next/link';
import { primaryNav } from '../../lib/navigation';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="brand-mark" aria-hidden="true">
            أ
          </span>
          <div>
            <p className="footer-title">مجلس أجوة الثقافي</p>
            <p className="footer-text">
              منصة ثقافية تجمع المبدعين والفعاليات والمسابقات والأرشيف في مكان واحد، بهوية عربية أصيلة
              وتجربة حديثة.
            </p>
          </div>
        </div>

        <nav aria-label="استكشف المنصة">
          <p className="footer-heading">استكشف</p>
          <ul>
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="الحساب والخدمات">
          <p className="footer-heading">الحساب والخدمات</p>
          <ul>
            <li>
              <Link href="/login">تسجيل الدخول</Link>
            </li>
            <li>
              <Link href="/account">حسابي</Link>
            </li>
            <li>
              <Link href="/certificates/verify">التحقق من شهادة</Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="container footer-bottom">
        <p>© {year} مجلس أجوة الثقافي. جميع الحقوق محفوظة.</p>
      </div>
    </footer>
  );
}

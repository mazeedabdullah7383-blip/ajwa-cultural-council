'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { primaryNav } from '../../lib/navigation';
import ThemeToggle from './ThemeToggle';

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="brand" aria-label="مجلس أجوة الثقافي - الصفحة الرئيسية">
          <span className="brand-mark" aria-hidden="true">
            أ
          </span>
          <span className="brand-text">
            <span className="brand-name">مجلس أجوة الثقافي</span>
            <span className="brand-sub">Ajwa Cultural Council</span>
          </span>
        </Link>

        <nav className="navbar-links" aria-label="التنقل الرئيسي">
          {primaryNav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? 'navbar-link is-active' : 'navbar-link'}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="navbar-actions">
          <ThemeToggle />
          <Link href="/login" className="btn btn-primary btn-sm">
            تسجيل الدخول
          </Link>
        </div>
      </div>
    </header>
  );
}

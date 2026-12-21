import Link from 'next/link';

const sections = [
  { href: '/events', title: 'Events' },
  { href: '/ramadan', title: 'Ramadan' },
  { href: '/competitions', title: 'Competitions' },
  { href: '/talents', title: 'Talents' },
  { href: '/library', title: 'Library' },
  { href: '/archive', title: 'Archive' },
  { href: '/account', title: 'Account' },
  { href: '/admin', title: 'Admin' },
];

export default function HomePage() {
  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: 24 }}>
      <h1>Ajwa Cultural Council</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2|1, 0|)', gap: 12 }}>
        {sections.map((s) => (
          <Link key={s.href} href={s.href}>{s.title}</Link>
        ))}
      </div>
    </main>
  );
}

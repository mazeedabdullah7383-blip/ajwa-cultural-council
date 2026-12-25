import { redirect } from 'next/navigation';
import LoginForm from '../../components/auth/LoginForm';
import { createClient } from '../../lib/supabase/server';

export const metadata = {
  title: 'تسجيل الدخول',
};

type Props = {
  searchParams: Promise<{ error?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const { error } = await searchParams;

  let signedIn = false;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    signedIn = Boolean(user);
  } catch {
    // إن لم تكن Supabase مضبوطة بعد نعرض صفحة الدخول بشكل طبيعي
    signedIn = false;
  }

  if (signedIn) {
    redirect('/account');
  }

  return (
    <section className="auth-page">
      <div className="auth-card rise">
        <div>
          <h1>تسجيل الدخول</h1>
          <p>ادخل إلى حسابك في مجلس أجوة الثقافي لمتابعة فعالياتك ومشاركاتك وشهاداتك.</p>
        </div>
        <LoginForm initialError={error} />
      </div>
    </section>
  );
}

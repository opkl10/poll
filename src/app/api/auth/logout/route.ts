import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { clearAuthCookie } from '@/lib/auth';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const cookieOptions = clearAuthCookie();
    cookieStore.set(cookieOptions.name, cookieOptions.value, cookieOptions);

    return NextResponse.json({ message: 'התנתקת בהצלחה' });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'אירעה שגיאה בהתנתקות' },
      { status: 500 }
    );
  }
}

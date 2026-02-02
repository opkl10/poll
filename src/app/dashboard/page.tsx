'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Syllabus, Article, StudyPlan, DegreeProgram } from '@/types';

interface DashboardStats {
  syllabi: number;
  articles: number;
  studyPlans: number;
  degrees: number;
}

export default function DashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({
    syllabi: 0,
    articles: 0,
    studyPlans: 0,
    degrees: 0,
  });
  const [recentSyllabi, setRecentSyllabi] = useState<Syllabus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const [syllabiRes, articlesRes, plansRes, degreesRes] = await Promise.all([
        fetch('/api/syllabi'),
        fetch('/api/articles'),
        fetch('/api/study-plans'),
        fetch('/api/degrees'),
      ]);

      const [syllabiData, articlesData, plansData, degreesData] = await Promise.all([
        syllabiRes.json(),
        articlesRes.json(),
        plansRes.json(),
        degreesRes.json(),
      ]);

      setStats({
        syllabi: syllabiData.syllabi?.length || 0,
        articles: articlesData.articles?.length || 0,
        studyPlans: plansData.studyPlans?.length || 0,
        degrees: degreesData.degreePrograms?.length || 0,
      });

      setRecentSyllabi(syllabiData.syllabi?.slice(0, 3) || []);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="טוען..." />
      </div>
    );
  }

  const statCards = [
    {
      title: 'סילבוסים',
      value: stats.syllabi,
      href: '/syllabi',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: 'blue',
    },
    {
      title: 'מאמרים',
      value: stats.articles,
      href: '/articles',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        </svg>
      ),
      color: 'green',
    },
    {
      title: 'תוכניות לימודים',
      value: stats.studyPlans,
      href: '/study-plans',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
      color: 'purple',
    },
    {
      title: 'תוארים',
      value: stats.degrees,
      href: '/degrees',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      ),
      color: 'orange',
    },
  ];

  const colorClasses: Record<string, { bg: string; text: string; iconBg: string }> = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', iconBg: 'bg-blue-100' },
    green: { bg: 'bg-green-50', text: 'text-green-600', iconBg: 'bg-green-100' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', iconBg: 'bg-purple-100' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', iconBg: 'bg-orange-100' },
  };

  return (
    <div className="min-h-screen">
      <Navbar user={user} onLogout={logout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            שלום, {user.firstName}!
          </h1>
          <p className="text-gray-600 mt-1">
            ברוכים הבאים למערכת הלמידה שלך
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat) => (
            <Link
              key={stat.href}
              href={stat.href}
              className={`card-hover ${colorClasses[stat.color].bg}`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${colorClasses[stat.color].iconBg}`}>
                  <div className={colorClasses[stat.color].text}>{stat.icon}</div>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">פעולות מהירות</h2>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/syllabi?new=true"
                className="flex items-center gap-3 p-3 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
              >
                <div className="p-2 bg-blue-100 rounded-lg">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <span className="font-medium text-gray-900">העלה סילבוס</span>
              </Link>
              <Link
                href="/articles?new=true"
                className="flex items-center gap-3 p-3 bg-green-50 hover:bg-green-100 rounded-xl transition-colors"
              >
                <div className="p-2 bg-green-100 rounded-lg">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <span className="font-medium text-gray-900">הוסף מאמר</span>
              </Link>
              <Link
                href="/degrees?new=true"
                className="flex items-center gap-3 p-3 bg-orange-50 hover:bg-orange-100 rounded-xl transition-colors"
              >
                <div className="p-2 bg-orange-100 rounded-lg">
                  <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <span className="font-medium text-gray-900">צור תואר חדש</span>
              </Link>
              <Link
                href="/study-plans"
                className="flex items-center gap-3 p-3 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors"
              >
                <div className="p-2 bg-purple-100 rounded-lg">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <span className="font-medium text-gray-900">תוכניות לימודים</span>
              </Link>
            </div>
          </div>

          {/* Recent Syllabi */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">סילבוסים אחרונים</h2>
              <Link href="/syllabi" className="text-sm text-blue-600 hover:underline">
                צפה בכל
              </Link>
            </div>
            {loading ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner size="sm" />
              </div>
            ) : recentSyllabi.length > 0 ? (
              <div className="space-y-3">
                {recentSyllabi.map((syllabus) => (
                  <Link
                    key={syllabus.id}
                    href={`/syllabi/${syllabus.id}`}
                    className="block p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <p className="font-medium text-gray-900 truncate">{syllabus.title}</p>
                    <p className="text-sm text-gray-500">
                      {JSON.parse(syllabus.topics || '[]').length} נושאים
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>עדיין אין סילבוסים</p>
                <Link href="/syllabi?new=true" className="text-blue-600 hover:underline text-sm">
                  העלה את הסילבוס הראשון שלך
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* How it works */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">איך המערכת עובדת?</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="font-medium text-gray-900 mb-1">העלה סילבוס</h3>
              <p className="text-sm text-gray-500">העלה את הסילבוס שלך בפורמט PDF או טקסט</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-green-600">2</span>
              </div>
              <h3 className="font-medium text-gray-900 mb-1">ניתוח אוטומטי</h3>
              <p className="text-sm text-gray-500">המערכת מנתחת ומזהה נושאים ומילות מפתח</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-purple-600">3</span>
              </div>
              <h3 className="font-medium text-gray-900 mb-1">מציאת מאמרים</h3>
              <p className="text-sm text-gray-500">קבל המלצות למאמרים אקדמיים רלוונטיים</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-orange-600">4</span>
              </div>
              <h3 className="font-medium text-gray-900 mb-1">תוכנית לימודים</h3>
              <p className="text-sm text-gray-500">צור סדר לימודי מאורגן לפי שבועות</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

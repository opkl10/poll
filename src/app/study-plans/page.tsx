'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import { StudyPlan } from '@/types';

export default function StudyPlansPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  const [studyPlans, setStudyPlans] = useState<StudyPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchStudyPlans();
    }
  }, [user]);

  const fetchStudyPlans = async () => {
    try {
      const response = await fetch('/api/study-plans');
      const data = await response.json();
      setStudyPlans(data.studyPlans || []);
    } catch (error) {
      console.error('Failed to fetch study plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('האם אתה בטוח שברצונך למחוק את תוכנית הלימודים?')) return;

    try {
      const response = await fetch(`/api/study-plans/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setStudyPlans((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="טוען..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar user={user} onLogout={logout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">תוכניות לימודים</h1>
            <p className="text-gray-600">נהל את תוכניות הלימודים שלך</p>
          </div>
          <Link href="/syllabi" className="btn-primary flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            צור תוכנית חדשה
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" text="טוען תוכניות לימודים..." />
          </div>
        ) : studyPlans.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {studyPlans.map((plan) => {
              const completedItems = plan.items?.filter((item) => item.isCompleted).length || 0;
              const totalItems = plan.items?.length || 0;
              const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

              return (
                <div key={plan.id} className="card-hover">
                  <div className="flex items-start justify-between mb-3">
                    <Link href={`/study-plans/${plan.id}`} className="flex-1">
                      <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-2">
                        {plan.title}
                      </h3>
                    </Link>
                    <button
                      onClick={() => handleDelete(plan.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  {plan.description && (
                    <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                      {plan.description}
                    </p>
                  )}

                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2 py-0.5 text-xs bg-purple-50 text-purple-700 rounded-full">
                      {plan.weeksDuration} שבועות
                    </span>
                    {plan.syllabus && (
                      <span className="px-2 py-0.5 text-xs bg-blue-50 text-blue-700 rounded-full truncate max-w-[150px]">
                        {plan.syllabus.title}
                      </span>
                    )}
                  </div>

                  {/* Progress bar */}
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">התקדמות</span>
                      <span className="font-medium text-gray-900">{Math.round(progress)}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{completedItems} / {totalItems} משימות</span>
                    <span>{new Date(plan.createdAt).toLocaleDateString('he-IL')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">אין תוכניות לימודים עדיין</h3>
            <p className="text-gray-500 mb-4">צור תוכנית לימודים מסילבוס קיים</p>
            <Link href="/syllabi" className="btn-primary">
              לך לסילבוסים
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

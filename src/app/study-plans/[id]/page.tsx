'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import { StudyPlan, StudyPlanItem } from '@/types';

export default function StudyPlanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && id) {
      fetchStudyPlan();
    }
  }, [user, id]);

  const fetchStudyPlan = async () => {
    try {
      const response = await fetch(`/api/study-plans/${id}`);
      if (!response.ok) {
        router.push('/study-plans');
        return;
      }
      const data = await response.json();
      setStudyPlan(data.studyPlan);
    } catch (error) {
      console.error('Failed to fetch study plan:', error);
      router.push('/study-plans');
    } finally {
      setLoading(false);
    }
  };

  const toggleItemComplete = async (itemId: string, isCompleted: boolean) => {
    try {
      const response = await fetch(`/api/study-plans/items/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted: !isCompleted }),
      });

      if (response.ok) {
        setStudyPlan((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            items: prev.items?.map((item) =>
              item.id === itemId ? { ...item, isCompleted: !isCompleted } : item
            ),
          };
        });
      }
    } catch (error) {
      console.error('Toggle complete error:', error);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="טוען..." />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar user={user} onLogout={logout} />
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" text="טוען תוכנית לימודים..." />
        </div>
      </div>
    );
  }

  if (!studyPlan) {
    return null;
  }

  // Group items by week
  const itemsByWeek: Record<number, StudyPlanItem[]> = {};
  studyPlan.items?.forEach((item) => {
    if (!itemsByWeek[item.weekNumber]) {
      itemsByWeek[item.weekNumber] = [];
    }
    itemsByWeek[item.weekNumber].push(item);
  });

  const completedItems = studyPlan.items?.filter((item) => item.isCompleted).length || 0;
  const totalItems = studyPlan.items?.length || 0;
  const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  return (
    <div className="min-h-screen">
      <Navbar user={user} onLogout={logout} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/study-plans" className="hover:text-blue-600">תוכניות לימודים</Link>
          <span>/</span>
          <span className="text-gray-900">{studyPlan.title}</span>
        </nav>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{studyPlan.title}</h1>
          {studyPlan.description && (
            <p className="text-gray-600 mb-4">{studyPlan.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-4 mb-4">
            <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">
              {studyPlan.weeksDuration} שבועות
            </span>
            {studyPlan.syllabus && (
              <Link
                href={`/syllabi/${studyPlan.syllabus.id}`}
                className="text-sm text-blue-600 hover:underline"
              >
                סילבוס: {studyPlan.syllabus.title}
              </Link>
            )}
          </div>

          {/* Overall Progress */}
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-gray-900">התקדמות כללית</span>
              <span className="text-lg font-bold text-gray-900">{Math.round(progress)}%</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {completedItems} מתוך {totalItems} משימות הושלמו
            </p>
          </div>
        </div>

        {/* Weekly Schedule */}
        <div className="space-y-6">
          {Object.entries(itemsByWeek)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([weekNum, items]) => {
              const weekCompleted = items.filter((i) => i.isCompleted).length;
              const weekTotal = items.length;
              const weekProgress = weekTotal > 0 ? (weekCompleted / weekTotal) * 100 : 0;

              return (
                <div key={weekNum} className="card">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                          weekProgress === 100
                            ? 'bg-green-100 text-green-700'
                            : weekProgress > 0
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {weekNum}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">שבוע {weekNum}</h3>
                        <p className="text-sm text-gray-500">
                          {weekCompleted} / {weekTotal} משימות
                        </p>
                      </div>
                    </div>
                    {weekProgress === 100 && (
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                        הושלם
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    {items
                      .sort((a, b) => a.order - b.order)
                      .map((item) => (
                        <div
                          key={item.id}
                          className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                            item.isCompleted ? 'bg-green-50' : 'bg-gray-50 hover:bg-gray-100'
                          }`}
                        >
                          <button
                            onClick={() => toggleItemComplete(item.id, item.isCompleted)}
                            className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                              item.isCompleted
                                ? 'bg-green-500 border-green-500 text-white'
                                : 'border-gray-300 hover:border-blue-500'
                            }`}
                          >
                            {item.isCompleted && (
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`font-medium ${
                                item.isCompleted ? 'text-gray-500 line-through' : 'text-gray-900'
                              }`}
                            >
                              {item.title}
                            </p>
                            {item.description && (
                              <p className="text-sm text-gray-500 mt-1">{item.description}</p>
                            )}
                            {item.article && (
                              <a
                                href={item.article.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline mt-2"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                קרא מאמר
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              );
            })}
        </div>

        {Object.keys(itemsByWeek).length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500">אין משימות בתוכנית זו</p>
          </div>
        )}
      </main>
    </div>
  );
}

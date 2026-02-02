import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Get all study plans for the authenticated user
export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const studyPlans = await prisma.studyPlan.findMany({
      where: {
        syllabus: {
          userId: user.id,
        },
      },
      include: {
        syllabus: {
          select: {
            id: true,
            title: true,
            degreeProgram: true,
          },
        },
        items: {
          include: {
            article: true,
          },
          orderBy: [{ weekNumber: 'asc' }, { order: 'asc' }],
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ studyPlans });
  } catch (error) {
    console.error('Get study plans error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

// Create a new study plan for a syllabus
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const body = await request.json();
    const { syllabusId, title, description, weeksDuration } = body;

    if (!syllabusId || !title) {
      return NextResponse.json(
        { error: 'נדרש מזהה סילבוס וכותרת' },
        { status: 400 }
      );
    }

    // Verify syllabus ownership
    const syllabus = await prisma.syllabus.findUnique({
      where: { id: syllabusId, userId: user.id },
      include: {
        articles: {
          include: {
            article: true,
          },
          orderBy: { relevance: 'desc' },
        },
      },
    });

    if (!syllabus) {
      return NextResponse.json({ error: 'סילבוס לא נמצא' }, { status: 404 });
    }

    // Check if study plan already exists for this syllabus
    const existingPlan = await prisma.studyPlan.findUnique({
      where: { syllabusId },
    });

    if (existingPlan) {
      return NextResponse.json(
        { error: 'כבר קיימת תוכנית לימודים לסילבוס זה' },
        { status: 400 }
      );
    }

    // Parse topics from syllabus
    const topics: string[] = JSON.parse(syllabus.topics || '[]');
    const weeks = weeksDuration || 12;

    // Create study plan
    const studyPlan = await prisma.studyPlan.create({
      data: {
        title,
        description,
        weeksDuration: weeks,
        syllabusId,
      },
    });

    // Generate study plan items based on topics and articles
    const itemsPerWeek = Math.ceil(topics.length / weeks);
    const studyPlanItems = [];

    for (let week = 1; week <= weeks; week++) {
      const startIndex = (week - 1) * itemsPerWeek;
      const weekTopics = topics.slice(startIndex, startIndex + itemsPerWeek);

      // Add topic items
      for (let i = 0; i < weekTopics.length; i++) {
        studyPlanItems.push({
          weekNumber: week,
          title: weekTopics[i],
          description: `נושא לימוד: ${weekTopics[i]}`,
          order: i,
          studyPlanId: studyPlan.id,
        });
      }

      // Add relevant articles for this week's topics
      const relevantArticles = syllabus.articles
        .filter(sa => {
          const matchedTopics: string[] = JSON.parse(sa.matchedTopics || '[]');
          return weekTopics.some(t => matchedTopics.includes(t));
        })
        .slice(0, 2);

      for (let j = 0; j < relevantArticles.length; j++) {
        studyPlanItems.push({
          weekNumber: week,
          title: `קריאת מאמר: ${relevantArticles[j].article.title.substring(0, 50)}...`,
          description: `מאמר רלוונטי לנושאים של השבוע`,
          order: weekTopics.length + j,
          articleId: relevantArticles[j].articleId,
          studyPlanId: studyPlan.id,
        });
      }
    }

    // Create all study plan items
    if (studyPlanItems.length > 0) {
      await prisma.studyPlanItem.createMany({
        data: studyPlanItems,
      });
    }

    // Fetch complete study plan
    const completePlan = await prisma.studyPlan.findUnique({
      where: { id: studyPlan.id },
      include: {
        syllabus: {
          select: {
            id: true,
            title: true,
          },
        },
        items: {
          include: {
            article: true,
          },
          orderBy: [{ weekNumber: 'asc' }, { order: 'asc' }],
        },
      },
    });

    return NextResponse.json({
      message: 'תוכנית הלימודים נוצרה בהצלחה',
      studyPlan: completePlan,
    });
  } catch (error) {
    console.error('Create study plan error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה ביצירת תוכנית הלימודים' }, { status: 500 });
  }
}

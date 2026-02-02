import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Add a new item to a study plan
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { weekNumber, title, description, articleId, order } = body;

    if (!weekNumber || !title) {
      return NextResponse.json(
        { error: 'נדרש מספר שבוע וכותרת' },
        { status: 400 }
      );
    }

    // Verify ownership through syllabus
    const studyPlan = await prisma.studyPlan.findFirst({
      where: {
        id,
        syllabus: {
          userId: user.id,
        },
      },
    });

    if (!studyPlan) {
      return NextResponse.json({ error: 'תוכנית לימודים לא נמצאה' }, { status: 404 });
    }

    // Get the max order for this week
    const maxOrder = await prisma.studyPlanItem.aggregate({
      where: {
        studyPlanId: id,
        weekNumber,
      },
      _max: {
        order: true,
      },
    });

    const item = await prisma.studyPlanItem.create({
      data: {
        weekNumber,
        title,
        description,
        order: order ?? (maxOrder._max.order ?? -1) + 1,
        articleId,
        studyPlanId: id,
      },
      include: {
        article: true,
      },
    });

    return NextResponse.json({
      message: 'הפריט נוסף בהצלחה',
      item,
    });
  } catch (error) {
    console.error('Add study plan item error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

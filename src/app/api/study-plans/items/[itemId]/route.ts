import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Update a study plan item
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const { itemId } = await params;
    const body = await request.json();
    const { weekNumber, title, description, order, isCompleted, articleId } = body;

    // Verify ownership through study plan and syllabus
    const existing = await prisma.studyPlanItem.findFirst({
      where: {
        id: itemId,
        studyPlan: {
          syllabus: {
            userId: user.id,
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'פריט לא נמצא' }, { status: 404 });
    }

    const item = await prisma.studyPlanItem.update({
      where: { id: itemId },
      data: {
        ...(weekNumber !== undefined && { weekNumber }),
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(order !== undefined && { order }),
        ...(isCompleted !== undefined && { isCompleted }),
        ...(articleId !== undefined && { articleId }),
      },
      include: {
        article: true,
      },
    });

    return NextResponse.json({ item });
  } catch (error) {
    console.error('Update study plan item error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

// Delete a study plan item
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const { itemId } = await params;

    // Verify ownership through study plan and syllabus
    const existing = await prisma.studyPlanItem.findFirst({
      where: {
        id: itemId,
        studyPlan: {
          syllabus: {
            userId: user.id,
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'פריט לא נמצא' }, { status: 404 });
    }

    await prisma.studyPlanItem.delete({
      where: { id: itemId },
    });

    return NextResponse.json({ message: 'הפריט נמחק בהצלחה' });
  } catch (error) {
    console.error('Delete study plan item error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

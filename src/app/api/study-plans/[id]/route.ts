import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Get a single study plan
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const { id } = await params;

    const studyPlan = await prisma.studyPlan.findFirst({
      where: {
        id,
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
    });

    if (!studyPlan) {
      return NextResponse.json({ error: 'תוכנית לימודים לא נמצאה' }, { status: 404 });
    }

    return NextResponse.json({ studyPlan });
  } catch (error) {
    console.error('Get study plan error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

// Update a study plan
export async function PATCH(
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
    const { title, description, weeksDuration } = body;

    // Verify ownership through syllabus
    const existing = await prisma.studyPlan.findFirst({
      where: {
        id,
        syllabus: {
          userId: user.id,
        },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'תוכנית לימודים לא נמצאה' }, { status: 404 });
    }

    const studyPlan = await prisma.studyPlan.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(weeksDuration && { weeksDuration }),
      },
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

    return NextResponse.json({ studyPlan });
  } catch (error) {
    console.error('Update study plan error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

// Delete a study plan
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const { id } = await params;

    // Verify ownership through syllabus
    const existing = await prisma.studyPlan.findFirst({
      where: {
        id,
        syllabus: {
          userId: user.id,
        },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'תוכנית לימודים לא נמצאה' }, { status: 404 });
    }

    await prisma.studyPlan.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'תוכנית הלימודים נמחקה בהצלחה' });
  } catch (error) {
    console.error('Delete study plan error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

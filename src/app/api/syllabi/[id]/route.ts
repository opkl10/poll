import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Get a single syllabus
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

    const syllabus = await prisma.syllabus.findUnique({
      where: { id, userId: user.id },
      include: {
        articles: {
          include: {
            article: true,
          },
          orderBy: { relevance: 'desc' },
        },
        degreeProgram: true,
        studyPlan: {
          include: {
            items: {
              include: {
                article: true,
              },
              orderBy: [{ weekNumber: 'asc' }, { order: 'asc' }],
            },
          },
        },
      },
    });

    if (!syllabus) {
      return NextResponse.json({ error: 'סילבוס לא נמצא' }, { status: 404 });
    }

    return NextResponse.json({ syllabus });
  } catch (error) {
    console.error('Get syllabus error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

// Update a syllabus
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
    const { title, description, degreeProgramId } = body;

    // Verify ownership
    const existing = await prisma.syllabus.findUnique({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'סילבוס לא נמצא' }, { status: 404 });
    }

    const syllabus = await prisma.syllabus.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(degreeProgramId !== undefined && { degreeProgramId }),
      },
      include: {
        articles: {
          include: {
            article: true,
          },
        },
        degreeProgram: true,
      },
    });

    return NextResponse.json({ syllabus });
  } catch (error) {
    console.error('Update syllabus error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

// Delete a syllabus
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

    // Verify ownership
    const existing = await prisma.syllabus.findUnique({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'סילבוס לא נמצא' }, { status: 404 });
    }

    await prisma.syllabus.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'הסילבוס נמחק בהצלחה' });
  } catch (error) {
    console.error('Delete syllabus error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

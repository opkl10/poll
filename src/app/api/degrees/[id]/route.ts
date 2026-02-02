import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Get a single degree program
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

    const degreeProgram = await prisma.degreeProgram.findUnique({
      where: { id, userId: user.id },
      include: {
        syllabi: {
          include: {
            articles: {
              include: {
                article: true,
              },
              orderBy: { relevance: 'desc' },
            },
            studyPlan: {
              include: {
                items: {
                  orderBy: [{ weekNumber: 'asc' }, { order: 'asc' }],
                },
              },
            },
          },
        },
      },
    });

    if (!degreeProgram) {
      return NextResponse.json({ error: 'תוכנית תואר לא נמצאה' }, { status: 404 });
    }

    return NextResponse.json({ degreeProgram });
  } catch (error) {
    console.error('Get degree program error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

// Update a degree program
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
    const { name, description, field, level } = body;

    // Verify ownership
    const existing = await prisma.degreeProgram.findUnique({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'תוכנית תואר לא נמצאה' }, { status: 404 });
    }

    const degreeProgram = await prisma.degreeProgram.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(field && { field }),
        ...(level && { level }),
      },
    });

    return NextResponse.json({ degreeProgram });
  } catch (error) {
    console.error('Update degree program error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

// Delete a degree program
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
    const existing = await prisma.degreeProgram.findUnique({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'תוכנית תואר לא נמצאה' }, { status: 404 });
    }

    await prisma.degreeProgram.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'תוכנית התואר נמחקה בהצלחה' });
  } catch (error) {
    console.error('Delete degree program error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

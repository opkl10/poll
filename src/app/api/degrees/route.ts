import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Get all degree programs for the authenticated user
export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const degreePrograms = await prisma.degreeProgram.findMany({
      where: { userId: user.id },
      include: {
        syllabi: {
          select: {
            id: true,
            title: true,
            studyPlan: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ degreePrograms });
  } catch (error) {
    console.error('Get degree programs error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה' }, { status: 500 });
  }
}

// Create a new degree program
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, field, level } = body;

    if (!name || !field || !level) {
      return NextResponse.json(
        { error: 'שם, תחום ורמה הם שדות חובה' },
        { status: 400 }
      );
    }

    const degreeProgram = await prisma.degreeProgram.create({
      data: {
        name,
        description,
        field,
        level,
        userId: user.id,
      },
    });

    return NextResponse.json({
      message: 'תוכנית התואר נוצרה בהצלחה',
      degreeProgram,
    });
  } catch (error) {
    console.error('Create degree program error:', error);
    return NextResponse.json({ error: 'אירעה שגיאה ביצירת תוכנית התואר' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/db';
import { authOptions } from '@/lib/auth';
import { incidentActionSchema } from '@/lib/validations';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = incidentActionSchema.parse(body);

    const userId = (session.user as any).id;

    // Check if incident exists
    const incident = await prisma.incident.findUnique({
      where: { id: params.id },
    });

    if (!incident) {
      return NextResponse.json(
        { error: 'Incident not found' },
        { status: 404 }
      );
    }

    let newStatus = incident.status;
    let auditAction: 'ACKNOWLEDGED' | 'ASSIGNED' | 'RESOLVED';

    switch (validatedData.action) {
      case 'acknowledge':
        newStatus = 'acknowledged';
        auditAction = 'ACKNOWLEDGED';
        break;
      case 'assign':
        newStatus = 'assigned';
        auditAction = 'ASSIGNED';
        break;
      case 'resolve':
        newStatus = 'resolved';
        auditAction = 'RESOLVED';
        break;
    }

    // Update incident and create audit log
    const updatedIncident = await prisma.incident.update({
      where: { id: params.id },
      data: {
        status: newStatus,
        auditLogs: {
          create: {
            actorUserId: userId,
            action: auditAction,
            note: validatedData.note || null,
          },
        },
      },
      include: {
        reports: true,
        auditLogs: {
          include: {
            actor: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    return NextResponse.json({
      incident: updatedIncident,
      message: `Incident ${validatedData.action}d successfully`,
    });
  } catch (error) {
    console.error('Error performing action:', error);
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to perform action' },
      { status: 500 }
    );
  }
}

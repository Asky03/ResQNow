import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createIncidentSchema, incidentFiltersSchema } from '@/lib/validations';
import { findNearbyIncidents } from '@/lib/geo';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createIncidentSchema.parse(body);

    // Check for nearby incidents (deduplication)
    const nearbyIncidents = await findNearbyIncidents(
      prisma,
      validatedData.lat,
      validatedData.lng,
      300, // 300 meters
      30 // 30 minutes
    );

    // If nearby incident found, merge the report
    if (nearbyIncidents.length > 0) {
      const existingIncident = nearbyIncidents[0];

      // Increment report count
      const updatedIncident = await prisma.incident.update({
        where: { id: existingIncident.id },
        data: {
          reportCount: {
            increment: 1,
          },
          reports: {
            create: {
              reporterNote: validatedData.reporterNote || null,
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
          },
        },
      });

      return NextResponse.json({
        incident: updatedIncident,
        merged: true,
        message: 'Report added to existing incident',
      });
    }

    // Create new incident
    const incident = await prisma.incident.create({
      data: {
        title: validatedData.title,
        description: validatedData.description,
        type: validatedData.type,
        severity: validatedData.severity,
        lat: validatedData.lat,
        lng: validatedData.lng,
        addressText: validatedData.addressText || null,
        reports: validatedData.reporterNote
          ? {
              create: {
                reporterNote: validatedData.reporterNote,
              },
            }
          : undefined,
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
        },
      },
    });

    return NextResponse.json({
      incident,
      merged: false,
      message: 'Incident created successfully',
    });
  } catch (error) {
    console.error('Error creating incident:', error);
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create incident' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filters = incidentFiltersSchema.parse({
      type: searchParams.get('type') || undefined,
      severity: searchParams.get('severity') || undefined,
      status: searchParams.get('status') || undefined,
    });

    const incidents = await prisma.incident.findMany({
      where: {
        ...(filters.type && { type: filters.type }),
        ...(filters.severity && { severity: filters.severity }),
        ...(filters.status && { status: filters.status }),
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
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ incidents });
  } catch (error) {
    console.error('Error fetching incidents:', error);
    return NextResponse.json(
      { error: 'Failed to fetch incidents' },
      { status: 500 }
    );
  }
}

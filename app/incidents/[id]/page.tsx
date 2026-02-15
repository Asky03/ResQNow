import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

export default async function IncidentDetailPage({ params }: { params: { id: string } }) {
  const incident = await prisma.incident.findUnique({
    where: { id: params.id },
    include: {
      reports: {
        orderBy: {
          createdAt: 'asc',
        },
      },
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

  if (!incident) {
    notFound();
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-red-100 text-red-800';
      case 'acknowledged':
        return 'bg-yellow-100 text-yellow-800';
      case 'assigned':
        return 'bg-blue-100 text-blue-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link href="/" className="text-red-600 hover:text-red-700 text-sm">
            ← Back to map
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">{incident.title}</h1>
              <span className={`px-3 py-1 text-sm rounded-full ${getStatusColor(incident.status)}`}>
                {incident.status}
              </span>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <h2 className="text-sm font-medium text-gray-500">Description</h2>
              <p className="mt-1">{incident.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h2 className="text-sm font-medium text-gray-500">Type</h2>
                <p className="mt-1 capitalize">{incident.type}</p>
              </div>
              <div>
                <h2 className="text-sm font-medium text-gray-500">Severity</h2>
                <p className="mt-1 capitalize">{incident.severity}</p>
              </div>
              <div>
                <h2 className="text-sm font-medium text-gray-500">Location</h2>
                <p className="mt-1">
                  {incident.addressText || `${incident.lat.toFixed(4)}, ${incident.lng.toFixed(4)}`}
                </p>
              </div>
              <div>
                <h2 className="text-sm font-medium text-gray-500">Report Count</h2>
                <p className="mt-1">{incident.reportCount}</p>
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h2 className="text-lg font-semibold mb-4">Timeline</h2>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-2 bg-blue-500 rounded"></div>
                <div className="flex-1">
                  <div className="text-sm font-medium">Incident Created</div>
                  <div className="text-sm text-gray-500">
                    {formatDistanceToNow(new Date(incident.createdAt), { addSuffix: true })}
                  </div>
                </div>
              </div>

              {incident.reports.map((report) => (
                <div key={report.id} className="flex gap-4">
                  <div className="flex-shrink-0 w-2 bg-gray-300 rounded"></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">Additional Report</div>
                    {report.reporterNote && (
                      <p className="text-sm text-gray-600 mt-1">{report.reporterNote}</p>
                    )}
                    <div className="text-sm text-gray-500">
                      {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                </div>
              ))}

              {incident.auditLogs.map((log) => (
                <div key={log.id} className="flex gap-4">
                  <div className="flex-shrink-0 w-2 bg-green-500 rounded"></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">
                      {log.action} by {log.actor.name}
                    </div>
                    {log.note && <p className="text-sm text-gray-600 mt-1">{log.note}</p>}
                    <div className="text-sm text-gray-500">
                      {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

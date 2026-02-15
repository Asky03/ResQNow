'use client';

import { useState } from 'react';
import ReportIncidentModal from './ReportIncidentModal';

export default function ReportIncidentButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-lg hover:from-red-700 hover:to-red-600 font-medium shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Report Incident
      </button>
      <ReportIncidentModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

import React from 'react';
import { EmployeeRequest, Employee } from '../types';
import { Calendar, FileText, Clock, User } from 'lucide-react';

interface EmployeeRequestsProps {
  requests: EmployeeRequest[];
  onUpdateRequest: (requestId: string, status: 'approved' | 'rejected') => Promise<void>;
  currentEmployee?: Employee;
}

export const EmployeeRequests: React.FC<EmployeeRequestsProps> = ({
  requests,
  onUpdateRequest,
  currentEmployee,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gold-200 shadow-sm p-6">
      <h2 className="text-xl font-bold text-gold-900 mb-6 flex items-center gap-2">
        <FileText className="w-6 h-6 text-gold-600" />
        Employee Requests
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {requests.map((request) => (
          <div key={request.id} className="bg-white border border-gold-200 rounded-xl shadow-sm overflow-hidden">
            {/* Header with status */}
            <div className="bg-gold-50 px-4 py-3 border-b border-gold-200">
              <div className="flex justify-between items-center">
                <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                  request.status === 'pending' ? 'bg-gold-50 text-gold-600 border-gold-300' :
                  request.status === 'approved' ? 'bg-gold-100 text-gold-700 border-gold-200' :
                  'bg-rose-50 text-rose-700 border-rose-200'
                }`}>
                  {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                </span>
                <span className="text-sm text-gold-700 font-medium">
                  {request.type === 'leave' ? 'Leave Request' : 'Resignation'}
                </span>
              </div>
            </div>

            {/* Request details */}
            <div className="p-4 space-y-4">
              {/* Employee info */}
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-gold-600 mt-1" />
                <div>
                  <p className="font-medium text-gold-900">
                    {request.employee?.name || 'Employee'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {request.employee?.position || 'Position'}
                  </p>
                </div>
              </div>

              {/* Submission date */}
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-gold-600" />
                <div>
                  <p className="text-sm text-gray-600">Submitted on</p>
                  <p className="font-medium text-gold-900">{formatDate(request.createdAt)}</p>
                </div>
              </div>

              {/* Request dates */}
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-gold-600" />
                <div>
                  <p className="text-sm text-gray-600">
                    {request.type === 'leave' ? 'Leave Period' : 'Start Date'}
                  </p>
                  <p className="font-medium text-gold-900">
                    {formatDate(request.startDate)}
                    {request.endDate && request.type === 'leave' && (
                      <> - {formatDate(request.endDate)}</>
                    )}
                  </p>
                </div>
              </div>

              {/* Reason */}
              <div className="bg-gold-50 border border-gold-200/70 p-3 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Reason:</p>
                <p className="text-sm text-gold-900">{request.reason}</p>
              </div>

              {/* Action buttons for pending requests */}
              {request.status === 'pending' && (
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => onUpdateRequest(request.id, 'approved')}
                    className="flex-1 bg-gold-300 border border-gold-400/60 text-gold-900 font-semibold px-4 py-2 rounded-lg hover:bg-gold-400 transition-colors shadow-sm"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => onUpdateRequest(request.id, 'rejected')}
                    className="flex-1 bg-rose-50 border border-rose-200 text-rose-700 font-medium px-4 py-2 rounded-lg hover:bg-rose-100 transition-colors"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {requests.length === 0 && (
          <div className="col-span-full text-center py-8 text-gray-500">
            <FileText className="w-12 h-12 mx-auto mb-2 text-gold-400" />
            <p>No requests found</p>
          </div>
        )}
      </div>
    </div>
  );
};
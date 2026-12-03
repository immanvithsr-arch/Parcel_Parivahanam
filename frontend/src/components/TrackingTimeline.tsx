import React from 'react';
import { CheckCircle2, Circle, Clock, AlertTriangle } from 'lucide-react';
import { formatDateTime } from '../lib/api';

interface TimelineEvent {
  statusCode: string;
  location: string;
  remarks?: string;
  eventAt: string;
  updatedBy?: string;
}

const STANDARD_STAGES = [
  { code: 'BOOKED', label: 'Booked' },
  { code: 'PICKED_UP', label: 'Picked Up' },
  { code: 'IN_TRANSIT', label: 'In Transit' },
  { code: 'AT_DESTINATION_HUB', label: 'At Destination Hub' },
  { code: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { code: 'DELIVERED', label: 'Delivered' },
];

export const TrackingTimeline: React.FC<{
  currentStatus: string;
  timeline: TimelineEvent[];
}> = ({ currentStatus, timeline }) => {
  const completedCodes = new Set(timeline.map((t) => t.statusCode));
  const isException = ['DELIVERY_FAILED', 'RETURN_TO_ORIGIN', 'CANCELLED', 'LOST'].includes(currentStatus);

  return (
    <div className="space-y-6">
      {/* Horizontal Stage Progress */}
      <div className="bg-ivory/70 border border-beige rounded-xl p-4 overflow-x-auto">
        <div className="flex items-center justify-between min-w-[540px] gap-2">
          {STANDARD_STAGES.map((stage, idx) => {
            const reached = completedCodes.has(stage.code) || currentStatus === stage.code;
            const isCurrent = currentStatus === stage.code;
            return (
              <React.Fragment key={stage.code}>
                <div className="flex flex-col items-center text-center flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                      isCurrent
                        ? 'bg-navy border-gold text-white'
                        : reached
                        ? 'bg-status-delivered border-status-delivered text-white'
                        : 'bg-white border-beige text-stone-400'
                    }`}
                  >
                    {reached ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                  </div>
                  <span
                    className={`mt-1.5 text-xs font-medium ${
                      isCurrent ? 'text-navy font-bold' : reached ? 'text-charcoal' : 'text-stone-400'
                    }`}
                  >
                    {stage.label}
                  </span>
                </div>
                {idx < STANDARD_STAGES.length - 1 && (
                  <div
                    className={`h-0.5 flex-1 -mt-5 ${
                      reached ? 'bg-status-delivered/60' : 'bg-beige'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
        {isException && (
          <div className="mt-3 pt-3 border-t border-beige flex items-center gap-2 text-xs font-semibold text-status-failed">
            <AlertTriangle className="w-4 h-4" />
            <span>Current Exception Status: {currentStatus.replace(/_/g, ' ')}</span>
          </div>
        )}
      </div>

      {/* Detailed Vertical Event Log */}
      <div className="relative pl-6 border-l-2 border-beige space-y-5">
        {[...timeline].reverse().map((ev, i) => (
          <div key={i} className="relative">
            <span
              className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 ${
                i === 0 ? 'bg-gold border-navy' : 'bg-white border-navy/50'
              }`}
            />
            <div className="bg-white border border-beige rounded-lg p-3.5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-navy">
                  {ev.statusCode.replace(/_/g, ' ')}
                </span>
                <span className="text-xs text-stone-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDateTime(ev.eventAt)}
                </span>
              </div>
              <p className="text-xs font-medium text-charcoal mt-1">{ev.location}</p>
              {ev.remarks && <p className="text-xs text-stone-600 mt-1">{ev.remarks}</p>}
              {ev.updatedBy && (
                <p className="text-[11px] text-stone-400 mt-1">Updated by: {ev.updatedBy}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

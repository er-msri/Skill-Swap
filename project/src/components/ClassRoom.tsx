import { X, Video } from 'lucide-react';

// Uses a free public meeting room keyed on the booking ID, so the learner
// and the mentor land in the same call with no accounts or setup.
export function ClassRoom({ roomName, sessionTitle, onClose }: { roomName: string; sessionTitle: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-900" role="dialog" aria-modal="true" aria-label={`Class room: ${sessionTitle}`}>
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <Video className="h-5 w-5 text-red-400" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">{sessionTitle}</p>
          <p className="text-xs text-slate-400">Class room · you are in as teacher or learner</p>
        </div>
        <button
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          <X className="h-4 w-4" /> Leave class
        </button>
      </div>
      <iframe
        title={`Class room for ${sessionTitle}`}
        src={`https://meet.jit.si/skillswap-${roomName}`}
        allow="camera; microphone; fullscreen; display-capture; autoplay"
        className="w-full flex-1 bg-slate-800"
      />
    </div>
  );
}

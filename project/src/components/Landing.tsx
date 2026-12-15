import { BadgeCheck, BookOpen, ArrowRight, RefreshCcw } from 'lucide-react';
import { View } from '@/types';

export function Landing({ onNavigate }: { onNavigate: (v: View) => void }) {
  return (
    <main className="relative mx-auto max-w-4xl px-4 pt-6 pb-12 sm:pb-20">
      <div className="flex justify-end">
        <div
          data-testid="roll-number"
          title="Student roll number (demo submission placeholder)"
          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 shadow-sm"
        >
          <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Roll no. </span>
          <span className="text-[11px] font-bold tracking-wider text-slate-900">2601030026</span>
        </div>
      </div>

      <div className="mt-8 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-1.5 text-sm font-medium text-red-800">
          <RefreshCcw className="h-4 w-4" />
          Trade skills, not money
        </span>
        <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Learn a skill. Teach one back.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
          SkillSwap is a student community where every session is paid in credits, not cash.
          Earn credits by teaching what you know, then spend them learning something new.
        </p>
        <button
          onClick={() => onNavigate('marketplace')}
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-red-700"
        >
          Browse the Marketplace
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-3">
        {[
          { icon: BookOpen, title: 'Book with credits', text: 'Pick a skill, choose a time slot, and pay from your wallet.' },
          { icon: BadgeCheck, title: 'Teach and earn', text: 'List what you can teach and collect credits when sessions complete.' },
          { icon: RefreshCcw, title: 'Fair refunds', text: 'Cancel early for a full refund, or late and get half back.' },
        ].map((f) => (
          <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm">
            <f.icon className="h-6 w-6 text-red-600" />
            <h2 className="mt-3 font-semibold text-slate-900">{f.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{f.text}</p>
          </div>
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-slate-500">
        All members and data in this demo are fictional and saved in your browser only.
      </p>
    </main>
  );
}

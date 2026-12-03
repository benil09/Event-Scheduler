import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Plus, Calendar, Clock, Copy, Check, ExternalLink, Trash2, 
  AlertCircle, Users, X
} from 'lucide-react';
import { useUserStore } from '../store/useUserStore';
import { useEventStore } from '../store/useEventStore';
import { useBookingStore } from '../store/useBookingStore';
import { useAvailabilityStore } from '../store/useAvailabilityStore';

const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// ─── Official Multi-Color Google Meet Icon ─────────────────────────────────
const GoogleMeetIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4 shrink-0' }) => (
  <svg className={className} viewBox="0 0 87.5 72" aria-hidden="true">
    <path fill="#00832d" d="M49.5 36l8.53 9.75 11.47 7.33 2-17.02-2-16.64-11.69 6.44z" />
    <path fill="#0066da" d="M0 51.5V66c0 3.315 2.685 6 6 6h14.5l3-10.96-3-9.54-9.95-3z" />
    <path fill="#e94235" d="M20.5 0L0 20.5l10.55 3 9.95-3 2.95-9.41z" />
    <path fill="#2684fc" d="M20.5 20.5H0v31h20.5z" />
    <path fill="#00ac47" d="M82.6 8.68L69.5 19.42v33.66l13.16 10.79c1.97 1.54 4.85.135 4.85-2.37V11c0-2.535-2.945-3.925-4.91-2.32zM49.5 36v15.5h-29V72h43c3.315 0 6-2.685 6-6V53.08z" />
    <path fill="#ffba00" d="M63.5 0h-43v20.5h29V36l20-16.57V6c0-3.315-2.685-6-6-6z" />
  </svg>
);

// ─── Modal: Cancel Booking Confirmation ────────────────────────────────────
const CancelBookingModal: React.FC<{
  guestName: string;
  eventTitle: string;
  isCancelling: boolean;
  errorMsg: string | null;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}> = ({ guestName, eventTitle, isCancelling, errorMsg, onClose, onConfirm }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
    onClick={() => { if (!isCancelling) onClose(); }}
  >
    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
    <div
      className="relative bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md p-7 space-y-5 animate-in fade-in zoom-in-95 duration-150"
      onClick={e => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-meeting-title"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="cancel-meeting-title" className="text-lg font-extrabold text-foreground">
            Cancel Meeting?
          </h2>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            Are you sure you want to cancel <span className="font-semibold text-foreground">{eventTitle}</span> with{' '}
            <span className="font-semibold text-foreground">{guestName}</span>? This action cannot be undone.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={isCancelling}
          className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onClose}
          disabled={isCancelling}
          className="flex-1 py-2.5 rounded-xl border border-border text-xs font-extrabold text-foreground hover:bg-secondary/60 transition-colors disabled:opacity-50 cursor-pointer"
        >
          No
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isCancelling}
          className="flex-1 py-2.5 rounded-xl bg-destructive hover:opacity-95 text-destructive-foreground text-xs font-extrabold transition-colors disabled:opacity-60 cursor-pointer"
        >
          {isCancelling ? 'Cancelling…' : 'Yes, Cancel'}
        </button>
      </div>
    </div>
  </div>
);

// ─── Modal: Add Availability Rule ──────────────────────────────────────────
const AddRuleModal: React.FC<{
  onClose: () => void;
  onSave: (day: number, start: string, end: string) => Promise<void>;
}> = ({ onClose, onSave }) => {
  const [day, setDay] = useState(1);
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('17:00');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (start >= end) { setErr('End time must be after start time.'); return; }
    setSaving(true);
    setErr('');
    try {
      await onSave(day, start, end);
      onClose();
    } catch {
      setErr('Failed to save rule. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative bg-card rounded-2xl shadow-2xl w-full max-w-md p-7 space-y-6 animate-in fade-in zoom-in-95 duration-150"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-foreground">Add Availability Rule</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Define a recurring weekly time window when you are available.</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Day Selection */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-extrabold text-foreground uppercase tracking-wider block">Day of Week</label>
            <div className="flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map((d, i) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDay(i)}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all ${
                    day === i
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-card text-zinc-700 border-border hover:border-primary'
                  }`}
                >
                  {d.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          {/* Time Windows */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold text-foreground uppercase tracking-wider block">Start Time</label>
              <input
                type="time"
                value={start}
                onChange={e => setStart(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-border text-sm font-semibold text-foreground bg-card focus:outline-none focus:border-ring"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold text-foreground uppercase tracking-wider block">End Time</label>
              <input
                type="time"
                value={end}
                onChange={e => setEnd(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-border text-sm font-semibold text-foreground bg-card focus:outline-none focus:border-ring"
              />
            </div>
          </div>

          {err && <p className="text-xs font-semibold text-rose-600">{err}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-border text-xs font-extrabold text-foreground hover:bg-secondary/60 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-primary hover:opacity-95 text-primary-foreground text-xs font-extrabold transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Add Rule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Modal: Add Exception ──────────────────────────────────────────────────
const EXCEPTION_TYPES = [
  { value: 'BLOCK_FULL_DAY', label: '🚫 Block Full Day', desc: 'Mark the entire date as unavailable' },
  { value: 'BLOCK_PARTIAL', label: '⏳ Block Partial Hours', desc: 'Block specific hours on this date' },
  { value: 'ADD_AVAILABLE_WINDOW', label: '✅ Add Extra Hours', desc: 'Add extra availability outside regular hours' },
];

const AddExceptionModal: React.FC<{
  onClose: () => void;
  onSave: (data: { date: string; type: string; startTime?: string; endTime?: string; reason?: string }) => Promise<void>;
}> = ({ onClose, onSave }) => {
  const [date, setDate] = useState('');
  const [type, setType] = useState('BLOCK_FULL_DAY');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('12:00');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const needsTimes = type === 'BLOCK_PARTIAL' || type === 'ADD_AVAILABLE_WINDOW';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) { setErr('Please select a valid date.'); return; }
    if (needsTimes && startTime >= endTime) { setErr('End time must be after start time.'); return; }
    setSaving(true);
    setErr('');
    try {
      await onSave({
        date,
        type,
        startTime: needsTimes ? startTime : undefined,
        endTime: needsTimes ? endTime : undefined,
        reason: reason.trim() || undefined,
      });
      onClose();
    } catch {
      setErr('Failed to save exception. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative bg-card rounded-2xl shadow-2xl w-full max-w-md p-7 space-y-6 animate-in fade-in zoom-in-95 duration-150"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-foreground">Add Date Exception</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Override your standard schedule for a specific date.</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Date Picker */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-extrabold text-foreground uppercase tracking-wider block">Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={e => setDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2.5 rounded-xl border border-border text-sm font-semibold text-foreground bg-card focus:outline-none focus:border-ring"
            />
          </div>

          {/* Exception Type */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-extrabold text-foreground uppercase tracking-wider block">Exception Type</label>
            <div className="space-y-2">
              {EXCEPTION_TYPES.map(opt => (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    type === opt.value ? 'border-primary bg-secondary/60' : 'border-border hover:border-zinc-400'
                  }`}
                >
                  <input
                    type="radio"
                    name="exType"
                    value={opt.value}
                    checked={type === opt.value}
                    onChange={() => setType(opt.value)}
                    className="mt-0.5 accent-black"
                  />
                  <div>
                    <p className="text-xs font-extrabold text-foreground">{opt.label}</p>
                    <p className="text-[11px] text-muted-foreground">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Conditional Time Range */}
          {needsTimes && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold text-foreground uppercase tracking-wider block">Start Time</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={e => setStartTime(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border text-sm font-semibold text-foreground bg-card focus:outline-none focus:border-ring"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold text-foreground uppercase tracking-wider block">End Time</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={e => setEndTime(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border text-sm font-semibold text-foreground bg-card focus:outline-none focus:border-ring"
                />
              </div>
            </div>
          )}

          {/* Reason */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-extrabold text-foreground uppercase tracking-wider block">
              Reason <span className="normal-case font-normal text-muted-foreground">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Holiday, Vacation, Doctor's appointment…"
              value={reason}
              onChange={e => setReason(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border text-sm font-semibold text-foreground bg-card placeholder:font-normal placeholder:text-muted-foreground focus:outline-none focus:border-ring"
            />
          </div>

          {err && <p className="text-xs font-semibold text-rose-600">{err}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-border text-xs font-extrabold text-foreground hover:bg-secondary/60 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-primary hover:opacity-95 text-primary-foreground text-xs font-extrabold transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Add Exception'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Main Dashboard Page Component ─────────────────────────────────────────
export const DashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentUserId, currentUser, setGoogleUserProfile } = useUserStore();
  const { eventTypes, fetchEventTypes, removeEventType, toggleEventTypeActive, error: eventError } = useEventStore();
  const { bookings, fetchBookings, cancelBooking } = useBookingStore();
  const {
    availabilityRules, availabilityExceptions,
    fetchAvailabilityRules, fetchAvailabilityExceptions,
    addAvailabilityRule, removeAvailabilityRule,
    addAvailabilityException, removeAvailabilityException,
  } = useAvailabilityStore();

  const error = eventError;

  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [copiedProfile, setCopiedProfile] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  // Tab state derived from URL params
  const activeTabParam = searchParams.get('tab');
  const activeTab: 'events' | 'availability' | 'bookings' = 
    activeTabParam === 'availability' ? 'availability' : activeTabParam === 'bookings' ? 'bookings' : 'events';

  // Availability sub-tab state ('rules' vs 'exceptions')
  const [availSubTab, setAvailSubTab] = useState<'rules' | 'exceptions'>('rules');

  // Modal open states
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [showExceptionModal, setShowExceptionModal] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<{ id: number; guestName: string; eventTitle: string } | null>(null);
  const [isCancellingBooking, setIsCancellingBooking] = useState(false);
  const [cancelBookingError, setCancelBookingError] = useState<string | null>(null);

  useEffect(() => {
    // Handle OAuth Callback Params if present
    const paramUserId = searchParams.get('userId');
    const paramName = searchParams.get('name');
    const paramEmail = searchParams.get('email');
    const paramAvatar = searchParams.get('avatar');

    if (paramUserId) {
      const parsedId = Number(paramUserId);
      if (!isNaN(parsedId) && parsedId > 0) {
        setGoogleUserProfile({
          id: parsedId,
          name: paramName || `Host #${parsedId}`,
          email: paramEmail || '',
          avatar: paramAvatar || '',
        });
        setSearchParams({}, { replace: true });
      }
    }
  }, [searchParams, setSearchParams, setGoogleUserProfile]);

  useEffect(() => {
    if (currentUserId > 0) {
      fetchEventTypes();
      fetchBookings();
      fetchAvailabilityRules();
      fetchAvailabilityExceptions();
    }
  }, [currentUserId, fetchEventTypes, fetchBookings, fetchAvailabilityRules, fetchAvailabilityExceptions]);

  const copyPublicLink = (slug: string, id: number) => {
    const url = `${window.location.origin}/book/${currentUserId}/${slug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const copyHostProfileLink = () => {
    const url = `${window.location.origin}/profile/${currentUserId}`;
    navigator.clipboard.writeText(url);
    setCopiedProfile(true);
    setTimeout(() => setCopiedProfile(false), 2000);
  };

  const handleToggleActive = async (id: number, currentStatus: boolean) => {
    setTogglingId(id);
    await toggleEventTypeActive(id, !currentStatus);
    setTogglingId(null);
  };

  const handleDeleteEventType = async (id: number) => {
    if (confirm('Are you sure you want to delete this event type?')) {
      await removeEventType(id);
    }
  };

  const handleConfirmCancelBooking = async () => {
    if (!bookingToCancel || isCancellingBooking) return;
    setIsCancellingBooking(true);
    setCancelBookingError(null);
    const ok = await cancelBooking(bookingToCancel.id);
    setIsCancellingBooking(false);
    if (ok) {
      setBookingToCancel(null);
    } else {
      setCancelBookingError('Failed to cancel meeting. Please try again.');
    }
  };

  const exceptionTypeBadge = (type: string) => {
    if (type === 'BLOCK_FULL_DAY' || type === 'UNAVAILABLE') {
      return { label: 'Full Day Blocked', color: 'text-rose-700 bg-rose-50 border-rose-200' };
    }
    if (type === 'BLOCK_PARTIAL') {
      return { label: 'Partial Hours Blocked', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    }
    if (type === 'ADD_AVAILABLE_WINDOW') {
      return { label: 'Extra Hours Added', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    }
    return { label: type, color: 'text-zinc-700 bg-secondary/60 border-border' };
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Modals */}
      {showRuleModal && (
        <AddRuleModal
          onClose={() => setShowRuleModal(false)}
          onSave={async (day, start, end) => {
            await addAvailabilityRule({ dayOfWeek: day, startTime: start, endTime: end });
          }}
        />
      )}
      {showExceptionModal && (
        <AddExceptionModal
          onClose={() => setShowExceptionModal(false)}
          onSave={async (data) => {
            await addAvailabilityException(data);
          }}
        />
      )}
      {bookingToCancel && (
        <CancelBookingModal
          guestName={bookingToCancel.guestName}
          eventTitle={bookingToCancel.eventTitle}
          isCancelling={isCancellingBooking}
          errorMsg={cancelBookingError}
          onClose={() => {
            setBookingToCancel(null);
            setCancelBookingError(null);
          }}
          onConfirm={handleConfirmCancelBooking}
        />
      )}

      {/* Top Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-muted-foreground">
            HOST WORKSPACE
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight mt-0.5">
            {activeTab === 'events' ? 'Event Types' : activeTab === 'bookings' ? 'Scheduled Bookings' : 'Availability Settings'}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {activeTab === 'events'
              ? 'Create and share event types that allow guests to schedule time with you.'
              : activeTab === 'bookings'
              ? 'View and manage all upcoming and past appointments.'
              : 'Configure your weekly working schedule and specific date overrides.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={copyHostProfileLink}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border hover:border-primary bg-card text-foreground font-extrabold text-xs uppercase tracking-wider shadow-2xs transition-all cursor-pointer"
          >
            {copiedProfile ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedProfile ? 'Copied Profile Link' : 'Copy Profile Link'}</span>
          </button>

          <Link
            to="/events/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:opacity-95 text-primary-foreground font-extrabold text-xs uppercase tracking-wider shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>New Event Type</span>
          </Link>
        </div>
      </div>

      {/* Real MVP Metrics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-muted-foreground tracking-wider">Active Events</span>
            <p className="text-2xl font-black text-foreground mt-0.5">
              {eventTypes.filter(e => e.isActive !== false).length}
              <span className="text-xs font-semibold text-muted-foreground ml-1">/ {eventTypes.length}</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-foreground">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-muted-foreground tracking-wider">Total Bookings</span>
            <p className="text-2xl font-black text-foreground mt-0.5">
              {bookings.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-foreground">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-muted-foreground tracking-wider">Host Timezone</span>
            <p className="text-sm font-extrabold text-foreground mt-1">
              {currentUser?.timezone || 'UTC'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-foreground">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tab 1: Event Types - Full width grid */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {eventTypes.map((event) => (
            <div
              key={event.id}
              className="bg-card rounded-2xl p-5 border border-border shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group relative"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-secondary text-zinc-800 text-[11px] font-bold">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                    {event.duration} mins
                  </span>

                  {/* Active Toggle Switch */}
                  <button
                    onClick={() => handleToggleActive(event.id, event.isActive ?? true)}
                    disabled={togglingId === event.id}
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center cursor-pointer ${
                      event.isActive ?? true ? 'bg-black justify-end' : 'bg-zinc-200 justify-start'
                    }`}
                    title={event.isActive ?? true ? 'Active (Click to disable)' : 'Inactive (Click to enable)'}
                  >
                    <div className="w-4 h-4 rounded-full bg-card shadow-xs" />
                  </button>
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-foreground group-hover:text-zinc-800 transition-colors">
                    {event.title}
                  </h3>
                  {event.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                      {event.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-4 mt-4 border-t border-zinc-100 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-muted-foreground font-mono truncate max-w-[140px]">
                  /{event.slug}
                </span>
                
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => copyPublicLink(event.slug, event.id)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
                    title="Copy Public Link"
                  >
                    {copiedId === event.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <Link
                    to={`/book/${currentUserId}/${event.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                    title="Open Booking Page"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleDeleteEventType(event.id)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Delete Event Type"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Create New Event Card */}
          <Link
            to="/events/new"
            className="bg-transparent rounded-2xl p-6 border-2 border-dashed border-border hover:border-primary transition-all flex flex-col items-center justify-center text-center space-y-2.5 min-h-[180px] group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full border border-primary flex items-center justify-center text-foreground group-hover:scale-105 transition-transform">
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </div>
            <span className="text-xs font-extrabold text-foreground">Create New Event</span>
          </Link>
        </div>
      )}

      {/* Tab 2: Availability Rules & Exceptions (Cleaned Sub-tab Structure) */}
      {activeTab === 'availability' && (
        <div className="space-y-6">

          {/* Sub-tab Navigation & Action Button Header */}
          <div className="flex items-center justify-between flex-wrap gap-4 border-b border-border pb-4">
            {/* Sub-tabs */}
            <div className="flex items-center bg-secondary rounded-xl p-1 gap-1">
              <button
                type="button"
                onClick={() => setAvailSubTab('rules')}
                className={`px-5 py-2.5 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  availSubTab === 'rules'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                📅 Weekly Working Hours
                {availabilityRules.length > 0 && (
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-extrabold">
                    {availabilityRules.length}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setAvailSubTab('exceptions')}
                className={`px-5 py-2.5 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  availSubTab === 'exceptions'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                🚫 Date Exceptions
                {availabilityExceptions.length > 0 && (
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-extrabold">
                    {availabilityExceptions.length}
                  </span>
                )}
              </button>
            </div>

            {/* Contextual Action Button opening popup modal */}
            {availSubTab === 'rules' ? (
              <button
                type="button"
                onClick={() => setShowRuleModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:opacity-95 text-primary-foreground font-extrabold text-xs uppercase tracking-wider shadow-sm transition-all hover:scale-[1.02] cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                Add Availability Rule
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowExceptionModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:opacity-95 text-primary-foreground font-extrabold text-xs uppercase tracking-wider shadow-sm transition-all hover:scale-[1.02] cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                Add Date Exception
              </button>
            )}
          </div>

          {/* Sub-tab 1: Weekly Hours List */}
          {availSubTab === 'rules' && (
            <div className="bg-card rounded-2xl border border-[#e2e2e2] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
              <div className="px-6 py-5 border-b border-[#f3f3f3] flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-foreground">Weekly Working Hours</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Recurring rules defining your standard weekly window for booking slots.
                  </p>
                </div>
              </div>

              {availabilityRules.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mx-auto mb-3">
                    <Clock className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <h4 className="text-sm font-extrabold text-foreground mb-1">No Availability Rules Configured</h4>
                  <p className="text-xs text-muted-foreground max-w-xs mx-auto mb-4">
                    Click "Add Availability Rule" to specify your weekly availability.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowRuleModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add First Rule
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#f3f3f3]">
                  {availabilityRules.map((rule) => (
                    <div key={rule.id} className="flex items-center justify-between px-6 py-4 hover:bg-[#f9f9f9] transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center text-[11px] font-extrabold uppercase tracking-wide shrink-0">
                          {DAYS_OF_WEEK[rule.dayOfWeek]?.slice(0, 3)}
                        </div>
                        <div>
                          <p className="text-sm font-extrabold text-foreground">{DAYS_OF_WEEK[rule.dayOfWeek]}</p>
                          <p className="text-xs font-mono font-semibold text-muted-foreground">{rule.startTime} – {rule.endTime}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAvailabilityRule(rule.id)}
                        className="p-2 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                        title="Remove Rule"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Sub-tab 2: Date Exceptions List */}
          {availSubTab === 'exceptions' && (
            <div className="bg-card rounded-2xl border border-[#e2e2e2] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
              <div className="px-6 py-5 border-b border-[#f3f3f3] flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-foreground">Date Exceptions & Overrides</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Override your standard schedule for specific dates (holidays, partial blocks, or extra hours).
                  </p>
                </div>
              </div>

              {availabilityExceptions.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mx-auto mb-3">
                    <Calendar className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <h4 className="text-sm font-extrabold text-foreground mb-1">No Date Exceptions Configured</h4>
                  <p className="text-xs text-muted-foreground max-w-xs mx-auto mb-4">
                    Block a day off or adjust hours for a specific date using date exceptions.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowExceptionModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Exception
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#f3f3f3]">
                  {availabilityExceptions.map((ex) => {
                    const badge = exceptionTypeBadge(ex.type);
                    return (
                      <div key={ex.id} className="flex items-center justify-between px-6 py-4 hover:bg-[#f9f9f9] transition-colors group">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-secondary text-foreground flex flex-col items-center justify-center shrink-0">
                            <span className="text-[10px] font-extrabold uppercase text-muted-foreground">
                              {new Date(ex.date).toLocaleDateString(undefined, { month: 'short' })}
                            </span>
                            <span className="text-lg font-extrabold leading-none">
                              {new Date(ex.date).getDate()}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-extrabold text-foreground">
                              {new Date(ex.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                            </p>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${badge.color}`}>
                                {badge.label}
                              </span>
                              {ex.startTime && ex.endTime && (
                                <span className="text-[11px] font-mono font-semibold text-muted-foreground">
                                  {ex.startTime} – {ex.endTime}
                                </span>
                              )}
                              {ex.reason && (
                                <span className="text-[11px] text-muted-foreground italic truncate max-w-[200px]">
                                  "{ex.reason}"
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAvailabilityException(ex.id)}
                          className="p-2 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                          title="Remove Exception"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>
      )}

      {/* Tab 3: Guest Bookings */}
      {activeTab === 'bookings' && (
        <div className="bg-card rounded-2xl border border-[#e2e2e2] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
          {bookings.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="w-12 h-12 text-[#cfc4c5] mx-auto mb-3" />
              <h4 className="text-base font-extrabold text-foreground mb-1">No Guest Bookings Received Yet</h4>
              <p className="text-xs text-[#525252] max-w-sm mx-auto">
                When invitees book an appointment via your public link, their confirmed bookings will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#f3f3f3]">
              {bookings.map((booking) => {
                const guestName = booking.inviteeName || booking.guestName || 'Guest';
                const guestEmail = booking.inviteeEmail || booking.guestEmail || '';
                const guestNotes = booking.inviteeNote || booking.guestNotes || '';
                const eventTitle = booking.eventType?.title || 'Appointment';
                const slotStart = booking.slot?.startAt || booking.startTime;
                const isCancelled = (booking.status || '').toUpperCase() === 'CANCELLED';
                
                const formattedDate = slotStart 
                  ? new Date(slotStart).toLocaleDateString(undefined, { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) 
                  : 'N/A';
                const formattedTime = slotStart 
                  ? new Date(slotStart).toLocaleTimeString([], { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', hour12: false }) 
                  : 'N/A';

                return (
                  <div key={booking.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#f9f9f9] transition-colors">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-foreground text-base">{guestName}</span>
                        {guestEmail && <span className="text-xs text-[#525252]">({guestEmail})</span>}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                            isCancelled
                              ? 'bg-destructive/10 text-destructive border border-destructive/30'
                              : 'bg-primary text-primary-foreground'
                          }`}
                        >
                          {isCancelled ? 'Cancelled' : (booking.status || 'CONFIRMED')}
                        </span>
                      </div>
                      <div className="text-xs font-extrabold text-foreground">
                        Event: {eventTitle}
                      </div>
                      <div className="text-xs text-[#525252] flex items-center gap-4">
                        <span className="flex items-center gap-1 font-bold">
                          <Calendar className="w-4 h-4 text-foreground" />
                          {formattedDate}
                        </span>
                        <span className="flex items-center gap-1 font-mono font-bold">
                          <Clock className="w-4 h-4 text-foreground" />
                          {formattedTime}
                        </span>
                      </div>
                      {guestNotes && (
                        <p className="text-xs text-[#525252] italic mt-1 bg-[#F5F5F5] p-2.5 rounded-xl border border-[#e2e2e2]">
                          "{guestNotes}"
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 self-start sm:self-auto">
                      {isCancelled ? (
                        <span className="inline-flex items-center px-3.5 py-2 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-xs font-extrabold uppercase tracking-wider">
                          Cancelled
                        </span>
                      ) : (
                        <>
                          {booking.meetLink ? (
                            <a
                              href={booking.meetLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-card hover:bg-secondary text-foreground text-xs font-bold shadow-2xs transition-colors"
                              title="Join Google Meet"
                              aria-label={`Join Google Meet with ${guestName}`}
                            >
                              <GoogleMeetIcon />
                              <span>Join Meet</span>
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled
                              title="Meet link not generated"
                              aria-label="Meet link not generated"
                              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-muted/50 text-muted-foreground text-xs font-bold opacity-60 cursor-not-allowed"
                            >
                              <GoogleMeetIcon className="w-4 h-4 shrink-0 grayscale" />
                              <span>Join Meet</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setCancelBookingError(null);
                              setBookingToCancel({ id: booking.id, guestName, eventTitle });
                            }}
                            className="px-4 py-2 rounded-xl border border-border hover:border-destructive/40 hover:bg-destructive/10 text-xs font-bold text-foreground hover:text-destructive transition-colors cursor-pointer"
                          >
                            Cancel Booking
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

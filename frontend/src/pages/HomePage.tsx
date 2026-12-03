import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Search,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  Zap,
} from 'lucide-react';
import { useUserStore } from '../store/useUserStore';
import type { User } from '../store/types';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';

const FEATURES = [
  {
    icon: Clock,
    title: 'Smart Availability Rules',
    description:
      'Set your weekly working hours and custom buffer times once. Slots update automatically.',
  },
  {
    icon: Globe,
    title: 'Automatic Timezones',
    description:
      'Guests see open times in their own local timezone with zero manual conversion.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero Double-Bookings',
    description:
      'Atomic slot locking guarantees two guests can never book the exact same time.',
  },
  {
    icon: Zap,
    title: 'Instant Confirmations',
    description:
      'Automated email confirmations and calendar invites sent the moment a slot is booked.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create your event types',
    description: 'Define 15, 30, or 60-minute meeting formats with your preferred schedule.',
  },
  {
    step: '02',
    title: 'Share your booking link',
    description: 'Send your personal link so guests can pick a time that works for both of you.',
  },
  {
    step: '03',
    title: 'Meet on schedule',
    description: 'Both host and guest receive instant calendar details without back-and-forth emails.',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [hosts, setHosts] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchHosts = async () => {
      setLoading(true);
      try {
        await useUserStore.getState().fetchUsers();
        setHosts(useUserStore.getState().users);
      } catch (err) {
        console.error('Failed to load hosts', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHosts();
  }, []);

  const filteredHosts = hosts.filter((h) =>
    (h.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-24 py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <Badge>
            <span>Effortless Appointment Scheduling</span>
          </Badge>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground leading-[1.1]">
            Scheduling that{' '}
            <span className="text-primary">respects your time.</span>
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
            Share your availability, eliminate back-and-forth emails, and let guests book confirmed meetings in seconds.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link to="/login">
              <Button size="lg">
                <span>Start Scheduling Free</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <a href="#hosts">
              <Button variant="outline" size="lg">
                Browse Hosts
              </Button>
            </a>
          </div>
        </div>

        {/* Clean Product Preview Card */}
        <div className="lg:col-span-5">
          <Card className="p-6 shadow-lg border-border/80 bg-card relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent text-accent-foreground font-bold flex items-center justify-center">
                    A
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">30 Min Strategy Call</p>
                    <p className="text-xs text-muted-foreground">With Alex · Google Meet</p>
                  </div>
                </div>
                <Badge variant="success">Available</Badge>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {['09:30 AM', '11:00 AM', '02:00 PM', '03:30 PM', '04:15 PM', '05:00 PM'].map(
                  (slot, idx) => (
                    <div
                      key={slot}
                      className={`py-2 px-2.5 rounded-lg text-xs font-semibold text-center border transition-colors ${idx === 1
                          ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                          : 'bg-secondary/60 text-foreground border-border'
                        }`}
                    >
                      {slot}
                    </div>
                  )
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                  Instant calendar invite
                </span>
                <span className="inline-flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" />
                  Auto timezone
                </span>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Product Features */}
      <section id="features" className="space-y-8 scroll-mt-24">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Built for clarity
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Everything you need to manage your calendar
          </h2>
          <p className="text-sm text-muted-foreground">
            Designed to stay out of your way while handling timezones, buffers, and confirmations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="hover:border-primary/40 transition-colors">
                <CardContent className="p-6 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-accent text-accent-foreground flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="scroll-mt-24">
        <Card className="p-8 sm:p-10 bg-secondary/40">
          <div className="space-y-8">
            <div className="max-w-xl space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Simple workflow
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                From setup to booked meeting in three steps
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((s) => (
                <div key={s.step} className="space-y-2">
                  <span className="inline-block text-xs font-bold text-primary bg-accent px-2.5 py-1 rounded-md">
                    {s.step}
                  </span>
                  <h3 className="text-base font-bold text-foreground">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {s.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </section>

      {/* Clean Host Directory */}
      <section id="hosts" className="space-y-6 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Book with a Host
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Choose a host to view open slots and schedule a meeting.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              placeholder="Search hosts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-medium text-muted-foreground">Loading hosts...</p>
          </div>
        ) : filteredHosts.length === 0 ? (
          <Card className="p-10 text-center space-y-2">
            <UserIcon className="w-8 h-8 text-muted-foreground/50 mx-auto" />
            <p className="text-sm font-semibold text-foreground">No hosts found</p>
            <p className="text-xs text-muted-foreground">
              {searchQuery ? `No host matched "${searchQuery}".` : 'No hosts are available right now.'}
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredHosts.map((host) => (
              <Card
                key={host.id}
                className="p-5 hover:border-primary/50 hover:shadow-md transition-all flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {host.avatar ? (
                    <img
                      src={host.avatar}
                      alt={host.name}
                      className="w-11 h-11 rounded-full object-cover border border-border shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-accent text-accent-foreground font-bold text-sm flex items-center justify-center shrink-0">
                      {host.name ? host.name.charAt(0).toUpperCase() : 'H'}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-foreground truncate">
                      {host.name || `Host #${host.id}`}
                    </h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Globe className="w-3 h-3 shrink-0" />
                      <span className="truncate">{host.timezone || 'UTC'}</span>
                    </p>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate(`/profile/${host.id}`)}
                  className="shrink-0"
                >
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  <span>Book</span>
                </Button>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

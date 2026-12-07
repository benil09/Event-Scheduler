import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Home</span>
      </Link>

      <Card>
        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent text-accent-foreground flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight">
                Privacy Policy
              </h1>
              <p className="text-xs text-muted-foreground">
                EventScheduler · Last updated December 2026
              </p>
            </div>
          </div>

          <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-foreground">1. Information We Collect</h2>
              <p>
                When you sign up or sign in as a host using Google OAuth or email, we collect your name, email address, and profile avatar to create and manage your scheduling workspace. When invitees book an appointment, we collect their name, email address, and optional meeting notes.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-foreground">2. Google Calendar &amp; Google Meet Data</h2>
              <p>
                With your explicit permission via Google OAuth, EventScheduler accesses your Google Calendar solely to create calendar events and generate Google Meet links for confirmed bookings. We do not sell your data or use Google Workspace data for advertising.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-foreground">3. Data Storage &amp; Security</h2>
              <p>
                Account and booking records are stored in PostgreSQL, and session/OAuth tokens are stored in Redis. You may revoke EventScheduler&apos;s access at any time from your Google Account permissions settings.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-foreground">4. Contact</h2>
              <p>
                If you have questions about this Privacy Policy or wish to request deletion of your account data, please contact the site administrator.
              </p>
            </section>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

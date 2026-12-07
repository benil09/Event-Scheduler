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
                When you sign up or sign in as a host using Google OAuth or email, EventScheduler collects your name, email address, and profile picture URL to create and manage your scheduling account. When an invitee books a meeting, we collect the invitee&apos;s name, email address, selected time slot, and optional meeting notes.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-foreground">2. How We Use Your Data</h2>
              <p>
                We use your account and booking information strictly to: (a) authenticate you as a host, (b) display your availability and event types to invitees, (c) create Google Calendar events and Google Meet conference links for confirmed bookings, and (d) send booking confirmation, reminder, and cancellation emails.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-foreground">3. Google API Services User Data Policy (Limited Use)</h2>
              <p>
                With your explicit OAuth consent, EventScheduler requests access to your Google profile and Google Calendar solely to schedule appointments and generate Google Meet links on your behalf. EventScheduler&apos;s use and transfer to any other app of information received from Google APIs will adhere to the{' '}
                <a
                  href="https://developers.google.com/terms/api-data-user-data-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  Google API Services User Data Policy
                </a>
                , including the Limited Use requirements. We never sell your personal or Google Workspace data, and we never use it for advertising or unrelated model training.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-foreground">4. Data Sharing, Retention &amp; Deletion</h2>
              <p>
                Account and booking records are stored securely in PostgreSQL, and OAuth refresh tokens are stored in Redis only for active calendar integration. We do not share your data with third parties except as required to send transactional emails or create your Google Calendar events. You may revoke EventScheduler&apos;s access at any time from your{' '}
                <a
                  href="https://myaccount.google.com/permissions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  Google Account Permissions
                </a>{' '}
                page, or request full deletion of your stored data by contacting us.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="text-base font-bold text-foreground">5. Contact</h2>
              <p>
                For privacy questions or data deletion requests, contact us at{' '}
                <span className="font-medium text-foreground">benil8235@gmail.com</span>.
              </p>
            </section>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

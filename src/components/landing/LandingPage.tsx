'use client';

import React from 'react';
import PublicNavbar from '@/components/navbar/PublicNavbar';
import SmoothScroll from '@/components/motion/SmoothScroll';
import { useAuth } from '@/lib/context/AuthContext';
import Hero from './Hero';
import Onboard from './Onboard';
import TryQuestions from './TryQuestions';
import Fleet from './Fleet';
import Tide from './Tide';
import Faq from './Faq';
import Departure from './Departure';

export default function LandingPage() {
  const { user, isAdmin } = useAuth();
  const signedIn = Boolean(user);
  const ctaHref = signedIn ? (isAdmin ? '/admin/dashboard' : '/student/dashboard') : '/register';
  const ctaLabel = signedIn ? 'Buka portal' : 'Mulai Test 1, gratis';

  return (
    <SmoothScroll>
      <PublicNavbar />
      <main id="isi">
        <Hero ctaHref={ctaHref} ctaLabel={ctaLabel} />
        <Onboard />
        <TryQuestions ctaHref={ctaHref} ctaLabel={ctaLabel} />
        <Fleet signedIn={signedIn} />
        <Tide />
        <Faq />
      </main>
      <Departure ctaHref={ctaHref} ctaLabel={ctaLabel} signedIn={signedIn} />
    </SmoothScroll>
  );
}

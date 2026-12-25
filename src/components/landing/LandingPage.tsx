'use client';

import React from 'react';
import PublicNavbar from '@/components/navbar/PublicNavbar';
import SmoothScroll from '@/components/motion/SmoothScroll';
import { useAuth } from '@/lib/context/AuthContext';
import Hero from './Hero';
import Statement from './Statement';
import Departments from './Departments';
import Voyage from './Voyage';
import TryQuestions from './TryQuestions';
import Packages from './Packages';
import Results from './Results';
import About from './About';
import Faq from './Faq';
import Footer from './Footer';

export default function LandingPage() {
  const { user, isAdmin } = useAuth();
  const signedIn = Boolean(user);
  const ctaHref = signedIn ? (isAdmin ? '/admin/dashboard' : '/student/dashboard') : '/register';
  const ctaLabel = signedIn ? 'Buka portal' : 'Mulai Test 1 gratis';

  return (
    <SmoothScroll>
      <PublicNavbar />
      <main id="isi">
        <Hero ctaHref={ctaHref} ctaLabel={ctaLabel} />
        <Statement />
        <Departments />
        <TryQuestions ctaHref={ctaHref} ctaLabel={ctaLabel} />
        <Voyage />
        <Packages signedIn={signedIn} />
        <Results />
        <About />
        <Faq />
      </main>
      <Footer ctaHref={ctaHref} ctaLabel={ctaLabel} signedIn={signedIn} />
    </SmoothScroll>
  );
}

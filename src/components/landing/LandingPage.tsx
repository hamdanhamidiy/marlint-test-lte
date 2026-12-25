'use client';

import React from 'react';
import PublicNavbar from '@/components/navbar/PublicNavbar';
import SmoothScroll from '@/components/motion/SmoothScroll';
import { useAuth } from '@/lib/context/AuthContext';
import Hero from './Hero';
import Departments from './Departments';
import TryQuestions from './TryQuestions';
import Packages from './Packages';
import About from './About';
import Faq from './Faq';
import Footer from './Footer';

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
        <Departments />
        <TryQuestions ctaHref={ctaHref} ctaLabel={ctaLabel} />
        <Packages signedIn={signedIn} />
        <About />
        <Faq />
      </main>
      <Footer ctaHref={ctaHref} ctaLabel={ctaLabel} signedIn={signedIn} />
    </SmoothScroll>
  );
}

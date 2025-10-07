import React from 'react';
import { Navigation } from '@/components/Navigation';
import { HeroSection } from '@/components/HeroSection';
import { ServicesSection } from '@/components/ServicesSection';
import { ProcessSection } from '@/components/ProcessSection';
import { PortfolioSection } from '@/components/PortfolioSection';
import { WhyChooseUsSection } from '@/components/WhyChooseUsSection';

import { ContactSection } from '@/components/ContactSection';
import { Footer } from '@/components/Footer';

const Index = () => {
  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-background text-foreground">
        <HeroSection />
        <ServicesSection />
        <ProcessSection />
        <PortfolioSection />
        <WhyChooseUsSection />

        <ContactSection />
      </main>
      <Footer />
    </>
  );
};

export default Index;

import React, { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, Play } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef<{ [key: string]: HTMLSpanElement }>({});

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Dynamic particle generation
  useEffect(() => {
    const createParticle = () => {
      if (!heroRef.current) return;
      
      const particle = document.createElement('div');
      particle.className = 'absolute w-0.5 h-0.5 bg-orange-500 rounded-full opacity-0';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.animationDelay = Math.random() * 6 + 's';
      particle.style.animation = `floatParticle ${Math.random() * 4 + 6}s infinite`;
      
      if (Math.random() > 0.5) {
        particle.classList.remove('bg-orange-500');
        particle.classList.add('bg-blue-600');
      }
      
      heroRef.current.appendChild(particle);
      
      setTimeout(() => {
        if (particle.parentNode) {
          particle.remove();
        }
      }, 10000);
    };

    const particleInterval = setInterval(createParticle, 2000);
    return () => clearInterval(particleInterval);
  }, []);

  // Dynamic metric updates
  useEffect(() => {
    const updateMetrics = () => {
      Object.values(metricsRef.current).forEach(metric => {
        if (metric) {
          const currentValue = parseInt(metric.textContent || '0');
          const variation = Math.floor(Math.random() * 10) - 5;
          const newValue = Math.max(0, Math.min(100, currentValue + variation));
          metric.textContent = newValue + '%';
        }
      });
    };

    const metricsInterval = setInterval(updateMetrics, 3000);
    return () => clearInterval(metricsInterval);
  }, []);

  return (
    <>
      <style jsx>{`
        @keyframes drawLine {
          0% { opacity: 0; width: 0; }
          50% { opacity: 1; }
          100% { opacity: 0; width: 100%; }
        }
        @keyframes drawCircle {
          0% { opacity: 0; transform: scale(0) rotate(0deg); }
          50% { opacity: 1; transform: scale(1) rotate(180deg); }
          100% { opacity: 0; transform: scale(1) rotate(360deg); }
        }
        @keyframes floatParticle {
          0% { opacity: 0; transform: translateY(100vh) translateX(0); }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { opacity: 0; transform: translateY(-100vh) translateX(100px); }
        }
        .sketch-line {
          animation: drawLine 3s infinite;
        }
        .sketch-line:nth-child(1) { animation-delay: 0s; }
        .sketch-line:nth-child(2) { animation-delay: 0.5s; }
        .sketch-line:nth-child(3) { animation-delay: 1s; }
        .sketch-circle {
          animation: drawCircle 2s infinite 1.5s;
        }
        .graph-line {
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>
      
      <section ref={heroRef} className="h-screen relative flex overflow-hidden bg-black">
        {/* Left Panel - Consultant Sketching */}
        <div className="flex-1 xl:flex-[1.2] relative bg-gradient-to-br from-gray-900 to-gray-700 flex items-center justify-center overflow-hidden">
          {/* Office backdrop */}
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 opacity-90" />
          <div className="absolute inset-0">
            <div className="absolute top-1/3 left-1/3 w-32 h-32 bg-orange-500/10 rounded-full blur-xl" />
            <div className="absolute top-3/5 right-1/3 w-48 h-48 bg-blue-600/10 rounded-full blur-xl" />
          </div>
          
          {/* Glass board */}
          <div className="relative w-96 h-72 xl:w-[28rem] xl:h-80 2xl:w-[32rem] 2xl:h-96 bg-white/5 border-2 border-white/10 rounded-xl backdrop-blur-md shadow-2xl transform perspective-1000 rotate-y-[-10deg] rotate-x-[5deg]">
            <div className="absolute inset-5 overflow-hidden">
              {/* Sketch lines */}
              <div className="sketch-line absolute top-5 left-5 h-0.5 w-28 bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-0" />
              <div className="sketch-line absolute top-12 left-5 h-0.5 w-40 bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-0" />
              <div className="sketch-line absolute top-20 left-5 h-0.5 w-32 bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-0" />
              
              {/* Sketch circle */}
              <div className="sketch-circle absolute top-28 left-12 w-12 h-12 border-2 border-blue-600 rounded-full opacity-0" />
            </div>
          </div>
          
          {/* Consultant silhouette */}
          <div className="absolute right-0 bottom-0 w-48 h-72 bg-gradient-to-t from-blue-600/80 to-blue-600/30 blur-sm" 
               style={{ clipPath: 'polygon(20% 0%, 80% 0%, 85% 30%, 75% 60%, 90% 100%, 10% 100%, 25% 60%, 15% 30%)' }} />
        </div>

        {/* Right Panel - Server Graphs */}
        <div className="flex-1 xl:flex-[1.2] relative bg-gradient-to-bl from-gray-900 to-blue-900 flex items-center justify-center p-10 xl:p-16">
          <div className="w-full max-w-lg xl:max-w-2xl 2xl:max-w-3xl grid grid-cols-2 gap-8 xl:gap-12 2xl:gap-16">
            {/* CPU Usage */}
            <div className="bg-blue-900/20 border border-orange-500/30 rounded-xl p-5 xl:p-7 2xl:p-8 backdrop-blur-sm relative overflow-hidden">
              <div className="text-orange-500 text-xs font-semibold uppercase tracking-wider mb-4 opacity-90">
                CPU Usage
              </div>
              <div className="h-20 relative overflow-hidden">
                <div className="graph-line absolute bottom-0 w-full h-full bg-gradient-to-t from-orange-500/30 to-orange-500/80"
                     style={{ clipPath: 'polygon(0% 100%, 0% 70%, 10% 65%, 20% 45%, 30% 50%, 40% 30%, 50% 35%, 60% 20%, 70% 25%, 80% 15%, 90% 20%, 100% 10%, 100% 100%)' }} />
              </div>
              <span ref={el => el && (metricsRef.current['cpu'] = el)} className="absolute top-3 right-4 text-orange-500 text-lg font-bold drop-shadow-lg">
                67%
              </span>
            </div>
            
            {/* Memory */}
            <div className="bg-blue-900/20 border border-orange-500/30 rounded-xl p-5 xl:p-7 2xl:p-8 backdrop-blur-sm relative overflow-hidden">
              <div className="text-orange-500 text-xs font-semibold uppercase tracking-wider mb-4 opacity-90">
                Memory
              </div>
              <div className="h-20 xl:h-24 2xl:h-28 relative overflow-hidden">
                <div className="graph-line absolute bottom-0 w-full h-full bg-gradient-to-t from-orange-500/30 to-orange-500/80"
                     style={{ clipPath: 'polygon(0% 100%, 0% 80%, 10% 75%, 20% 60%, 30% 65%, 40% 45%, 50% 50%, 60% 35%, 70% 40%, 80% 25%, 90% 30%, 100% 20%, 100% 100%)', animationDelay: '0.5s' }} />
              </div>
              <span ref={el => el && (metricsRef.current['memory'] = el)} className="absolute top-3 right-4 text-orange-500 text-lg font-bold drop-shadow-lg">
                52%
              </span>
            </div>
            
            {/* Network I/O */}
            <div className="bg-blue-900/20 border border-orange-500/30 rounded-xl p-5 xl:p-7 2xl:p-8 backdrop-blur-sm relative overflow-hidden">
              <div className="text-orange-500 text-xs font-semibold uppercase tracking-wider mb-4 opacity-90">
                Network I/O
              </div>
              <div className="h-20 xl:h-24 2xl:h-28 relative overflow-hidden">
                <div className="graph-line absolute bottom-0 w-full h-full bg-gradient-to-t from-orange-500/30 to-orange-500/80"
                     style={{ clipPath: 'polygon(0% 100%, 0% 60%, 10% 55%, 20% 40%, 30% 35%, 40% 50%, 50% 45%, 60% 30%, 70% 35%, 80% 20%, 90% 25%, 100% 15%, 100% 100%)', animationDelay: '1s' }} />
              </div>
              <span ref={el => el && (metricsRef.current['network'] = el)} className="absolute top-3 right-4 text-orange-500 text-lg font-bold drop-shadow-lg">
                43%
              </span>
            </div>
            
            {/* Disk Usage */}
            <div className="bg-blue-900/20 border border-orange-500/30 rounded-xl p-5 xl:p-7 2xl:p-8 backdrop-blur-sm relative overflow-hidden">
              <div className="text-orange-500 text-xs font-semibold uppercase tracking-wider mb-4 opacity-90">
                Disk Usage
              </div>
              <div className="h-20 xl:h-24 2xl:h-28 relative overflow-hidden">
                <div className="graph-line absolute bottom-0 w-full h-full bg-gradient-to-t from-orange-500/30 to-orange-500/80"
                     style={{ clipPath: 'polygon(0% 100%, 0% 85%, 10% 80%, 20% 70%, 30% 75%, 40% 60%, 50% 65%, 60% 50%, 70% 55%, 80% 40%, 90% 45%, 100% 35%, 100% 100%)', animationDelay: '1.5s' }} />
              </div>
              <span ref={el => el && (metricsRef.current['disk'] = el)} className="absolute top-3 right-4 text-orange-500 text-lg font-bold drop-shadow-lg">
                78%
              </span>
            </div>
          </div>
        </div>

        {/* Center Divider */}
        <div className="absolute left-1/2 top-0 w-0.5 h-full bg-gradient-to-b from-transparent via-orange-500/50 to-transparent transform -translate-x-1/2 z-10" />

        {/* Headline Overlay */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center z-20 text-white max-w-4xl xl:max-w-5xl 2xl:max-w-6xl px-10 xl:px-16 2xl:px-20 py-10 xl:py-14 2xl:py-16 bg-black/40 backdrop-blur-md rounded-3xl border border-white/10">
          <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl font-extrabold mb-6 xl:mb-8 2xl:mb-10 leading-tight">
            The{' '}
            <span style={{ fontFamily: "'Anurati', sans-serif", color: '#f15b22' }}>
              Tech Power Harness
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl xl:text-3xl 2xl:text-4xl text-gray-200 mb-8 xl:mb-12 2xl:mb-14 leading-relaxed">
            We build cutting-edge web and mobile applications that scale with your business
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Button 
              size="lg" 
              className="text-base px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-lg hover:shadow-orange-500/25 transition-all duration-300 transform hover:-translate-y-1"
              onClick={() => scrollToSection('contact')}
            >
              Start Your Project
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="text-base px-8 py-4 group border-orange-500/20 text-orange-500 hover:bg-orange-500/5 hover:border-orange-500/40 backdrop-blur-sm"
              onClick={() => scrollToSection('portfolio')}
            >
              <Play className="mr-2 h-4 w-4" />
              View Our Work
            </Button>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap justify-center items-center gap-6 text-sm text-gray-300">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>50+ Projects Delivered</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>7+ Years Experience</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span>100% Client Satisfaction</span>
            </div>
          </div>
        </div>

        {/* Mobile responsive adjustments */}
        <div className="md:hidden absolute inset-0 flex flex-col">
          <div className="flex-1 bg-gradient-to-br from-gray-900 to-gray-700" />
          <div className="flex-1 bg-gradient-to-bl from-gray-900 to-blue-900" />
          <div className="absolute left-0 top-1/2 w-full h-0.5 bg-gradient-to-r from-transparent via-orange-500/50 to-transparent transform -translate-y-1/2" />
        </div>
      </section>
    </>
  );
};

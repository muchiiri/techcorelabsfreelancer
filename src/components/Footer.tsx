import React from 'react';
import { Github, Twitter, Linkedin, Mail, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-card border-t border-border relative">
      {/* Scroll to top button */}
      <Button
        onClick={scrollToTop}
        className="absolute -top-6 right-6 w-12 h-12 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-lg p-0"
      >
        <ArrowUp className="w-5 h-5" />
      </Button>

      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <img 
                src="/logo-nobg.png" 
                alt="Techcore Labs Logo" 
                className="h-10 w-auto object-contain"
              />
              <span className="text-2xl font-bold">
                <span style={{ color: '#f97316' }}>Techcore</span>
                <span style={{ color: '#4fb9bc' }}> Labs</span>
              </span>
            </div>
            <p className="text-muted-foreground mb-6 max-w-md">
              Transforming ideas into powerful digital solutions. We build cutting-edge web and mobile applications that scale with your business.
            </p>
            <div className="flex gap-4">
              <Button variant="outline" size="sm" className="p-2">
                <Github className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" className="p-2">
                <Twitter className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" className="p-2">
                <Linkedin className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" className="p-2">
                <Mail className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Services</h3>
            <ul className="space-y-2">
              <li><a href="#services" className="text-muted-foreground hover:text-orange-500 transition-colors">Web Development</a></li>
              <li><a href="#services" className="text-muted-foreground hover:text-orange-500 transition-colors">Mobile Apps</a></li>
              <li><a href="#services" className="text-muted-foreground hover:text-orange-500 transition-colors">UI/UX Design</a></li>
              <li><a href="#services" className="text-muted-foreground hover:text-orange-500 transition-colors">Cloud Solutions</a></li>
              <li><a href="#services" className="text-muted-foreground hover:text-orange-500 transition-colors">AI/ML Integration</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Company</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-muted-foreground hover:text-orange-500 transition-colors">About Us</a></li>
              <li><a href="#portfolio" className="text-muted-foreground hover:text-orange-500 transition-colors">Portfolio</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-orange-500 transition-colors">Careers</a></li>
              <li><a href="#contact" className="text-muted-foreground hover:text-orange-500 transition-colors">Contact</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-orange-500 transition-colors">Blog</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-muted-foreground text-sm">
              © 2024 Techcore Labs. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm">
              <a href="#" className="text-muted-foreground hover:text-orange-500 transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-muted-foreground hover:text-orange-500 transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-muted-foreground hover:text-orange-500 transition-colors">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
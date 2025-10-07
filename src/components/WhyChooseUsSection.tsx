import React from 'react';
import { Clock, Award, Users, Zap, Shield, TrendingUp } from 'lucide-react';

interface Stat {
  icon: React.ReactNode;
  value: string;
  label: string;
  description: string;
}

const stats: Stat[] = [
  {
    icon: <Clock className="w-8 h-8" />,
    value: "10+",
    label: "Years Experience",
    description: "Combined experience in cutting-edge technologies"
  },
  {
    icon: <Award className="w-8 h-8" />,
    value: "50+",
    label: "Projects Delivered",
    description: "Successfully completed projects across industries"
  },
  {
    icon: <Users className="w-8 h-8" />,
    value: "24/7",
    label: "Support",
    description: "Round-the-clock support and maintenance"
  },
  {
    icon: <Zap className="w-8 h-8" />,
    value: "Agile",
    label: "Methodology",
    description: "Fast, iterative development process"
  },
  {
    icon: <Shield className="w-8 h-8" />,
    value: "100%",
    label: "Client Satisfaction",
    description: "Perfect track record of happy clients"
  },
  {
    icon: <TrendingUp className="w-8 h-8" />,
    value: "2x",
    label: "Faster Delivery",
    description: "Accelerated development with proven frameworks"
  }
];

export const WhyChooseUsSection: React.FC = () => {
  return (
    <section className="py-24 px-6 bg-muted/30">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Why Choose{' '}
            <span style={{ color: '#4fb9bc' }}>
              Techcore Labs
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            We combine technical expertise with business acumen to deliver solutions that drive real results
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {stats.map((stat, index) => (
            <div 
              key={index}
              className="group relative p-8 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 hover:border-orange-500/20 transition-all duration-300 hover:shadow-xl text-center"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-blue-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl mx-auto mb-6 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300">
                  {stat.icon}
                </div>

                <div className="text-4xl font-bold text-foreground mb-2 group-hover:text-orange-500 transition-colors duration-300">
                  {stat.value}
                </div>

                <h3 className="text-xl font-semibold text-foreground mb-3">
                  {stat.label}
                </h3>

                <p className="text-muted-foreground">
                  {stat.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="max-w-4xl mx-auto p-8 rounded-2xl bg-gradient-to-r from-orange-500/10 to-blue-500/10 border border-orange-500/20">
            <h3 className="text-2xl font-bold text-foreground mb-4">
              Ready to Transform Your Business?
            </h3>
            <p className="text-lg text-muted-foreground mb-6">
              Join the growing list of businesses that trust Techcore Labs to deliver exceptional digital solutions.
            </p>
            <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Enterprise-grade security</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Scalable architecture</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <span>Ongoing support</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
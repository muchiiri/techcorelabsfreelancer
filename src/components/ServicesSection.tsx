import React from 'react';
import { 
  Code2, 
  Palette, 
  Cloud, 
  Zap, 
  Smartphone, 
  Globe, 
  Database, 
  Shield,
  Briefcase,
  Bot,
  Blocks,
  ArrowRight
} from 'lucide-react';

interface ServiceCard {
  icon: React.ReactNode;
  title: string;
  description: string;
  services: string[];
}

const serviceCategories: ServiceCard[] = [
  {
    icon: <Code2 className="w-8 h-8" />,
    title: "Core Development",
    description: "Custom web and mobile applications built with modern technologies",
    services: ["React, Vue.js, Angular development", "Native iOS/Android & cross-platform solutions", "Progressive Web Apps", "RESTful APIs, GraphQL, microservices"]
  },
  {
    icon: <Palette className="w-8 h-8" />,
    title: "Design & Experience",
    description: "User-centered design that drives engagement and conversion",
    services: ["User research, wireframing, prototyping", "Logo design, style guides, visual systems", "Seamless experience across all devices"]
  },
  {
    icon: <Cloud className="w-8 h-8" />,
    title: "Technical Infrastructure",
    description: "Scalable, secure, and performant backend solutions",
    services: ["AWS, Google Cloud, Azure deployment", "Automated testing, deployment pipelines", "Speed, security, scalability optimization", "SQL, NoSQL, data management"]
  },
  {
    icon: <Zap className="w-8 h-8" />,
    title: "Specialized Solutions",
    description: "Cutting-edge technologies for modern business needs",
    services: ["Payment integration, inventory management", "CRM, ERP, business automation", "Smart features, data analytics", "Web3, smart contracts, DApps"]
  }
];

export const ServicesSection: React.FC = () => {
  return (
    <section id="services" className="py-24 px-6 relative overflow-hidden">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Our{' '}
            <span style={{ color: '#4fb9bc' }}>
              Services
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            From concept to deployment, we provide end-to-end solutions that transform your ideas into powerful digital experiences
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {serviceCategories.map((category, index) => (
            <div 
              key={index}
              className="group relative p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-orange-500/20 transition-all duration-300 hover:shadow-2xl hover:shadow-orange-500/10"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-blue-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg">
                    {category.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">{category.title}</h3>
                </div>

                <p className="text-muted-foreground mb-6 text-lg">
                  {category.description}
                </p>

                <ul className="space-y-3">
                  {category.services.map((service, serviceIndex) => (
                    <li key={serviceIndex} className="flex items-start gap-3">
                      <ArrowRight className="w-4 h-4 text-orange-500 mt-1 flex-shrink-0" />
                      <span className="text-foreground">{service}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 pt-6 border-t border-border/50">
                  <button className="text-orange-500 hover:text-orange-600 font-semibold flex items-center gap-2 group-hover:gap-3 transition-all duration-300">
                    Learn More
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
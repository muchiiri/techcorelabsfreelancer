import React from 'react';
import { Search, Palette, Code, Rocket } from 'lucide-react';

interface ProcessStep {
  icon: React.ReactNode;
  title: string;
  description: string;
  details: string[];
}

const processSteps: ProcessStep[] = [
  {
    icon: <Search className="w-8 h-8" />,
    title: "Discovery",
    description: "Understanding your vision and requirements",
    details: [
      "Stakeholder interviews and requirement gathering",
      "Market research and competitive analysis", 
      "Technical feasibility assessment",
      "Project scope and timeline definition"
    ]
  },
  {
    icon: <Palette className="w-8 h-8" />,
    title: "Design",
    description: "Creating intuitive, beautiful user experiences",
    details: [
      "User journey mapping and wireframing",
      "Visual design and brand integration",
      "Interactive prototypes and testing",
      "Design system development"
    ]
  },
  {
    icon: <Code className="w-8 h-8" />,
    title: "Development", 
    description: "Building with cutting-edge technologies",
    details: [
      "Agile development methodology",
      "Clean, scalable code architecture",
      "Continuous integration and testing",
      "Regular progress updates and demos"
    ]
  },
  {
    icon: <Rocket className="w-8 h-8" />,
    title: "Launch & Support",
    description: "Deployment and ongoing maintenance",
    details: [
      "Production deployment and monitoring",
      "Performance optimization and security",
      "User training and documentation",
      "24/7 support and maintenance"
    ]
  }
];

export const ProcessSection: React.FC = () => {
  return (
    <section id="process" className="py-24 px-6 bg-muted/30">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Our{' '}
            <span style={{ color: '#4fb9bc' }}>
              Process
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            A proven methodology that ensures successful project delivery from initial concept to ongoing support
          </p>
        </div>

        <div className="relative">
          {/* Timeline line */}
          <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-orange-500 to-blue-600 rounded-full"></div>

          <div className="space-y-16">
            {processSteps.map((step, index) => (
              <div 
                key={index}
                className={`flex items-center gap-8 ${
                  index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                }`}
              >
                {/* Content */}
                <div className="flex-1 group">
                  <div className={`p-8 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 hover:border-orange-500/20 transition-all duration-300 hover:shadow-xl ${
                    index % 2 === 0 ? 'md:mr-8' : 'md:ml-8'
                  }`}>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg">
                        {step.icon}
                      </div>
                      <div>
                        <div className="text-sm text-orange-500 font-semibold">Step {index + 1}</div>
                        <h3 className="text-2xl font-bold text-foreground">{step.title}</h3>
                      </div>
                    </div>

                    <p className="text-muted-foreground mb-6 text-lg">
                      {step.description}
                    </p>

                    <ul className="space-y-2">
                      {step.details.map((detail, detailIndex) => (
                        <li key={detailIndex} className="flex items-start gap-3">
                          <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span className="text-foreground">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Timeline dot */}
                <div className="hidden md:block relative z-10">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full shadow-lg flex items-center justify-center">
                    <div className="w-6 h-6 bg-white rounded-full"></div>
                  </div>
                </div>

                {/* Spacer for alternating layout */}
                <div className="flex-1 hidden md:block"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
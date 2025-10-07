import React from 'react';
import { ExternalLink, Github, TrendingUp, Users, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Project {
  title: string;
  description: string;
  image: string;
  technologies: string[];
  metrics: {
    icon: React.ReactNode;
    label: string;
    value: string;
  }[];
  links: {
    live?: string;
    github?: string;
  };
}

const projects: Project[] = [
  {
    title: "E-Commerce Platform",
    description: "A full-stack e-commerce solution with advanced analytics, inventory management, and seamless payment integration.",
    image: "/ecommerce-project.jpg",
    technologies: ["React", "Node.js", "PostgreSQL", "Stripe", "AWS"],
    metrics: [
      { icon: <TrendingUp className="w-4 h-4" />, label: "Sales Increase", value: "300%" },
      { icon: <Users className="w-4 h-4" />, label: "Active Users", value: "10K+" },
      { icon: <Zap className="w-4 h-4" />, label: "Page Load", value: "<2s" }
    ],
    links: {
      live: "#",
      github: "#"
    }
  },
  {
    title: "FinTech Mobile App",
    description: "A secure mobile banking application with biometric authentication, real-time transactions, and AI-powered insights.",
    image: "/fintech-project.jpg",
    technologies: ["React Native", "Python", "MongoDB", "Firebase", "ML"],
    metrics: [
      { icon: <Users className="w-4 h-4" />, label: "Downloads", value: "50K+" },
      { icon: <TrendingUp className="w-4 h-4" />, label: "User Rating", value: "4.8/5" },
      { icon: <Zap className="w-4 h-4" />, label: "Security Score", value: "99%" }
    ],
    links: {
      live: "#"
    }
  },
  {
    title: "Logistics Real Time System",
    description: "Our Solution: Navicus360 is a comprehensive logistics management platform with real-time tracking, route optimization, and fleet management capabilities.",
    image: "/logistics-project.jpg",
    technologies: ["Vue.js", "Laravel", "MySQL", "GPS API", "Docker"],
    metrics: [
      { icon: <Users className="w-4 h-4" />, label: "Fleet Size", value: "500+" },
      { icon: <TrendingUp className="w-4 h-4" />, label: "Efficiency", value: "75%" },
      { icon: <Zap className="w-4 h-4" />, label: "Uptime", value: "99.9%" }
    ],
    links: {
      live: "#",
      github: "#"
    }
  }
];

export const PortfolioSection: React.FC = () => {
  return (
    <section id="portfolio" className="py-24 px-6">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Our{' '}
            <span style={{ color: '#4fb9bc' }}>
              Portfolio
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Discover how we've helped businesses transform their ideas into successful digital solutions
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <div 
              key={index}
              className="group relative rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-orange-500/20 transition-all duration-300 hover:shadow-2xl hover:shadow-orange-500/10 overflow-hidden"
            >
              {/* Project Image */}
              <div className="relative overflow-hidden">
                <img 
                  src={project.image} 
                  alt={project.title}
                  className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    // Fallback to placeholder if image fails to load
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const fallback = target.nextElementSibling as HTMLElement;
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
                <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 hidden items-center justify-center">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-blue-600 rounded-lg mx-auto mb-2 flex items-center justify-center">
                      <div className="w-6 h-6 bg-white rounded transform rotate-45"></div>
                    </div>
                    <p className="text-sm text-muted-foreground">Project Preview</p>
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="text-xl font-bold text-foreground mb-3">{project.title}</h3>
                <p className="text-muted-foreground mb-4 line-clamp-3">{project.description}</p>

                {/* Technologies */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.technologies.map((tech, techIndex) => (
                    <span 
                      key={techIndex}
                      className="px-2 py-1 text-xs bg-orange-500/10 text-orange-600 rounded-full border border-orange-500/20"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {project.metrics.map((metric, metricIndex) => (
                    <div key={metricIndex} className="text-center">
                      <div className="flex items-center justify-center mb-1 text-orange-500">
                        {metric.icon}
                      </div>
                      <div className="text-sm font-bold text-foreground">{metric.value}</div>
                      <div className="text-xs text-muted-foreground">{metric.label}</div>
                    </div>
                  ))}
                </div>

                {/* Links */}
                <div className="flex gap-3">
                  {project.links.live && (
                    <Button variant="outline" size="sm" className="flex-1">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Live Demo
                    </Button>
                  )}
                  {project.links.github && (
                    <Button variant="outline" size="sm" className="flex-1">
                      <Github className="w-4 h-4 mr-2" />
                      Code
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button variant="outline" size="lg" className="border-orange-500/20 text-orange-500 hover:bg-orange-500/5">
            View All Projects
            <ExternalLink className="ml-2 w-4 h-4" />
          </Button>
        </div>
      </div>
    </section>
  );
};
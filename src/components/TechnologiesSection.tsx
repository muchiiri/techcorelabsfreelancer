import React from 'react';

// Import company logos
import reactLogo from '@/assets/react-logo.svg';
import vueLogo from '@/assets/vue-logo.svg';
import angularLogo from '@/assets/angular-logo.svg';
import typescriptLogo from '@/assets/typescript-logo.svg';
import reactNativeLogo from '@/assets/react-logo.svg'; // Using React logo as fallback
import flutterLogo from '@/assets/flutter-logo.svg';
import swiftLogo from '@/assets/swift-logo.svg';
import kotlinLogo from '@/assets/kotlin-logo.svg';
import nodejsLogo from '@/assets/nodejs-logo.svg';
import pythonLogo from '@/assets/python-logo.svg';
import javaLogo from '@/assets/java-logo.svg';
import dotnetLogo from '@/assets/dotnet-logo.svg';
import awsLogo from '@/assets/aws-logo.svg';
import gcpLogo from '@/assets/gcp-logo.svg';
import azureLogo from '@/assets/azure-logo.svg';
import vercelLogo from '@/assets/vercel-logo.svg';
import postgresqlLogo from '@/assets/postgresql-logo.svg';
import mongodbLogo from '@/assets/mongodb-logo.svg';
import redisLogo from '@/assets/redis-logo.svg';
import mysqlLogo from '@/assets/mysql-logo.svg';
import dockerLogo from '@/assets/docker-logo.svg';
import kubernetesLogo from '@/assets/kubernetes-logo.svg';
import gitLogo from '@/assets/git-logo.svg';
import jenkinsLogo from '@/assets/jenkins-logo.svg';

interface Technology {
  name: string;
  logo: string;
  category: string;
}

const technologies: Technology[] = [
  // Frontend
  { name: "React", logo: reactLogo, category: "Frontend" },
  { name: "Vue.js", logo: vueLogo, category: "Frontend" },
  { name: "Angular", logo: angularLogo, category: "Frontend" },
  { name: "TypeScript", logo: typescriptLogo, category: "Frontend" },
  
  // Mobile
  { name: "React Native", logo: reactNativeLogo, category: "Mobile" },
  { name: "Flutter", logo: flutterLogo, category: "Mobile" },
  { name: "Swift", logo: swiftLogo, category: "Mobile" },
  { name: "Kotlin", logo: kotlinLogo, category: "Mobile" },
  
  // Backend
  { name: "Node.js", logo: nodejsLogo, category: "Backend" },
  { name: "Python", logo: pythonLogo, category: "Backend" },
  { name: "Java", logo: javaLogo, category: "Backend" },
  { name: ".NET", logo: dotnetLogo, category: "Backend" },
  
  // Cloud
  { name: "AWS", logo: awsLogo, category: "Cloud" },
  { name: "Google Cloud", logo: gcpLogo, category: "Cloud" },
  { name: "Azure", logo: azureLogo, category: "Cloud" },
  { name: "Vercel", logo: vercelLogo, category: "Cloud" },
  
  // Databases
  { name: "PostgreSQL", logo: postgresqlLogo, category: "Database" },
  { name: "MongoDB", logo: mongodbLogo, category: "Database" },
  { name: "Redis", logo: redisLogo, category: "Database" },
  { name: "MySQL", logo: mysqlLogo, category: "Database" },
  
  // Tools
  { name: "Docker", logo: dockerLogo, category: "Tools" },
  { name: "Kubernetes", logo: kubernetesLogo, category: "Tools" },
  { name: "Git", logo: gitLogo, category: "Tools" },
  { name: "Jenkins", logo: jenkinsLogo, category: "Tools" }
];

const categories = ["Frontend", "Mobile", "Backend", "Cloud", "Database", "Tools"];

export const TechnologiesSection: React.FC = () => {
  return (
    <section id="technologies" className="py-16 px-6">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Our{' '}
            <span style={{ color: '#4fb9bc' }}>
              Technologies
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            We stay at the forefront of technology to deliver modern, efficient, and scalable solutions
          </p>
        </div>

        <div className="space-y-8">
          {categories.map((category, categoryIndex) => (
            <div key={category} className="text-center">
              <h3 className="text-xl font-bold text-foreground mb-6">{category}</h3>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                {technologies
                  .filter(tech => tech.category === category)
                  .map((tech, index) => (
                    <div 
                      key={tech.name}
                      className="group p-4 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-[#4fb9bc]/30 transition-all duration-300 hover:shadow-lg hover:shadow-[#4fb9bc]/10 hover:-translate-y-1"
                      style={{
                        animationDelay: `${index * 100}ms`
                      }}
                    >
                      <div className="w-12 h-12 mx-auto mb-3 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                        <img 
                          src={tech.logo} 
                          alt={`${tech.name} logo`} 
                          className="w-10 h-10 object-contain"
                        />
                      </div>
                      <h4 className="text-sm font-semibold text-foreground group-hover:text-[#4fb9bc] transition-colors duration-300">
                        {tech.name}
                      </h4>
                    </div>
                  ))
                }
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <div className="max-w-4xl mx-auto p-6 rounded-2xl bg-[#4fb9bc]/10 border border-[#4fb9bc]/20">
            <h3 className="text-xl font-bold text-foreground mb-3">
              Always Learning, Always Evolving
            </h3>
            <p className="text-base text-muted-foreground">
              Our team continuously updates their skills with the latest technologies and best practices to ensure your project benefits from cutting-edge solutions.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
import { l } from './types';

export type SkillTone = 'cyan' | 'magenta' | 'yellow' | 'purple' | 'orange';

export const skillCategories = [
  {
    id: 'front-end',
    code: 'FE',
    tone: 'cyan',
    core: true,
    name: l('Front-end', 'Front-end'),
    description: l(
      'Interfaces escaláveis com foco em UX, performance e design systems.',
      'Scalable interfaces focused on UX, performance and design systems.',
    ),
    items: ['Angular', 'Angular Signals', 'TypeScript', 'RxJS', 'NgRx', 'React', 'Next.js', 'Nx', 'Microfrontends', 'SASS'],
  },
  {
    id: 'back-end',
    code: 'BE',
    tone: 'magenta',
    core: true,
    name: l('Back-end', 'Back-end'),
    description: l(
      'APIs e microsserviços seguros, com clean code e design patterns.',
      'Secure APIs and microservices with clean code and design patterns.',
    ),
    items: ['Java', 'Spring Boot', 'Node.js', 'NestJS', 'Express', 'C#', '.NET / ASP.NET Core', 'Entity Framework Core', 'PHP / Laravel'],
  },
  {
    id: 'data',
    code: 'DB',
    tone: 'yellow',
    core: false,
    name: l('Dados & Mensageria', 'Data & Messaging'),
    description: l(
      'Modelagem relacional, cache e eventos para sistemas em tempo real.',
      'Relational modeling, caching and events for real-time systems.',
    ),
    items: ['SQL Server', 'PostgreSQL', 'MySQL', 'DynamoDB', 'Redis', 'Kafka'],
  },
  {
    id: 'cloud',
    code: 'OPS',
    tone: 'purple',
    core: false,
    name: l('Cloud & DevOps', 'Cloud & DevOps'),
    description: l(
      'Serverless e containers na AWS e Azure, com deploy resiliente e escalável.',
      'Serverless and containers on AWS and Azure, with resilient, scalable delivery.',
    ),
    items: ['Microsoft Azure', 'Azure DevOps', 'AWS', 'Lambda', 'Docker', 'Kubernetes'],
  },
  {
    id: 'quality',
    code: 'QA',
    tone: 'cyan',
    core: false,
    name: l('Qualidade & Testes', 'Quality & Testing'),
    description: l(
      'Testes automatizados como parte do fluxo, não como etapa final.',
      'Automated tests as part of the flow, not as a final step.',
    ),
    items: ['Jest', 'Cypress', 'Jasmine', 'Testing Library', 'JUnit', 'Mockito', 'PHPUnit', 'Behat'],
  },
  {
    id: 'mobile',
    code: 'MOB',
    tone: 'orange',
    core: false,
    name: l('Mobile', 'Mobile'),
    description: l(
      'Apps híbridos e multiplataforma, do simples ao complexo.',
      'Hybrid and cross-platform apps, from simple to complex.',
    ),
    items: ['React Native', 'Ionic', 'Cordova'],
  },
] as const;

/** Itens do ticker do hero (os de IA ganham destaque). */
export const tickerItems = [
  { label: 'Angular' },
  { label: 'React' },
  { label: 'Node.js' },
  { label: 'Java' },
  { label: 'Spring Boot' },
  { label: 'TypeScript' },
  { label: 'Azure' },
  { label: 'Claude Code', ai: true },
  { label: 'MCP', ai: true },
  { label: 'LangGraph', ai: true },
  { label: 'NestJS' },
  { label: 'Kubernetes' },
  { label: 'OpenSpec', ai: true },
  { label: 'PostgreSQL' },
] as const;

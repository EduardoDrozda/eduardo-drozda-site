import { l, type Localized } from './types';

export type ProjectKind = 'business' | 'health' | 'education' | 'website';

export interface Project {
  slug: string;
  title: string;
  featured: boolean;
  /** Projeto com IA em produção (usado no FAQ e nos dados estruturados). */
  usesAi: boolean;
  kind: ProjectKind;
  /** Empresa por trás do projeto (badge ciano). */
  client?: string;
  /** Produto próprio do `client` (badge "Produto"); senão, projeto entregue por ele (badge "Projeto"). */
  ownProduct?: boolean;
  tagline: Localized<string>;
  /** Papel do Eduardo no projeto. */
  role: Localized<string>;
  description: Localized<string>;
  features: Localized<string[]>;
  stack: string[];
  /** Tag de destaque (chip magenta). */
  highlightTag: Localized<string>;
  /** Ausente quando o projeto não tem endereço público. */
  url?: string;
  /** Ausente quando não há screenshot (usa capa decorativa). */
  image?: {
    src: string;
    width: number;
    height: number;
    alt: Localized<string>;
    /** Lado mantido quando a janela 16:9 dos cards da home corta as laterais (padrão: centro). */
    focus?: 'left' | 'right';
  };
  year?: number;
}

const endToEnd = l(
  'Arquitetei e desenvolvi de ponta a ponta: front-end, back-end e infraestrutura.',
  'Architected and developed end to end: front end, back end and infrastructure.',
);

/** Ordem de exibição: Orbit (destaque), Sr. Maromba, IntraAct, Recruta Simples, Jaque Rosa. */
export const projects: Project[] = [
  {
    slug: 'scalare-orbit',
    title: 'Scalare Orbit',
    featured: true,
    usesAi: true,
    kind: 'business',
    client: 'Scalare',
    ownProduct: true,
    tagline: l('Agente de IA para relacionamento com clientes', 'AI agent for customer relationships'),
    role: endToEnd,
    description: l(
      'Agente de IA em Node.js e TypeScript que atende clientes pelo WhatsApp a qualquer hora: consulta a agenda, confirma e remarca horários e preenche vagas com a fila de encaixe. Usa LangGraph e DeepSeek para interpretar pedidos e coordenar os fluxos de encaixe, pós-venda e transferência para a equipe.',
      'Node.js and TypeScript AI agent that serves customers over WhatsApp around the clock: it checks availability, confirms and reschedules appointments and fills openings from the waitlist. It uses LangGraph and DeepSeek to interpret requests and coordinate waitlist, post-sales follow-up and handoffs to staff.',
    ),
    features: {
      'pt-BR': [
        'Atendimento 24/7 via WhatsApp',
        'Agenda, confirmação e reagendamento automáticos',
        'Fila de encaixe que mantém a agenda cheia',
        'Painel da equipe com handoff humano a qualquer momento',
      ],
      en: [
        '24/7 customer service over WhatsApp',
        'Automatic scheduling, confirmation and rescheduling',
        'Waitlist that keeps the calendar full',
        'Team dashboard with human handoff at any time',
      ],
    },
    stack: ['Node.js', 'TypeScript', 'LangGraph', 'DeepSeek', 'WhatsApp'],
    highlightTag: l('Agente de IA', 'AI agent'),
    url: 'https://www.scalaredata.com/orbit',
    image: {
      src: '/images/projects/scalare-orbit.jpg',
      width: 800,
      height: 500,
      alt: l(
        'Página do Scalare Orbit com o painel de agendamentos do agente de IA.',
        'Scalare Orbit page showing the AI agent appointment dashboard.',
      ),
    },
  },
  {
    slug: 'sr-maromba',
    title: 'Sr. Maromba',
    featured: false,
    usesAi: true,
    kind: 'health',
    tagline: l('App de treino e nutrição assistido por IA', 'AI-assisted workout and nutrition app'),
    role: l(
      'Desenvolvi o app (mobile e web) e o back-end em microsserviços com C# e .NET no Microsoft Azure.',
      'Built the app (mobile and web) and the microservices back end with C# and .NET on Microsoft Azure.',
    ),
    description: l(
      'App em que alunos tiram dúvidas sobre treino e dieta e registram refeições por foto. A IA apoia personal trainers e nutricionistas, que aprovam as orientações antes de chegarem ao aluno.',
      'App where students ask about workouts and nutrition and log meals with photos. The AI assists personal trainers and nutritionists, who approve its recommendations before they reach the student.',
    ),
    features: {
      'pt-BR': [
        'Dúvidas de treino e dieta respondidas com IA',
        'Registro de refeições por foto',
        'Orientações aprovadas por profissionais',
        'Apps mobile (React Native) e web (React)',
      ],
      en: [
        'Workout and nutrition questions answered with AI',
        'Meal logging with photos',
        'Recommendations approved by professionals',
        'Mobile (React Native) and web (React) apps',
      ],
    },
    stack: ['C#', '.NET', 'Microservices', 'Microsoft Azure', 'React', 'React Native'],
    highlightTag: l('IA com aprovação humana', 'Human-approved AI'),
    image: {
      src: '/images/projects/sr-maromba-capa.png',
      width: 1920,
      height: 1080,
      alt: l(
        'Capa do Sr. Maromba: um haltere em forma de bigode sobre fundo laranja, com o slogan “Um parceiro de nutrição e treino que acompanha, lembra e cobra.”',
        'Sr. Maromba cover: a mustache-shaped dumbbell on an orange background, with the tagline “Um parceiro de nutrição e treino que acompanha, lembra e cobra.”',
      ),
    },
  },
  {
    slug: 'intraact',
    title: 'IntraAct Brasil',
    featured: false,
    usesAi: true,
    kind: 'education',
    client: 'Scalare',
    tagline: l('Gestão escolar e avaliação de alfabetização com IA', 'School management and literacy assessment with AI'),
    role: endToEnd,
    description: l(
      'Sistema para escolas que adotam o método IntraAct gerenciarem turmas, alunos, avaliações e notas, com um agente de IA que auxilia nos cadastros e um leitor de gabaritos em Python com reconhecimento óptico de marcas (OMR) em fotos e PDFs. O método está presente em 67 redes e municípios e beneficia mais de 53 mil estudantes.',
      'School management system for schools using the IntraAct method to manage classes, students, assessments and grades, with an AI agent that assists with registration and a Python answer-sheet reader using optical mark recognition (OMR) on photos and PDFs. The method is used by 67 school networks and municipalities and benefits over 53,000 students.',
    ),
    features: {
      'pt-BR': [
        'Gestão de turmas, alunos, avaliações e notas',
        'Agente de IA para auxiliar nos cadastros',
        'Leitura de gabaritos por foto ou PDF (OMR)',
        'Em uso em 67 redes e municípios',
      ],
      en: [
        'Classes, students, assessments and grades',
        'AI agent that assists with registration',
        'Answer-sheet reading from photos or PDFs (OMR)',
        'Used by 67 school networks and municipalities',
      ],
    },
    stack: ['Angular', 'Node.js', 'NestJS', '.NET', 'Python', 'OMR'],
    highlightTag: l('IA + OMR', 'AI + OMR'),
    url: 'https://intraactbrasil.com.br/',
    image: {
      src: '/images/projects/intraact.jpg',
      width: 800,
      height: 505,
      alt: l(
        'Página inicial da IntraAct Brasil sobre alfabetização para redes de ensino.',
        'IntraAct Brasil home page about literacy for school networks.',
      ),
    },
  },
  {
    slug: 'recruta-simples',
    title: 'Recruta Simples',
    featured: false,
    usesAi: true,
    kind: 'business',
    client: 'Scalare',
    tagline: l('Triagem de candidatos com IA', 'AI-powered candidate screening'),
    role: l(
      'Atuei na automação da triagem: leitura de currículos com IA, bot de entrevistas iniciais e chat de WhatsApp para recrutadores.',
      'Automated candidate screening: AI résumé reading, an initial-interview bot and a WhatsApp chat for recruiters.',
    ),
    description: l(
      'Plataforma que divulga vagas em mais de 100 sites e centraliza as candidaturas. Em nome da Scalare, desenvolvemos a leitura de currículos com IA, um bot para entrevistas iniciais e coleta de informações e um chat de WhatsApp integrado para que recrutadores gerenciem os processos seletivos, com lembretes e templates.',
      'Recruiting platform that posts jobs on 100+ sites and centralizes applications. On behalf of Scalare, we built AI résumé screening, a bot for initial interviews and candidate intake, and an integrated WhatsApp chat so recruiters can manage hiring processes with reminders and templates.',
    ),
    features: {
      'pt-BR': [
        'Divulgação de vagas em 100+ sites',
        'Leitura de currículos com IA',
        'Bot de entrevistas iniciais',
        'Chat de WhatsApp para recrutadores',
      ],
      en: [
        'Job posting on 100+ sites',
        'AI résumé screening',
        'Initial-interview bot',
        'WhatsApp chat for recruiters',
      ],
    },
    stack: ['AWS', 'Angular', 'Node.js', 'Nx', 'WhatsApp'],
    highlightTag: l('WhatsApp', 'WhatsApp'),
    url: 'https://www.recrutasimples.com.br/',
    image: {
      src: '/images/projects/recruta-simples.png',
      width: 1900,
      height: 908,
      alt: l('Página inicial do Recruta Simples.', 'Recruta Simples home page.'),
      focus: 'left',
    },
  },
  {
    slug: 'jaque-rosa',
    title: 'Jaque Rosa',
    featured: false,
    usesAi: false,
    kind: 'website',
    tagline: l('Landing page de mentoria holística', 'Holistic mentoring landing page'),
    role: l('Desenvolvi a landing page em WordPress.', 'Built the landing page with WordPress.'),
    description: l(
      'Landing page em WordPress desenvolvida para destacar a mentoria holística da Jaque Rosa, reforçando autoridade, depoimentos e conversão.',
      "WordPress landing page created to highlight Jaque Rosa's holistic mentorship, combining authority, testimonials and conversion-focused storytelling.",
    ),
    features: {
      'pt-BR': ['Apresentação da mentoria e da mentora', 'Depoimentos de clientes', 'Chamadas para conversão'],
      en: ['Mentorship and mentor presentation', 'Client testimonials', 'Conversion-focused calls to action'],
    },
    stack: ['WordPress', 'PHP', 'CSS', 'jQuery'],
    highlightTag: l('Landing page', 'Landing page'),
    url: 'https://ffadasabrina.com.br/',
    image: {
      src: '/images/projects/ffadasabrina_desktop.png',
      width: 1904,
      height: 880,
      alt: l('Visualização desktop do site Jaque Rosa.', 'Desktop view of the Jaque Rosa website.'),
    },
  },
];

export const careerHighlights = [
  {
    id: 'picpay',
    metric: '50M+',
    tone: 'yellow',
    company: 'PicPay · 2022–2024',
    title: 'Herodash',
    text: l(
      'Plataforma interna usada por 100+ atendentes no suporte de uma instituição com 50M+ usuários.',
      'Internal platform used by 100+ agents supporting a company with 50M+ users.',
    ),
    stack: ['Angular', 'NgRx', 'NestJS', 'Nx'],
  },
  {
    id: 'casas-bahia',
    metric: '900+',
    tone: 'cyan',
    company: 'Casas Bahia · FCamara',
    title: 'Vendedor Online & Vende Mais',
    text: l(
      'Plataforma de vendas para 900+ lojas, com leads, pós-venda, busca inteligente e chatbots com IA.',
      'Sales platform for 900+ stores, with leads, post-sales, intelligent search and AI chatbots.',
    ),
    stack: ['Angular Signals', 'Java / Spring', 'React', 'Chatbots'],
  },
  {
    id: 'nipponflex',
    metric: 'R$ 1M+',
    tone: 'magenta',
    company: 'UDS · Nipponflex',
    title: 'Loja e-Energy',
    text: l(
      'Loja virtual da Nipponflex que gerou mais de R$ 1 milhão em vendas nos 4 primeiros dias.',
      'Nipponflex online store that generated over BRL 1 million in sales in its first 4 days.',
    ),
    stack: ['Vue', 'Laravel', 'Docker'],
  },
] as const;

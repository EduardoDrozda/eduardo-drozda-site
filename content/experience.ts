import { l, type Localized, type YearMonth } from './types';

export interface Experience {
  id: string;
  company: string;
  /** Clientes atendidos (exibidos junto da empresa). */
  clients: string[];
  role: string;
  start: YearMonth;
  end: YearMonth;
  context: Localized<string>;
  highlights: Localized<string[]>;
  stack: string[];
}

/** Experiências, da mais recente para a mais antiga (currículos PT/EN dez/2026 + LinkedIn). */
export const experiences: Experience[] = [
  {
    id: 'fcamara',
    company: 'FCamara',
    clients: ['Casas Bahia'],
    role: 'Senior Frontend Engineer',
    start: '2025-07',
    end: '2026-08',
    context: l(
      'Times de tecnologia da Casas Bahia (900+ lojas): vendas presenciais e remotas, prospecção de clientes e atendimento digital com IA.',
      'Casas Bahia technology teams (900+ stores): in-store and remote sales, lead prospecting and AI-powered digital support.',
    ),
    highlights: {
      'pt-BR': [
        'Vendedor Online: evoluí a plataforma de vendas dentro e fora das lojas, gestão de carteiras e pós-venda com Angular e Java/Spring, em Microsoft Azure e Azure DevOps.',
        'Plataforma de leads: criei, com Angular Signals e Java/Spring, a ferramenta que mostra leads e possíveis motivos de abandono de compra, dando contexto para os vendedores retomarem a conversa.',
        'Vende Mais: contribuí para a busca inteligente e os chatbots com IA que apoiam o processo de venda.',
        'Chama no Zap: canal de suporte durante a compra no e-commerce, feito com React e ASP.NET.',
      ],
      en: [
        'Vendedor Online: enhanced the in-store and remote sales platform, customer portfolio management and post-sales workflows with Angular and Java/Spring on Microsoft Azure and Azure DevOps.',
        'Leads platform: built, with Angular Signals and Java/Spring, a tool that surfaces leads and possible reasons for abandoned purchases, giving sales associates context for follow-up.',
        'Vende Mais: contributed to the intelligent search and AI chatbots that support the sales process.',
        'Chama no Zap: customer support channel during e-commerce purchases, built with React and ASP.NET.',
      ],
    },
    stack: ['Angular', 'Angular Signals', 'Java', 'Spring', 'React', 'ASP.NET', 'Microsoft Azure', 'Azure DevOps', 'Chatbots'],
  },
  {
    id: 'mottu',
    company: 'Mottu',
    clients: [],
    role: 'Senior Software Engineer',
    start: '2024-07',
    end: '2025-07',
    context: l(
      'Entregas, pagamentos e comissionamento: o Mottu Entregas tinha 2 mil+ lojistas cadastrados em jun/2024 e chegou a 1 milhão de entregas mensais em fev/2025.',
      'Deliveries, payments and commissions: Mottu Entregas had 2,000+ registered merchants in Jun 2024 and reached 1 million monthly deliveries in Feb 2025.',
    ),
    highlights: {
      'pt-BR': [
        'Comissionamento de influenciadores: liderei tecnicamente e desenvolvi integralmente, desde o início do projeto, a plataforma que gerencia comissões de contratos originados por indicações, com Angular e C#/.NET 9.',
        'Mottu Entregas: evoluí a plataforma com interfaces e integrações em Angular, Node.js/NestJS, geolocalização e WebSockets para rastrear motoristas em tempo real em São Paulo e outras regiões.',
        'Integrei BFFs em NestJS a microsserviços C#/.NET Core numa arquitetura distribuída orientada a eventos, com Redis, RabbitMQ, gRPC e Microsoft Azure.',
        'Core de pagamentos: desenvolvi microsserviços em C#/.NET Core responsáveis pelo processamento e gerenciamento de boletos.',
        'Dashboard corporativo: contribuí para o novo dashboard, com serviços .NET Core e NestJS e arquitetura de microfrontends em Angular.',
      ],
      en: [
        'Influencer commissions: technically led and fully developed, from the start of the project, the platform that manages commissions on referral-originated contracts, with Angular and C#/.NET 9.',
        'Mottu Entregas: enhanced the platform with interfaces and integrations in Angular, Node.js/NestJS, geolocation and WebSockets to track drivers in real time in São Paulo and other regions.',
        'Integrated NestJS BFFs with C#/.NET Core microservices in a distributed, event-driven architecture using Redis, RabbitMQ, gRPC and Microsoft Azure.',
        'Payments core: built C#/.NET Core microservices responsible for processing and managing boletos (Brazilian bank slips).',
        'Corporate dashboard: contributed to the new dashboard, with .NET Core and NestJS services and an Angular microfrontend architecture.',
      ],
    },
    stack: ['C#', '.NET Core', 'Angular', 'Node.js', 'NestJS', 'WebSockets', 'gRPC', 'RabbitMQ', 'Redis', 'Microfrontends', 'Microsoft Azure'],
  },
  {
    id: 'picpay',
    company: 'PicPay',
    clients: [],
    role: 'Senior Software Engineer',
    start: '2022-06',
    end: '2024-07',
    context: l(
      'Herodash: plataforma interna de atendimento em tempo real usada por 100+ atendentes, numa instituição com 50M+ usuários.',
      'Herodash: internal real-time customer support platform used by 100+ agents at a company serving 50M+ users.',
    ),
    highlights: {
      'pt-BR': [
        'Evoluí as interfaces em Angular, TypeScript, RxJS e NgRx num workspace Nx, seguindo o Apollo Design System.',
        'Desenvolvi APIs e integrações em Node.js (NestJS, Express) e PHP para a operação de atendimento.',
        'Liderei a adoção de testes automatizados com Jest e Cypress nos fluxos de atendimento, reduzindo problemas em produção.',
      ],
      en: [
        'Enhanced the interfaces with Angular, TypeScript, RxJS and NgRx in an Nx workspace, following the Apollo Design System.',
        'Built APIs and integrations with Node.js (NestJS, Express) and PHP for the support operation.',
        'Led the adoption of automated tests with Jest and Cypress across support workflows, reducing production issues.',
      ],
    },
    stack: ['Angular', 'TypeScript', 'RxJS', 'NgRx', 'Nx', 'Node.js', 'NestJS', 'Express', 'PHP', 'Jest', 'Cypress'],
  },
  {
    id: 'zup',
    company: 'Zup Innovation',
    clients: ['Itaú'],
    role: 'Senior Frontend Engineer',
    start: '2020-06',
    end: '2022-06',
    context: l(
      'Componentes reutilizáveis e jornadas digitais de crédito para o Itaú (30M de clientes digitais).',
      'Reusable components and digital credit journeys for Itaú (30M digital customers).',
    ),
    highlights: {
      'pt-BR': [
        'Biblioteca de formulários dinâmicos em Angular, RxJS e NgRx, reutilizada em jornadas de empréstimo e outros serviços bancários do app.',
        'Simulador de crédito pessoal em React e Next.js.',
        'Jornadas padronizadas com o Voxel Design System e testadas com Jest e Cypress; o projeto também usava Microsoft Azure.',
      ],
      en: [
        'Dynamic form library in Angular, RxJS and NgRx, reused across loan applications and other banking workflows in the app.',
        'Personal loan simulator built with React and Next.js.',
        'Journeys standardized with the Voxel Design System and tested with Jest and Cypress; the project also used Microsoft Azure.',
      ],
    },
    stack: ['Angular', 'RxJS', 'NgRx', 'React', 'Next.js', 'Redux', 'Jest', 'Cypress', 'Microsoft Azure'],
  },
  {
    id: 'objective',
    company: 'Objective Solutions',
    clients: ['ADIQ', 'Banco BS2', 'Rede D’Or'],
    role: 'Software Engineer',
    start: '2019-07',
    end: '2020-06',
    context: l(
      'Pagamentos, varejo e saúde, atuando em front-end, back-end, integrações e mentoria técnica.',
      'Payments, retail and healthcare, working across front end, back end, integrations and technical mentoring.',
    ),
    highlights: {
      'pt-BR': [
        'Gestão financeira, vendas e onboarding para o Banco BS2 e a ADIQ (adquirente que processou cerca de R$ 40,2 bilhões em 2019), com C#, .NET Core, Angular e Microsoft Azure.',
        'Fui referência técnica da equipe na construção do checkout da ADIQ, usado por milhares de clientes, e implementei a internacionalização em React e Redux.',
        'Rede D’Or: agendamento de consultas e resultados de exames no portal do paciente, com Angular Universal, APIs em Node.js/NestJS e integração com WordPress.',
      ],
      en: [
        'Financial management, sales and onboarding features for Banco BS2 and ADIQ (an acquirer that processed about BRL 40.2 billion in 2019) with C#, .NET Core, Angular and Microsoft Azure.',
        'Served as the team’s technical reference while building ADIQ’s checkout, used by thousands of customers, and implemented internationalization with React and Redux.',
        'Rede D’Or: appointment scheduling and exam results in the patient portal, with Angular Universal, Node.js/NestJS APIs and a WordPress integration.',
      ],
    },
    stack: ['C#', '.NET Core', 'Angular', 'NgRx', 'React', 'Redux', 'Node.js', 'NestJS', 'Microsoft Azure'],
  },
  {
    id: 'elotech',
    company: 'Elotech Gestão Pública',
    clients: [],
    role: 'Software Engineer',
    start: '2017-06',
    end: '2019-07',
    context: l(
      'Aplicações web e mobile para gestão pública, numa empresa com 550 clientes em 7 estados.',
      'Web and mobile applications for public administration at a company with 550 clients in 7 states.',
    ),
    highlights: {
      'pt-BR': [
        'Lances simultâneos em tempo real em leilões públicos online, com Node.js, Express, WebSockets e React.',
        'Funcionalidades de gestão de combustíveis com back-end em Java e front-end em React.',
        'Plataforma municipal de acompanhamento de processos, parte de uma iniciativa de desburocratização premiada nacionalmente.',
      ],
      en: [
        'Simultaneous real-time bidding for online public procurement auctions with Node.js, Express, WebSockets and React.',
        'Fuel management features with a Java back end and a React front end.',
        'Municipal process-tracking platform, part of a nationally awarded red-tape reduction initiative.',
      ],
    },
    stack: ['Node.js', 'Express', 'WebSockets', 'React', 'Redux', 'Java', 'Angular', 'React Native'],
  },
  {
    id: 'uds',
    company: 'UDS Tecnologia',
    clients: ['Nipponflex'],
    role: 'Software Engineer',
    start: '2016-02',
    end: '2017-06',
    context: l(
      'Web, e-commerce e mobile para os setores de comércio e turismo.',
      'Web, e-commerce and mobile for retail and travel.',
    ),
    highlights: {
      'pt-BR': [
        'Back-office da Nipponflex com Vue.js, PHP/Laravel, Kafka e Redis, que reduziu em 80% o tempo de atendimento aos vendedores.',
        'Loja e-Energy, o e-commerce da Nipponflex, com Vue.js, Nuxt.js e Laravel: mais de R$ 1 milhão em vendas nos quatro primeiros dias.',
        'App de turismo com serviços em Java/Spring Boot que recomendavam pacotes e preços (Kafka, Redis, Docker, JUnit e Mockito).',
      ],
      en: [
        'Nipponflex back office with Vue.js, PHP/Laravel, Kafka and Redis, cutting sales representative support time by 80%.',
        'Loja e-Energy, Nipponflex’s online store, with Vue.js, Nuxt.js and Laravel: over BRL 1 million in sales in its first four days.',
        'Travel app with Java/Spring Boot services recommending packages and prices (Kafka, Redis, Docker, JUnit and Mockito).',
      ],
    },
    stack: ['Vue.js', 'Nuxt.js', 'PHP', 'Laravel', 'Kafka', 'Redis', 'Docker', 'Java', 'Spring Boot'],
  },
];

/** Meses entre início e fim, contando os dois meses (como o LinkedIn). */
export function monthsBetween(start: YearMonth, end: YearMonth): number {
  const [sy, sm] = start.split('-').map(Number) as [number, number];
  const [ey, em] = end.split('-').map(Number) as [number, number];
  return (ey - sy) * 12 + (em - sm) + 1;
}

export function formatDuration(start: YearMonth, end: YearMonth): Localized<string> {
  const total = monthsBetween(start, end);
  const years = Math.floor(total / 12);
  const months = total % 12;
  const pt = [years && `${years} ${years === 1 ? 'ano' : 'anos'}`, months && `${months} ${months === 1 ? 'mês' : 'meses'}`];
  const en = [years && `${years} ${years === 1 ? 'yr' : 'yrs'}`, months && `${months} ${months === 1 ? 'mo' : 'mos'}`];
  return l(pt.filter(Boolean).join(' e '), en.filter(Boolean).join(' '));
}

const MONTHS: Localized<string[]> = {
  'pt-BR': ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'],
  en: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
};

export function formatPeriod(start: YearMonth, end: YearMonth): Localized<string> {
  const fmt = (ym: YearMonth, lang: 'pt-BR' | 'en') => {
    const [y, m] = ym.split('-').map(Number) as [number, number];
    return `${MONTHS[lang][m - 1]} ${y}`;
  };
  return l(`${fmt(start, 'pt-BR')} – ${fmt(end, 'pt-BR')}`, `${fmt(start, 'en')} – ${fmt(end, 'en')}`);
}

import { l, type Localized } from './types';

export const profile = {
  name: 'Eduardo Drozda',
  givenName: 'Eduardo',
  familyName: 'Drozda',
  /** Título profissional por idioma (posicionamento em .NET; os PDFs de dez/2026 usam "Engenheiro de Software Fullstack" / "Fullstack Software Engineer"). */
  headline: l(
    'Desenvolvedor Full Stack Sênior | .NET, C#, Node.js e Angular',
    'Senior Full-Stack Software Engineer | .NET, C#, Node.js and Angular',
  ),
  /** Linha curta do hero (eyebrow). */
  tagline: l(
    'Software Engineer ✦ Full Stack ✦ AI Engineer',
    'Software Engineer ✦ Full Stack ✦ AI Engineer',
  ),
  /** Resumo em primeira pessoa (sempre exibido logo abaixo do nome): senioridade, país, ano de início, stack e foco. */
  summary: l(
    'Sou engenheiro de software sênior no Brasil, construo produtos full stack desde 2016 com Angular, React, Node.js e .NET. Meu foco é entregar eficiência e qualidade nos projetos em que atuo.',
    "I'm a senior software engineer in Brazil, building full-stack products since 2016 with Angular, React, Node.js and .NET. My focus is delivering efficiency and quality in the projects I work on.",
  ),
  availability: l('Disponível para novos projetos', 'Open to new projects'),
  /** Só o país: a cidade não é divulgada no site (decisão do Eduardo, por privacidade). */
  location: {
    countryCode: 'BR',
    country: l('Brasil', 'Brazil'),
    label: l('Brasil · remoto', 'Brazil · remote'),
  },
  email: 'eduardodrozda@outlook.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/eduardodrozda/',
    github: 'https://github.com/EduardoDrozda',
  },
  languages: [
    { code: 'pt-BR', name: l('Português', 'Portuguese'), level: l('nativo', 'native') },
    { code: 'en', name: l('Inglês', 'English'), level: l('intermediário avançado', 'upper-intermediate') },
  ],
  bio: {
    'pt-BR': [
      'Sou Eduardo, engenheiro de software desde 2016, criando produtos para os setores financeiro, varejista, logístico, de saúde e de gestão pública, para marcas como PicPay, Itaú, Casas Bahia e ADIQ.',
      'Minha base é forte no front-end (Angular, TypeScript, RxJS e NgRx), com back-end em .NET/C#, Node.js (NestJS, Express) e também Java/Spring Boot. Projeto microsserviços, sistemas em tempo real e integrações com Kafka, Redis, Azure e AWS, com qualidade garantida por testes automatizados (Jest, Cypress).',
      'Sou referência técnica para a equipe: liderei a adoção de testes automatizados, apoio o crescimento dos desenvolvedores e participo de decisões de produto e arquitetura. Hoje meu foco é arquitetura de software e integração de IA em produtos, conectando decisões técnicas a necessidades reais de operação, atendimento e vendas.',
    ],
    en: [
      "I'm Eduardo, a software engineer since 2016, building products for finance, retail, logistics, healthcare and the public sector, for brands such as PicPay, Itaú, Casas Bahia and ADIQ.",
      'My foundation is strong on the front end (Angular, TypeScript, RxJS and NgRx), with back ends in .NET/C#, Node.js (NestJS, Express) and also Java/Spring Boot. I design microservices, real-time systems and integrations with Kafka, Redis, Azure and AWS, backed by automated tests (Jest, Cypress).',
      "I'm a technical reference for the team: I led the adoption of automated testing, support developers' growth and take part in product and architecture decisions. Today I focus on software architecture and bringing AI into products, connecting technical decisions to real operational, support and sales needs.",
    ],
  } satisfies Localized<string[]>,
  quote: {
    text: l(
      'É fácil evitar erros; basta não fazer nada. Mas isso seria o maior erro de todos.',
      "It's easy to avoid mistakes; just don't do anything. But that would be the biggest mistake of all.",
    ),
    author: 'Dan Tocchini',
  },
  photo: {
    poster: '/images/profile/eduardo-vhs-poster.webp',
    mp4: '/images/profile/eduardo-vhs.mp4',
    webm: '/images/profile/eduardo-vhs.webm',
    width: 400,
    height: 390,
    alt: l(
      'Retrato de Eduardo Drozda em estilo VHS retrowave: de óculos e moletom, diante de uma cidade neon ao pôr do sol.',
      'Retrowave VHS-style portrait of Eduardo Drozda wearing glasses and a hoodie in front of a neon city at sunset.',
    ),
  },
  /** PDF oficial do currículo por idioma (fornecido pelo Eduardo). */
  resumePdf: l('/files/Eduardo_Drozda_PT_BR.pdf', '/files/Eduardo_Drozda_EN.pdf'),
  resumeFileName: l('Eduardo_Drozda_PT_BR.pdf', 'Eduardo_Drozda_EN.pdf'),
} as const;

export const metrics = [
  { id: 'years', value: '10+', label: l('Anos de experiência', 'Years of experience') },
  { id: 'companies', value: '7', label: l('Empresas', 'Companies') },
  { id: 'users', value: '50M+', label: l('Usuários impactados', 'Users impacted') },
] as const;

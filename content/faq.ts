import type { Locale } from '@/lib/i18n';
import { experiences } from './experience';
import { metrics, profile } from './profile';
import { projects } from './projects';
import { skillCategories } from './skills';
import { localize } from './types';

export interface FaqItem {
  question: string;
  answer: string;
}

const list = (items: readonly string[], lang: Locale) => {
  const and = lang === 'en' ? 'and' : 'e';
  return items.length > 1 ? `${items.slice(0, -1).join(', ')} ${and} ${items.at(-1)}` : (items[0] ?? '');
};

/** Perguntas frequentes montadas só com fatos do conteúdo (nenhum número digitado aqui). */
export function buildFaq(lang: Locale): FaqItem[] {
  const p = localize(profile, lang);
  const years = metrics.find((m) => m.id === 'years')!.value;
  const since = Math.min(...experiences.map((e) => Number(e.start.slice(0, 4))));
  const cat = (id: string) => skillCategories.find((c) => c.id === id)!.items.slice(0, 4);
  const aiProjects = projects.filter((pr) => pr.usesAi).map((pr) => pr.title);
  const where = p.location.country;

  if (lang === 'en') {
    return [
      { question: 'Who is Eduardo Drozda?', answer: p.summary },
      { question: 'How long have you been working in software?', answer: `Since ${since}. That makes ${years} years building software products.` },
      {
        question: 'What are your main technologies?',
        answer: `I work with ${list(cat('front-end'), lang)} on the front end; ${list(cat('back-end'), lang)} on the back end; ${list(cat('cloud'), lang)} in the cloud.`,
      },
      {
        question: 'What is your experience with AI?',
        answer: `I build AI agents and chatbots in production (${list(aiProjects, lang)}) with LangGraph and DeepSeek, use agents in my engineering workflow (Claude Code, OpenSpec, MCP) and I'm pursuing a postgraduate program in Software Architecture with AI at UniPDS.`,
      },
      { question: 'Where are you based?', answer: `In ${where}, and I work remotely.` },
      { question: 'How can I contact you?', answer: `Email me at ${p.email} or reach out on LinkedIn.` },
    ];
  }
  return [
    { question: 'Quem é Eduardo Drozda?', answer: p.summary },
    { question: 'Há quanto tempo você atua com software?', answer: `Desde ${since}. São ${years} anos construindo produtos de software.` },
    {
      question: 'Quais são as suas principais tecnologias?',
      answer: `Trabalho com ${list(cat('front-end'), lang)} no front-end; ${list(cat('back-end'), lang)} no back-end; ${list(cat('cloud'), lang)} na nuvem.`,
    },
    {
      question: 'Qual é a sua experiência com IA?',
      answer: `Desenvolvo agentes e chatbots com IA em produção (${list(aiProjects, lang)}) com LangGraph e DeepSeek, uso agentes no meu fluxo de engenharia (Claude Code, OpenSpec, MCP) e curso pós-graduação em Arquitetura de Software com IA na UniPDS.`,
    },
    { question: 'Onde você está?', answer: `No ${where}, e trabalho de forma remota.` },
    { question: 'Como entrar em contato?', answer: `Me escreva no email ${p.email} ou me chame no LinkedIn.` },
  ];
}

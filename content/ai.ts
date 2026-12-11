import { l } from './types';

export const aiCapabilities = [
  {
    id: 'agentic-coding',
    index: '01',
    title: l('Agentic Coding', 'Agentic Coding'),
    body: l(
      'Agentes no fluxo diário: refatorações, testes e code review com contexto do repositório e supervisão humana.',
      'Agents in the daily workflow: refactors, tests and code review with repository context and human oversight.',
    ),
    tools: 'Claude Code · Cursor',
  },
  {
    id: 'spec-driven',
    index: '02',
    title: l('Spec-Driven Development', 'Spec-Driven Development'),
    body: l(
      'Proposta, design e tarefas versionados antes do código. O agente implementa; eu reviso e valido.',
      'Proposal, design and tasks versioned before the code. The agent implements; I review and validate.',
    ),
    tools: l('OpenSpec · specs em Markdown', 'OpenSpec · Markdown specs'),
  },
  {
    id: 'mcp',
    index: '03',
    title: l('MCP & Tool Use', 'MCP & Tool Use'),
    body: l(
      'Conecto agentes a sistemas reais via Model Context Protocol: design, cloud e gestão de projetos.',
      'I connect agents to real systems through the Model Context Protocol: design, cloud and project management.',
    ),
    tools: 'MCP · Figma · AWS · Jira',
  },
  {
    id: 'llm-products',
    index: '04',
    title: l('LLMs em produto', 'LLMs in production'),
    body: l(
      'Agentes e chatbots em produção: Scalare Orbit, Sr. Maromba, IntraAct e Recruta Simples, além da busca inteligente e dos chatbots do Vende Mais (Casas Bahia).',
      'Agents and chatbots in production: Scalare Orbit, Sr. Maromba, IntraAct and Recruta Simples, plus the intelligent search and chatbots of Vende Mais (Casas Bahia).',
    ),
    tools: 'Cases: Orbit · Sr. Maromba · IntraAct · Recruta Simples',
  },
  {
    id: 'agent-frameworks',
    index: '05',
    title: l('Frameworks de agentes', 'Agent frameworks'),
    body: l(
      'Orquestração de agentes com LangGraph, tool calling e handoff para humanos quando a conversa pede.',
      'Agent orchestration with LangGraph, tool calling and human handoff when the conversation calls for it.',
    ),
    tools: 'LangGraph · DeepSeek · Tool calling',
  },
  {
    id: 'design-to-code',
    index: '06',
    title: l('Design → Código', 'Design → Code'),
    body: l(
      'Do Figma ao Angular/React com agentes, preservando tokens, componentes e acessibilidade.',
      'From Figma to Angular/React with agents, preserving tokens, components and accessibility.',
    ),
    tools: 'Figma MCP · shadcn/ui · Tailwind · CSS',
  },
] as const;

export const aiPipeline = [
  { id: 'spec', label: 'SPEC', human: true },
  { id: 'plan', label: 'PLAN', human: false },
  { id: 'code', label: 'CODE', human: false },
  { id: 'test', label: 'TEST', human: false },
  { id: 'review', label: 'REVIEW', human: true },
  { id: 'ship', label: 'SHIP', human: null },
] as const;

export const aiPrinciples = [
  {
    id: 'context',
    title: l('Contexto > prompt', 'Context > prompt'),
    body: l(
      'Specs, regras do repositório e exemplos valem mais que o prompt perfeito.',
      'Specs, repository rules and examples beat the perfect prompt.',
    ),
  },
  {
    id: 'human',
    title: l('Humano no loop', 'Human in the loop'),
    body: l('Decisões de arquitetura e revisão final continuam comigo.', 'Architecture decisions and final review stay with me.'),
  },
  {
    id: 'tests',
    title: l('Testes como contrato', 'Tests as a contract'),
    body: l(
      'Toda mudança gerada passa por testes, lint e code review.',
      'Every generated change goes through tests, lint and code review.',
    ),
  },
] as const;

/** Sessão ilustrativa exibida no terminal da seção IA. */
export const aiTerminal = {
  title: 'ai-workflow · zsh',
  lines: l(
    [
      '$ openspec propose "lembretes por whatsapp"',
      '  ✓ proposal.md   ✓ design.md   ✓ tasks.md (8)',
      '',
      '$ claude "/opsx:apply"',
      '  › lendo specs e contexto do repositório…',
      '  › tarefa 3/8: ReminderScheduler (NestJS)',
      '  › jest ✓ 42 passed  ·  lint ✓',
      '',
      '$ claude "/code-review"',
      '  ✓ 0 problemas críticos, pronto para PR',
    ].join('\n'),
    [
      '$ openspec propose "whatsapp reminders"',
      '  ✓ proposal.md   ✓ design.md   ✓ tasks.md (8)',
      '',
      '$ claude "/opsx:apply"',
      '  › reading specs and repository context…',
      '  › task 3/8: ReminderScheduler (NestJS)',
      '  › jest ✓ 42 passed  ·  lint ✓',
      '',
      '$ claude "/code-review"',
      '  ✓ 0 critical issues, ready for PR',
    ].join('\n'),
  ),
};

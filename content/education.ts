import { l } from './types';

export const education = [
  {
    id: 'unicesumar',
    institution: 'UniCesumar',
    degree: l('Bacharelado em Engenharia de Software', "Bachelor's degree in Software Engineering"),
    start: '2015',
    end: '2019',
    inProgress: false,
  },
  {
    id: 'unipds',
    institution: 'UniPDS',
    degree: l('Pós-graduação em Arquitetura de Software com IA', 'Postgraduate program in Software Architecture with AI'),
    start: undefined,
    end: undefined,
    inProgress: true,
  },
] as const;

export const certifications = [
  'NestJS Masterclass',
  'C# Complete Course: From Basic to Advanced',
  'ASP.NET C# MVC 5',
  'Advanced RESTful API with Spring Boot and Java 8',
  'Xamarin Forms: Advanced',
] as const;

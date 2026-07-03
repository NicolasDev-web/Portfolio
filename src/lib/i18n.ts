import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const pt = {
  nav: {
    experience: 'Experiência',
    projects: 'Projetos',
    achievements: 'Conquistas',
    certifications: 'Certificações',
    skills: 'Skills',
    education: 'Educação',
    contact: 'Contato',
  },
  hero: {
    available: 'Disponível para oportunidades',
    cta_primary: 'Ver projetos',
    cta_secondary: 'Baixar CV',
    coords: 'FORTALEZA, CE · 3.7172° S · 38.5433° W',
    tagline: 'Dados que movem decisões.',
  },
  sections: {
    experience: 'Experiência',
    projects: 'Projetos Selecionados',
    achievements: 'Conquistas',
    certifications: 'Cursos & Certificações',
    skills: 'Stack Técnica',
    education: 'Educação',
    contact: 'Contato',
  },
  contact: {
    title: 'Vamos conversar',
    subtitle: 'Aberto a oportunidades em Dados, BI e IA Aplicada.',
    email_cta: 'Enviar e-mail',
    linkedin_cta: 'LinkedIn',
    github_cta: 'GitHub',
  },
  misc: {
    current: 'Atual',
    view_project: 'Ver projeto',
    view_code: 'Ver código',
  },
}

const en: typeof pt = {
  nav: {
    experience: 'Experience',
    projects: 'Projects',
    achievements: 'Achievements',
    certifications: 'Certifications',
    skills: 'Skills',
    education: 'Education',
    contact: 'Contact',
  },
  hero: {
    available: 'Open to opportunities',
    cta_primary: 'View projects',
    cta_secondary: 'Download CV',
    coords: 'FORTALEZA, BR · 3.7172° S · 38.5433° W',
    tagline: 'Data that drives decisions.',
  },
  sections: {
    experience: 'Experience',
    projects: 'Selected Projects',
    achievements: 'Achievements',
    certifications: 'Courses & Certifications',
    skills: 'Tech Stack',
    education: 'Education',
    contact: 'Contact',
  },
  contact: {
    title: "Let's talk",
    subtitle: 'Open to opportunities in Data, BI, and Applied AI.',
    email_cta: 'Send email',
    linkedin_cta: 'LinkedIn',
    github_cta: 'GitHub',
  },
  misc: {
    current: 'Present',
    view_project: 'View project',
    view_code: 'View code',
  },
}

i18n
  .use(initReactI18next)
  .init({
    resources: { pt: { translation: pt }, en: { translation: en } },
    lng: localStorage.getItem('portfolio-lang') ?? 'pt',
    fallbackLng: 'pt',
    interpolation: { escapeValue: false },
  })

export default i18n
export type TranslationKey = keyof typeof pt

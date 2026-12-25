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
    /* Menu de tela cheia (abaixo do corte de navegação) */
    menu: 'Menu',
    close: 'Fechar',
    menu_label: 'Navegação principal',
  },
  hero: {
    available: 'Disponível para oportunidades',
    cta_primary: 'Ver projetos',
    cta_secondary: 'Baixar CV',
    coords: 'FORTALEZA, CE · 3.7172° S · 38.5433° W',
    tagline: 'Análise de dados, negócios e soluções com IA.',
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
    subtitle: 'Aberto a oportunidades em Analytics Engineering, dados e soluções com IA.',
    email_cta: 'Enviar e-mail',
    linkedin_cta: 'LinkedIn',
    github_cta: 'GitHub',
    whatsapp_cta: 'WhatsApp',
    cv: 'Currículo',
    cv_detail: 'PDF em português',
  },
  misc: {
    current: 'Atual',
    view_project: 'Ver projeto',
    view_code: 'Ver código',
    skip: 'Pular para o conteúdo',
    scroll: 'rolar',
    /* Palavra de display do herói — sangra pela esquerda, uma por página */
    hero_word: 'Dados.',
    /* Marquee divisor: repetido em loop, nunca conteúdo primário */
    marquee: 'Dados · Decisões · Impacto',
    /* Labels verticais rotacionados (device 2) */
    label_index: 'Índice',
    label_selected: 'Selecionados',
    credential: 'Credencial',
    completed: 'Concluído',
    elapsed: 'do período',
    me: 'Ilustração: Nicolas de perfil, sentado na grama, com o notebook nas pernas e um café na mão',
  },
  footer: {
    word: 'Falar.',
    rights: '© 2026 Nicolas dos Santos Xavier',
    place: 'Fortaleza, CE · Brasil',
    built: 'Feito com React, TypeScript e teimosia tipográfica',
    gulls: 'Voo das gaivotas decalcado de um vídeo de',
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
    menu: 'Menu',
    close: 'Close',
    menu_label: 'Main navigation',
  },
  hero: {
    available: 'Open to opportunities',
    cta_primary: 'View projects',
    cta_secondary: 'Download CV',
    coords: 'FORTALEZA, BR · 3.7172° S · 38.5433° W',
    tagline: 'Data analysis, business and AI solutions.',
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
    subtitle: 'Open to opportunities in analytics engineering, data and AI solutions.',
    email_cta: 'Send email',
    linkedin_cta: 'LinkedIn',
    github_cta: 'GitHub',
    whatsapp_cta: 'WhatsApp',
    cv: 'Résumé',
    cv_detail: 'PDF in English',
  },
  misc: {
    current: 'Present',
    view_project: 'View project',
    view_code: 'View code',
    skip: 'Skip to content',
    scroll: 'scroll',
    hero_word: 'Data.',
    marquee: 'Data · Decisions · Impact',
    label_index: 'Index',
    label_selected: 'Selected',
    credential: 'Credential',
    completed: 'Completed',
    elapsed: 'of the timeline',
    me: 'Illustration: Nicolas in profile, sitting on the grass with a laptop on his legs and a coffee in hand',
  },
  footer: {
    word: 'Talk.',
    rights: '© 2026 Nicolas dos Santos Xavier',
    place: 'Fortaleza, BR · Brazil',
    built: 'Built with React, TypeScript and typographic stubbornness',
    gulls: 'Gull flight traced from a video by',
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

/* O leitor de tela escolhe a pronúncia por aqui. */
const markLanguage = (lng: string) => {
  document.documentElement.lang = lng.startsWith('en') ? 'en' : 'pt-BR'
}
markLanguage(i18n.language)
i18n.on('languageChanged', markLanguage)

export default i18n
export type TranslationKey = keyof typeof pt

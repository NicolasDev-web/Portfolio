/* FONTE ÚNICA DOS DADOS DO CV — PT e EN */

export type Lang = 'pt' | 'en'

export const identity = {
  name: 'Nicolas dos Santos Xavier',
  location: { pt: 'Fortaleza, CE', en: 'Fortaleza, CE — Brazil' },
  phone: '+55 (85) 99659-5310',
  email: 'nicolasxavier445@gmail.com',
  linkedin: 'https://www.linkedin.com/in/nicolas-santos-986861304/',
  github: 'https://github.com/NicolasDev-web',
  whatsapp: 'https://wa.me/5585996595310',
  headline: {
    pt: 'Analytics Engineer',
    en: 'Analytics Engineer',
  },
  summary: {
    pt: 'Trabalho com análise e engenharia de dados, perto do negócio. Levo o dado da fonte até a tela onde alguém o usa e uso IA quando ela ajuda.',
    en: 'I work with data analysis and data engineering, close to the business. I take data from source to the screen where someone uses it, and I build AI into it when that helps.',
  },
  languages: [
    { name: { pt: 'Inglês', en: 'English' }, level: { pt: 'Proficiência profissional plena', en: 'Full professional proficiency' } },
    { name: { pt: 'Português', en: 'Portuguese' }, level: { pt: 'Nativo', en: 'Native' } },
  ],
} as const

export const experience = [
  {
    id: 'mrv',
    company: 'MRV&CO',
    role: {
      pt: 'Assistente de Dados e IA (Performance Comercial)',
      en: 'Data & AI Assistant (Commercial Performance)',
    },
    period: { pt: 'Mai/2026 — Atual', en: 'May 2026 — Present' },
    location: { pt: 'Fortaleza, CE', en: 'Fortaleza, CE' },
    bullets: {
      pt: [
        'Entrou como estagiário de Dados e IA e foi efetivado em 6 meses: é assistente desde novembro de 2026.',
        'Monitora, valida e melhora modelos de propensão de compra e ecossistema de IAs — ↑ conversão e eficiência no atendimento de leads.',
        'Extrai grandes volumes de dados (Salesforce, Data Lake) com SQL/Python para identificar gargalos no funil e gerar insights para a diretoria.',
        'Constrói dashboards em Power BI e Tableau para KPIs comerciais (VGV, VSO, CAC, CPL).',
        'Atua como elo técnico entre Performance Comercial, CRM, Marketing e Canais de Venda.',
      ],
      en: [
        'Joined as a Data & AI intern and was hired full-time in 6 months: Data & AI Assistant since November 2026.',
        'Monitors, validates, and improves purchase-propensity models and the AI ecosystem — increasing conversion rates and lead-handling efficiency.',
        'Extracts large volumes of data (Salesforce, Data Lake) via SQL/Python to identify funnel bottlenecks and deliver insights to leadership.',
        'Builds Power BI and Tableau dashboards for commercial KPIs (GDV, SOU, CAC, CPL).',
        'Serves as the technical bridge between Commercial Performance, CRM, Marketing, and Sales Channels.',
      ],
    },
    tags: ['SQL', 'Python', 'Power BI', 'Tableau', 'Salesforce', 'ML', 'GenAI'],
    visual: 'SalesFunnel',
    logo: 'mrv.png',
  },
  {
    id: 'accord',
    company: 'Grupo Accord',
    role: {
      pt: 'Estagiário de Automação e Dados',
      en: 'Automation & Data Intern',
    },
    period: { pt: 'Mar/2026 — Mai/2026', en: 'Mar 2026 — May 2026' },
    location: { pt: 'Fortaleza, CE', en: 'Fortaleza, CE' },
    bullets: {
      pt: [
        'Automatizou processos com Pentaho (PDI) e SQL, economizando −15h/semana de trabalho manual.',
        'Desenvolveu dashboards gerenciais em Power BI e queries SQL para validação e mapeamento de falhas.',
      ],
      en: [
        'Automated processes with Pentaho (PDI) and SQL, saving −15h/week of manual work.',
        'Developed management dashboards in Power BI and SQL queries for data validation and failure mapping.',
      ],
    },
    highlight: { value: '−15h', label: { pt: 'por semana', en: 'per week' } },
    tags: ['Pentaho PDI', 'SQL', 'Power BI', 'ETL'],
    visual: 'EtlPipeline',
  },
  {
    id: 'stronghold',
    company: 'Stronghold Group Facilities',
    role: {
      pt: 'Assistente Administrativo',
      en: 'Administrative Assistant',
    },
    period: { pt: 'Ago/2025 — Fev/2026', en: 'Aug 2025 — Feb 2026' },
    location: { pt: 'Fortaleza, CE', en: 'Fortaleza, CE' },
    bullets: {
      pt: [
        'Criou relatórios gerenciais semanais com Excel Avançado (tabelas dinâmicas, VLOOKUP, dashboards) para monitorar 12 indicadores operacionais — reduzindo o tempo de tomada de decisão da liderança.',
        'Mapeou processos internos e identificou gargalos operacionais, propondo melhorias que conectavam dados operacionais a métricas de negócio.',
        'Desenvolveu visão analítica do negócio ao acompanhar de perto KPIs de custo, produtividade e SLA, alinhando relatórios à estratégia da área.',
      ],
      en: [
        'Built weekly management reports with Advanced Excel (pivot tables, VLOOKUP, dashboards) to track 12 operational KPIs — cutting leadership decision-making time.',
        'Mapped internal processes and identified operational bottlenecks, proposing improvements that connected operational data to business metrics.',
        'Developed business analytical vision by closely tracking cost, productivity, and SLA KPIs, aligning reports to the area\'s strategic goals.',
      ],
    },
    highlight: { value: '12', label: { pt: 'indicadores monitorados', en: 'KPIs tracked' } },
    tags: ['Excel Avançado', 'Google Sheets', 'Relatórios', 'KPIs', 'Processos'],
    visual: 'KpiDashboard',
  },
] as const

export type Project = {
  id: string
  title: Record<Lang, string>
  subtitle: Record<Lang, string>
  description: Record<Lang, string>
  tags: string[]
  /** Animação que abre o card — chave do VISUAL_MAP em Projects.tsx */
  visual: 'MoneyTrail' | 'TaxReceipt' | 'DeliveryAgent' | 'Neighborhoods3D' | 'PixColumns'
  /** Ocupa a largura toda da grade */
  featured?: boolean
  live?: string
  github: string
}

export const projects: Project[] = [
  {
    id: 'bairros-de-fortaleza',
    title: { pt: 'Bairros de Fortaleza', en: 'Bairros de Fortaleza' },
    subtitle: { pt: 'Dados abertos da cidade', en: 'Open city data' },
    description: {
      pt: 'Compara os 121 bairros por renda, saneamento, segurança, trânsito, tempo de ônibus e preço do m², com um questionário para ajudar a escolher onde morar.',
      en: 'Compares all 121 neighborhoods by income, sanitation, safety, traffic, bus travel time and price per m², with a quiz to help choose where to live.',
    },
    tags: ['Python', 'pandas', 'GeoPandas', 'r5py', 'Leaflet', 'Three.js'],
    visual: 'Neighborhoods3D',
    featured: true,
    live: 'https://dashboardfortaleza.vercel.app',
    github: 'https://github.com/NicolasDev-web/Dashboard_de_Bairros_de_Fortaleza',
  },
  {
    id: 'rastro',
    title: { pt: 'Rastro', en: 'Rastro' },
    subtitle: { pt: 'Investigação cidadã com dados abertos', en: 'Citizen investigation with open data' },
    description: {
      pt: 'Segue o caminho das emendas parlamentares federais destinadas ao Ceará, da emenda ao município, e mostra até onde o registro público permite chegar. Os números vêm da CGU, do IBGE e do Congresso, com a fonte e a data de extração de cada dado.',
      en: 'Follows federal parliamentary amendments sent to the state of Ceará, from the amendment to the municipality, and shows how far the public record goes. Figures come from CGU, IBGE and Congress, each with its source and extraction date.',
    },
    tags: ['Python', 'FastAPI', 'TypeScript', 'Next.js', 'CGU', 'IBGE'],
    visual: 'MoneyTrail',
    live: 'https://rastro-ruby.vercel.app',
    github: 'https://github.com/NicolasDev-web/Rastro',
  },
  {
    id: 'pergunte-a-reforma',
    title: { pt: 'Pergunte à Reforma', en: 'Pergunte à Reforma' },
    subtitle: { pt: 'Reforma tributária', en: 'Brazilian tax reform' },
    description: {
      pt: 'Mostra quanto de CBS, IBS e Imposto Seletivo há em uma compra. O cálculo vem do motor oficial da Receita Federal, não da IA, e cada resultado cita a LC 214/2025.',
      en: 'Shows how much CBS, IBS and Selective Tax is in a purchase. The numbers come from the Receita Federal official calculation engine, not from the AI, and each result cites Complementary Law 214/2025.',
    },
    tags: ['TypeScript', 'Next.js', 'Vercel AI SDK'],
    visual: 'TaxReceipt',
    live: 'https://pergunte-a-reforma.vercel.app',
    github: 'https://github.com/NicolasDev-web/pergunte-a-reforma',
  },
  {
    id: 'agiliza-ai',
    title: { pt: 'Agiliza AI', en: 'Agiliza AI' },
    subtitle: { pt: 'Top 11 de 26 finalistas · GoHacks Talent', en: 'Top 11 of 26 finalists · GoHacks Talent' },
    description: {
      pt: 'Agente de IA para logística de e-commerce. Lê portais de transportadoras, mede entregas no prazo e propõe o prazo do site. Mudar o prazo exige aprovação do gerente.',
      en: 'AI agent for e-commerce logistics. Reads carrier portals, measures on-time delivery and proposes the delivery promise. Changing it requires a manager approval.',
    },
    tags: ['Python', 'LLM tool calling', 'SQLite', 'Server-Sent Events', 'Leaflet'],
    visual: 'DeliveryAgent',
    github: 'https://github.com/NicolasDev-web/Agiliza-AI',
  },
  {
    id: 'pix-brasil',
    title: { pt: 'Como o Brasil usa o Pix', en: 'How Brazil uses Pix' },
    subtitle: { pt: 'Reportagem de dados', en: 'Data story' },
    description: {
      pt: 'Uma reportagem animada para o país e uma para cada um dos 27 estados. O dinheiro se concentra: o Sudeste tem 42% dos moradores e recebe 57% do valor. O hábito, não: em mais de 5 mil cidades, mais da metade dos moradores faz Pix no mês.',
      en: 'One animated story for the country and one for each of its 27 states. The money is concentrated: the Southeast has 42% of residents and receives 57% of the value. The habit is not: in over 5,000 cities, more than half of residents use Pix each month.',
    },
    tags: ['Python', 'D3.js', 'Three.js', 'BCB', 'IBGE'],
    visual: 'PixColumns',
    live: 'https://nicolasdev-web.github.io/Pix_ceara/',
    github: 'https://github.com/NicolasDev-web/Pix_ceara',
  },
]

export type Achievement = {
  id: string
  title: Record<Lang, string>
  org: string
  period: Record<Lang, string>
  description: Record<Lang, string>
  tags: Record<Lang, string[]>
  logo?: string
  photo: { src: string; width: number; height: number; alt: Record<Lang, string>; position?: string }
  /** Número de destaque; `value` conta até o valor quando entra na tela */
  stat?: { value: string; label: Record<Lang, string> }
  link?: { href: string; label: Record<Lang, string> }
}

export const achievements: Achievement[] = [
  {
    id: 'databricks',
    title: { pt: 'Databricks Student Fellow', en: 'Databricks Student Fellow' },
    org: 'Databricks',
    period: { pt: 'Mai/2026 — Atual', en: 'May 2026 — Present' },
    description: {
      pt: '1 dos 5 fellows destacados pela Databricks no anúncio da turma inaugural, que teve mais de 5.000 inscrições. Tenho acesso à plataforma e lidero workshops de dados e IA na UNIFOR.',
      en: '1 of 5 fellows spotlighted by Databricks in the inaugural cohort announcement, which drew over 5,000 applicants. I have access to the platform and lead data and AI workshops at UNIFOR.',
    },
    tags: {
      pt: ['Lakehouse', 'Delta Lake', 'Apache Spark', 'Unity Catalog', 'MLflow'],
      en: ['Lakehouse', 'Delta Lake', 'Apache Spark', 'Unity Catalog', 'MLflow'],
    },
    logo: 'databricks.svg',
    photo: {
      src: 'databricks.webp', width: 1200, height: 628,
      alt: {
        pt: 'Arte oficial do anúncio dos Databricks Student Fellows, com Nicolas entre os cinco fellows destacados',
        en: 'Official Databricks Student Fellows announcement artwork, with Nicolas among the five spotlighted fellows',
      },
    },
    stat: { value: '5.000+', label: { pt: 'inscrições no programa', en: 'program applicants' } },
    link: {
      href: 'https://www.databricks.com/blog/welcoming-first-cohort-databricks-student-fellows',
      label: { pt: 'Ler o anúncio', en: 'Read the announcement' },
    },
  },
  {
    id: 'google-ambassador',
    title: { pt: 'Google Student Ambassador', en: 'Google Student Ambassador' },
    org: 'Google',
    period: { pt: 'Ago/2026 — Atual', en: 'Aug 2026 — Present' },
    description: {
      pt: 'Programa do Google focado em aprender e usar IA na prática. Devolvo esse conhecimento para a comunidade e uso IA para desenvolver projetos.',
      en: 'A Google program focused on learning and using AI in practice. I give that knowledge back to the community and use AI to develop projects.',
    },
    tags: {
      pt: ['Uso de IA', 'Comunidade', 'Projetos'],
      en: ['Applied AI', 'Community', 'Projects'],
    },
    logo: 'google.png',
    photo: {
      src: 'google-ambassador.webp', width: 1100, height: 1467, position: '50% 38%',
      alt: { pt: 'Nicolas sorrindo em uma selfie ao ar livre', en: 'Nicolas smiling in an outdoor selfie' },
    },
  },
  {
    id: 'aspire-leaders',
    title: { pt: 'Aspire Leaders Program', en: 'Aspire Leaders Program' },
    org: 'Aspire Institute',
    period: { pt: 'Concluído · Set/2026', en: 'Completed · Sep 2026' },
    description: {
      pt: 'Programa global de liderança do Aspire Institute, fundado em Harvard. Trabalhei liderança, comunicação e resolução de problemas em turmas multiculturais.',
      en: 'Global leadership program by the Aspire Institute, founded at Harvard. I worked on leadership, communication and problem solving in multicultural cohorts.',
    },
    tags: {
      pt: ['Liderança', 'Comunicação', 'Impacto social'],
      en: ['Leadership', 'Communication', 'Social impact'],
    },
    logo: 'aspire-institute.png',
    photo: {
      src: 'aspire.webp', width: 496, height: 360,
      alt: { pt: 'Retrato em preto e branco de Nicolas rindo', en: 'Black and white portrait of Nicolas laughing' },
    },
    stat: { value: '40h', label: { pt: 'de curso', en: 'of coursework' } },
  },
  {
    id: 'gohacks',
    title: { pt: 'GoHacks Talent', en: 'GoHacks Talent' },
    org: 'GoGroup',
    period: { pt: 'Nov/2026', en: 'Nov 2026' },
    description: {
      pt: 'Meu primeiro hackathon. Fiquei entre os 11 melhores de 26 finalistas, escolhidos entre centenas de inscrições, com o Agiliza AI, um agente de IA para prazos de entrega.',
      en: 'My first hackathon. I placed in the top 11 of 26 finalists, selected from hundreds of applicants, with Agiliza AI, an AI agent for delivery times.',
    },
    tags: {
      pt: ['Hackathon', 'Agentes de IA', 'Logística', 'Pitch'],
      en: ['Hackathon', 'AI agents', 'Logistics', 'Pitch'],
    },
    photo: {
      src: 'gohacks.webp', width: 1280, height: 853, position: '45% 40%',
      alt: {
        pt: 'Nicolas ao microfone apresentando o Agiliza AI no GoHacks Talent',
        en: 'Nicolas at the microphone presenting Agiliza AI at GoHacks Talent',
      },
    },
    stat: { value: 'Top 11', label: { pt: 'de 26 finalistas', en: 'of 26 finalists' } },
    link: {
      href: 'https://github.com/NicolasDev-web/Agiliza-AI',
      label: { pt: 'Ver o projeto', en: 'View the project' },
    },
  },
]

export const skills = [
  {
    category: { pt: 'BI & Visualização', en: 'BI & Visualization' },
    items: ['Power BI', 'Tableau', 'Looker Studio', 'Metabase', 'Excel Avançado', 'Google Sheets'],
  },
  {
    category: { pt: 'Linguagens', en: 'Languages' },
    items: ['SQL', 'Python', 'R', 'JavaScript', 'TypeScript', 'Java', 'Pandas', 'NumPy', 'Scikit-Learn'],
  },
  {
    category: { pt: 'ETL & Dados', en: 'ETL & Data' },
    items: ['Databricks', 'SQL Server', 'Pentaho PDI', 'Data Lake', 'Salesforce', 'Pipelines', 'Validação de Dados'],
  },
  {
    category: { pt: 'IA & Automação', en: 'AI & Automation' },
    items: ['GenAI', 'RAG', 'ChromaDB', 'LangChain', 'Propensão/ML', 'Claude Code', 'n8n', 'Ollama'],
  },
] as const

export type Certification = {
  id: string
  name: string
  org: string
  /** Sem logo, o card escreve `mark` no lugar */
  logo?: string
  mark?: string
  date?: Record<Lang, string>
  credentialId?: string
}

export const certifications: Certification[] = [
  {
    id: 'pmi-genai',
    name: 'Generative AI Overview for Project Managers',
    org: 'Project Management Institute',
    mark: 'PMI',
    date: { pt: 'Ago/2026', en: 'Aug 2026' },
    credentialId: '166630150275',
  },
  {
    id: 'ai-fluency',
    name: 'AI Fluency: Framework & Foundations',
    org: 'Anthropic',
    logo: 'anthropic.svg',
    date: { pt: 'Jun/2026', en: 'Jun 2026' },
    credentialId: '4ttthy3rnesq',
  },
  {
    id: 'databricks-fundamentals',
    name: 'Databricks Fundamentals',
    org: 'Databricks',
    logo: 'databricks.svg',
    date: { pt: 'Abr/2026', en: 'Apr 2026' },
  },
  {
    id: 'claude-code-101',
    name: 'Claude Code 101',
    org: 'Anthropic',
    logo: 'anthropic.svg',
    date: { pt: 'Abr/2026', en: 'Apr 2026' },
    credentialId: 'ybmbfpp32b9a',
  },
  {
    id: 'fiocruz-sus',
    name: 'Introdução à Análise de Dados para pesquisa no SUS',
    org: 'FIOCRUZ',
    logo: 'fiocruz.png',
    date: { pt: 'Dez/2025', en: 'Dec 2025' },
    credentialId: '$1$1563',
  },
  {
    id: 'digital-college-fullstack',
    name: 'Full Stack Developer Certificate',
    org: 'Digital College Brasil',
    logo: 'digital-college.png',
    date: { pt: 'Ago/2024', en: 'Aug 2024' },
    credentialId: '000000193',
  },
]

export const education = [
  {
    id: 'unifor',
    institution: 'UNIFOR',
    degree: { pt: 'Bacharelado em Ciência da Computação', en: 'B.Sc. Computer Science' },
    period: { pt: 'Set/2023 — Set/2027 (previsão)', en: 'Sep 2023 — Sep 2027 (expected)' },
    span: ['2023-09', '2027-09'],
  },
  {
    id: 'digital-da',
    institution: 'Digital College Brasil',
    degree: { pt: 'Data Analyst com IA', en: 'Data Analyst with AI' },
    period: { pt: 'Abr/2026 — Abr/2027 (previsão)', en: 'Apr 2026 — Apr 2027 (expected)' },
    span: ['2026-04', '2027-04'],
  },
  {
    id: 'digital-fs',
    institution: 'Digital College Brasil',
    degree: { pt: 'Desenvolvedor Full Stack', en: 'Full Stack Developer' },
    period: { pt: 'Ago/2023 — Ago/2024', en: 'Aug 2023 — Aug 2024' },
    span: ['2023-08', '2024-08'],
  },
] as const

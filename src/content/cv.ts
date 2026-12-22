/* FONTE ÚNICA DOS DADOS DO CV — PT e EN */

export type Lang = 'pt' | 'en'

export const identity = {
  name: 'Nicolas dos Santos Xavier',
  location: { pt: 'Fortaleza, CE', en: 'Fortaleza, CE — Brazil' },
  phone: '+55 (85) 99659-5310',
  email: 'nicolasxavier445@gmail.com',
  linkedin: 'https://www.linkedin.com/in/nicolassantos-986861304',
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
      pt: 'Assistente de Dados (Performance Comercial)',
      en: 'Data Assistant (Commercial Performance)',
    },
    period: { pt: 'Mai/2026 — Atual', en: 'May 2026 — Present' },
    location: { pt: 'Fortaleza, CE', en: 'Fortaleza, CE' },
    bullets: {
      pt: [
        'Começou como estagiário de Dados e IA.',
        'Monitora, valida e melhora modelos de propensão de compra e ecossistema de IAs — ↑ conversão e eficiência no atendimento de leads.',
        'Extrai grandes volumes de dados (Salesforce, Data Lake) com SQL/Python para identificar gargalos no funil e gerar insights para a diretoria.',
        'Constrói dashboards em Power BI e Tableau para KPIs comerciais (VGV, VSO, CAC, CPL).',
        'Atua como elo técnico entre Performance Comercial, CRM, Marketing e Canais de Venda.',
      ],
      en: [
        'Started as a Data & AI intern.',
        'Monitors, validates, and improves purchase-propensity models and the AI ecosystem — increasing conversion rates and lead-handling efficiency.',
        'Extracts large volumes of data (Salesforce, Data Lake) via SQL/Python to identify funnel bottlenecks and deliver insights to leadership.',
        'Builds Power BI and Tableau dashboards for commercial KPIs (GDV, SOU, CAC, CPL).',
        'Serves as the technical bridge between Commercial Performance, CRM, Marketing, and Sales Channels.',
      ],
    },
    kpis: [
      { label: 'VGV', value: 'R$ 2B+', desc: { pt: 'Volume Geral de Vendas monitorado', en: 'General Sales Volume monitored' } },
      { label: 'VSO', value: '↑ Conv.', desc: { pt: 'Velocidade de Vendas (conversão)', en: 'Sales Over Offer (conversion)' } },
      { label: 'CAC', value: '↓ Custo', desc: { pt: 'Custo de Aquisição de Cliente', en: 'Customer Acquisition Cost' } },
      { label: 'CPL', value: '↓ Lead', desc: { pt: 'Custo Por Lead', en: 'Cost Per Lead' } },
    ],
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
  image: string
  live?: string
  github: string
}

export const projects: Project[] = [
  {
    id: 'pergunte-a-reforma',
    title: { pt: 'Pergunte à Reforma', en: 'Pergunte à Reforma' },
    subtitle: { pt: 'Reforma tributária', en: 'Brazilian tax reform' },
    description: {
      pt: 'Mostra quanto de CBS, IBS e Imposto Seletivo há em uma compra. O cálculo vem do motor oficial da Receita Federal, não da IA, e cada resultado cita a LC 214/2025.',
      en: 'Shows how much CBS, IBS and Selective Tax is in a purchase. The numbers come from the Receita Federal official calculation engine, not from the AI, and each result cites Complementary Law 214/2025.',
    },
    tags: ['TypeScript', 'Next.js', 'Vercel AI SDK'],
    image: 'pergunte-a-reforma.png',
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
    image: 'agiliza-ai.jpg',
    github: 'https://github.com/NicolasDev-web/Agiliza-AI',
  },
  {
    id: 'bairros-de-fortaleza',
    title: { pt: 'Bairros de Fortaleza', en: 'Bairros de Fortaleza' },
    subtitle: { pt: 'Dados abertos da cidade', en: 'Open city data' },
    description: {
      pt: 'Compara os 121 bairros por renda, saneamento, segurança, trânsito, tempo de ônibus e preço do m², com um questionário para ajudar a escolher onde morar.',
      en: 'Compares all 121 neighborhoods by income, sanitation, safety, traffic, bus travel time and price per m², with a quiz to help choose where to live.',
    },
    tags: ['Python', 'pandas', 'GeoPandas', 'r5py', 'Leaflet', 'Three.js'],
    image: 'bairros-de-fortaleza.jpg',
    live: 'https://dashboardfortaleza.vercel.app',
    github: 'https://github.com/NicolasDev-web/Dashboard_de_Bairros_de_Fortaleza',
  },
  {
    id: 'pix-ceara',
    title: { pt: 'Pix no Ceará', en: 'Pix in Ceará' },
    subtitle: { pt: 'Reportagem de dados', en: 'Data story' },
    description: {
      pt: 'Como os 184 municípios do Ceará usam o Pix. Fortaleza tem 28% dos moradores e recebe 49% do dinheiro; em 176 cidades, mais da metade dos moradores faz Pix no mês.',
      en: 'How the 184 municipalities of Ceará use Pix. Fortaleza has 28% of residents and receives 49% of the money; in 176 cities more than half of residents pay by Pix each month.',
    },
    tags: ['Python', 'D3.js', 'Three.js', 'BCB', 'IBGE'],
    image: 'pix-ceara.jpg',
    live: 'https://nicolasdev-web.github.io/Pix_ceara/',
    github: 'https://github.com/NicolasDev-web/Pix_ceara',
  },
]

export const achievements = [
  {
    id: 'databricks',
    title: { pt: 'Databricks Student Fellow', en: 'Databricks Student Fellow' },
    org: 'Databricks',
    period: { pt: 'Mai/2026 — Atual', en: 'May 2026 — Present' },
    description: {
      pt: 'Programa global exclusivo para estudantes de destaque em Ciência da Computação, Engenharia de Dados e IA. Acesso a plataformas de nível de produção e liderança de iniciativas e workshops no campus.',
      en: 'Exclusive global program for outstanding students in Computer Science, Data Engineering, and AI. Access to production-level platforms and leadership of campus initiatives and workshops.',
    },
    tags: ['Lakehouse', 'Delta Lake', 'Apache Spark', 'Unity Catalog', 'MLflow', 'Data Engineering'],
    visual: 'Lakehouse',
    logo: 'databricks.svg',
  },
  {
    id: 'google-ambassador',
    title: { pt: 'Google Student Ambassador', en: 'Google Student Ambassador' },
    org: 'Google',
    period: { pt: 'Ago/2026 — Atual', en: 'Aug 2026 — Present' },
    description: {
      pt: 'Representante do Google na universidade, organizando eventos e conectando estudantes a programas e recursos do ecossistema Google.',
      en: 'Google representative at the university, organizing events and connecting students to Google programs and resources.',
    },
    tags: ['Liderança', 'Comunidade', 'Google'],
    visual: null,
    logo: 'google.png',
  },
  {
    id: 'aspire-leaders',
    title: { pt: 'Aspire Leaders Program', en: 'Aspire Leaders Program' },
    org: 'Aspire Institute',
    period: { pt: 'Jul/2026 — Atual', en: 'Jul 2026 — Present' },
    description: {
      pt: 'Programa global de formação de lideranças jovens, com mentoria, workshops de soft skills e desenvolvimento de projetos de impacto social.',
      en: 'Global leadership development program for young leaders, featuring mentorship, soft-skills workshops, and social-impact project work.',
    },
    tags: ['Liderança', 'Mentoria', 'Impacto Social'],
    visual: null,
    logo: 'aspire-institute.png',
  },
] as const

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

export const certifications = [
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
] as const

export const education = [
  {
    id: 'unifor',
    institution: 'UNIFOR',
    degree: { pt: 'Bacharelado em Ciência da Computação', en: 'B.Sc. Computer Science' },
    period: { pt: 'Set/2023 — Set/2027 (previsão)', en: 'Sep 2023 — Sep 2027 (expected)' },
  },
  {
    id: 'digital-da',
    institution: 'Digital College Brasil',
    degree: { pt: 'Data Analyst com IA', en: 'Data Analyst with AI' },
    period: { pt: 'Abr/2026 — Abr/2027 (previsão)', en: 'Apr 2026 — Apr 2027 (expected)' },
  },
  {
    id: 'digital-fs',
    institution: 'Digital College Brasil',
    degree: { pt: 'Desenvolvedor Full Stack', en: 'Full Stack Developer' },
    period: { pt: 'Ago/2023 — Ago/2024', en: 'Aug 2023 — Aug 2024' },
  },
] as const

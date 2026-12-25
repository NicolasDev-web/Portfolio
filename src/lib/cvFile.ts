import type { Lang } from '@/content/cv'

/* O PDF do currículo, para o topo, o menu e o contato.

   O nome é o que chega na pasta do recrutador, e é também o nome real do
   arquivo: a Vercel o envia no cabeçalho e ignora o `download`. */
export function cvFile(lang: Lang) {
  const name = lang === 'en'
    ? 'Nicolas_Santos_CV_Data-AI-Analyst_EN.pdf'
    : 'Nicolas_Santos_CV_Analista-de-Dados-e-IA_PT.pdf'
  /* PDFs em public/cv/; as variáveis de ambiente são opcionais. `||` e não
     `??`: uma variável definida em branco também deve cair no PDF do site. */
  const url = ((lang === 'en' ? import.meta.env.VITE_CV_URL_EN : import.meta.env.VITE_CV_URL_PT)
    || `${import.meta.env.BASE_URL}cv/${name}`) as string
  return { name, url }
}

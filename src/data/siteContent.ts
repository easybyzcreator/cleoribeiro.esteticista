export type EditorialTone =
  | 'hero'
  | 'teal-mist'
  | 'sage-spa'
  | 'deep-petrol'
  | 'eucalyptus'
  | 'twilight-teal'
  | 'soft-linen'
  | 'card-teal-1'
  | 'card-teal-2'
  | 'card-sage-1'
  | 'card-sage-2'
  | 'card-aqua'
  | 'card-mist'
  | 'card-deep'
  | 'card-sand';

export interface TreatmentItem {
  id: string;
  name: string;
  subtitle: string;
  category: 'Facial' | 'Corporal';
  tag: string;
  highlightBadge: string;
  durationLabel: string;
  priceLabel: string;
  description: string;
  benefits: string[];
  recommendedFor: string;
  isSignature?: boolean;
  imageUrl: string;
  tone: EditorialTone;
  initials: string;
}

export interface ConcernItem {
  id: string;
  quote: string;
  category: string;
  description: string;
  recommendedTreatments: string[];
  tone: EditorialTone;
  imageUrl: string;
}

export interface ServiceCategoryCard {
  id: string;
  title: string;
  meta: string;
  countLabel: string;
  description: string;
  items: string[];
  idealFor: string;
  tone: EditorialTone;
  imageUrl: string;
}

export interface MethodItem {
  id: string;
  shortTitle: string;
  eyebrow: string;
  title: string;
  summary: string;
  durationNote: string;
  badgeNote: string;
  highlights: string[];
  linkedTreatmentIds: string[];
  tone: EditorialTone;
  imageUrl: string;
}

export interface HowItStartsStep {
  number: string;
  badgeText: string;
  title: string;
  description: string;
  tone: EditorialTone;
  imageUrl: string;
}

export interface ExpectItem {
  id: string;
  title: string;
  description: string;
  icon: 'check' | 'clock' | 'lock' | 'switch';
  variant: 'cream' | 'espresso' | 'linen';
}

export interface VoiceCard {
  id: string;
  isFeatureCard: boolean;
  eyebrow: string;
  title: string;
  subtitle: string;
  quote: string;
  summary: string;
  tone: EditorialTone;
  imageUrl: string;
}

export interface JournalArticle {
  id: string;
  category: string;
  readTime: string;
  date: string;
  title: string;
  excerpt: string;
  tone: EditorialTone;
  imageUrl: string;
  paragraphs: string[];
  takeaways: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FormacaoItem {
  id: string;
  title: string;
  duration: string;
  description: string;
  highlights: string[];
}

export const SITE_META = {
  brandName: 'Cléo Ribeiro',
  roleTitle: 'Esteticista e Formadora',
  tagline: 'Especialista em transformação e autoestima',
  slogan: 'Viva essa experiência aqui',
  logoUrl: '/src/assets/images/logo_cleo_ribeiro.jpg',
  phoneDisplay: '935 820 772',
  phoneInternational: '(+351) 935 820 772',
  phoneHref: 'tel:+351935820772',
  whatsappHref:
    'https://wa.me/351935820772?text=Ol%C3%A1%20Cl%C3%A9o!%20Gostaria%20de%20saber%20mais%20sobre%20os%20tratamentos.',
  instagramHandle: '@cleo.esteticista',
  instagramHref: 'https://www.instagram.com/cleo.esteticista/',
  email: 'contacto@cleoribeiro.pt',
  address: 'Rua de Santa Catarina 1500, 4000-498 · Porto, Portugal',
  addressShort: 'Rua de Santa Catarina 1500 · Porto',
  mapsQuery: 'Rua de Santa Catarina 1500, 4000-498 Porto, Portugal',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Rua+de+Santa+Catarina+1500,+4000-498+Porto,+Portugal',
  googleMapsDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=Rua+de+Santa+Catarina+1500,+4000-498+Porto,+Portugal',
  hours: 'Mediante agendamento · Porto',
  licensedNote: '© 2026 Cléo Ribeiro · Estética Facial e Corporal · Porto, Portugal.',
  heroImageUrl: '/src/assets/images/hero_cleo_capa.jpg',
  feesImageUrl: '',
  contactImageUrl: '',
  officeRoomImageUrl: '/src/assets/images/expect_studio_porto_1797798815212.jpg',
  owner: {
    name: 'Cléo Ribeiro',
    role: 'Esteticista e Formadora · +23 anos de experiência',
    note: 'Atendimento e acompanhamento feitos pessoalmente por Cléo Ribeiro.',
    imageUrl: '/src/assets/images/cleo_ribeiro_portrait.jpg',
    initials: 'CR',
    tone: 'card-deep' as EditorialTone,
  },
};

export const NAV_LINKS = [
  {label: 'Tratamentos', href: '#therapists'},
  {label: 'Serviços', href: '#services'},
  {label: 'Formações', href: '#formacoes'},
  {label: 'Valores', href: '#fees'},
  {label: 'Sobre', href: '#approach'},
  {label: 'Dicas', href: '#journal'},
];

export const HERO_CONTENT = {
  nextOpening: {
    label: 'Protocolo assinatura',
    timeframe: 'Porto',
    slot: 'CR Seda',
    treatmentId: 'limpeza-cr-seda',
    meta: 'Facial · Indolor · Produtos naturais',
  },
  titleLineOne: 'Viva essa',
  titleLineTwo: 'experiência.',
  subtitle:
    'Estética facial e corporal com foco em transformação e autoestima, no coração do Porto.',
  primaryCta: 'Ver tratamentos',
  priceNote: 'Rua de Santa Catarina 1500 · Porto',
};

export const APPROACH_CONTENT = {
  eyebrow: 'SOBRE CLÉO RIBEIRO',
  statementLead: 'Mais de duas décadas dedicadas à',
  statementItalic: 'transformação e autoestima.',
  statementTail:
    'Esteticista e formadora no Porto, une métodos indolores, cuidado individual e resultados reais — sem promessas vazias.',
  metrics: [
    {
      value: '+20',
      unit: 'anos',
      description: 'De experiência em estética facial e corporal',
    },
    {
      value: '+10',
      unit: 'anos',
      description: 'Como formadora de profissionais da estética',
    },
    {
      value: '90',
      unit: '%',
      description: 'Melhora na aparência e cor das estrias com Perfect Stril',
    },
    {
      value: '16',
      unit: 'serviços',
      description: 'Entre protocolos faciais, corporais e assinatura',
    },
  ],
};

export const TREATMENTS: TreatmentItem[] = [
  {
    id: 'limpeza-cr-seda',
    name: 'Limpeza de Pele CR Seda',
    subtitle: 'Método exclusivo · Cléo Ribeiro',
    category: 'Facial',
    tag: 'Assinatura',
    highlightBadge: 'Método exclusivo',
    durationLabel: 'Facial',
    priceLabel: 'Sob consulta',
    description:
      'Este método que eu desenvolvi tem um resultado incrível. Totalmente indolor, sem uso de aparelhos e feito com produtos naturais, consegue além da remoção de cravos, clarear e iluminar a pele. Inclusive grávidas podem fazer.',
    benefits: [
      'Totalmente indolor e sem uso de aparelhos',
      'Feito com produtos naturais',
      'Remove cravos, clareia e ilumina a pele',
      'Seguro para gestantes',
    ],
    recommendedFor: 'Quem busca uma pele limpa, luminosa e renovada sem desconforto.',
    isSignature: true,
    imageUrl: '/src/assets/images/t_limpeza_cr_seda.jpg',
    tone: 'card-teal-1',
    initials: 'CS',
  },
  {
    id: 'perfect-stril',
    name: 'Perfect Stril',
    subtitle: 'Fim das estrias · Sem pigmentos',
    category: 'Corporal',
    tag: 'Destaque',
    highlightBadge: 'Até 90% de melhora',
    durationLabel: 'Corporal',
    priceLabel: 'Sob consulta',
    description:
      'Tratamento moderno e inovador para eliminação de estrias. No protocolo conseguimos melhorar até 90% a aparência, profundidade e cor das estrias, sem pigmentos. Tratamento não invasivo e indolor.',
    benefits: [
      'Melhora de até 90% na aparência, profundidade e cor',
      'Não utiliza pigmentos',
      'Tratamento não invasivo e indolor',
      'Avaliação individualizada por região',
    ],
    recommendedFor: 'Quem deseja suavizar estrias de forma natural, segura e sem camuflagem.',
    isSignature: true,
    imageUrl: '/src/assets/images/t_perfect_stril.jpg',
    tone: 'card-deep',
    initials: 'PS',
  },
  {
    id: 'drenagem-renata-franca',
    name: 'Drenagem Renata França',
    subtitle: 'Drenagem & modelagem corporal',
    category: 'Corporal',
    tag: 'Destaque',
    highlightBadge: 'Resultado na 1.ª sessão',
    durationLabel: 'Corporal',
    priceLabel: 'Sob consulta',
    description:
      'Esta drenagem, criada por uma brasileira, se diferencia da tradicional porque tem movimentos mais fortes e repetitivos, conseguindo além de drenar também modelar o corpo com resultados incríveis em uma só sessão.',
    benefits: [
      'Movimentos mais firmes, precisos e repetitivos',
      'Drena líquidos e auxilia na modelagem corporal',
      'Sensação imediata de leveza e bem-estar',
      'Sem deixar roxos ou dor excessiva',
    ],
    recommendedFor: 'Retenção de líquidos, inchaço, sensação de peso e definição corporal.',
    isSignature: true,
    imageUrl: '/src/assets/images/t_drenagem_renata.jpg',
    tone: 'card-sage-1',
    initials: 'RF',
  },
  {
    id: 'dermaplaning',
    name: 'Dermaplaning',
    subtitle: 'Renovação e toque aveludado',
    category: 'Facial',
    tag: 'Facial',
    highlightBadge: 'Luminosidade imediata',
    durationLabel: 'Facial',
    priceLabel: 'Sob consulta',
    description:
      'Esfoliação física delicada que remove células mortas e penugem facial fina, deixando a textura da pele mais uniforme, macia e pronta para absorver ativos.',
    benefits: [
      'Remove células mortas e lanugem facial',
      'Textura visivelmente mais lisa e uniforme',
      'Potencializa hidratação e acabamento da maquilhagem',
    ],
    recommendedFor: 'Peles opacas que precisam de renovação suave e viço.',
    imageUrl: '/src/assets/images/t_dermaplaning.jpg',
    tone: 'card-aqua',
    initials: 'DP',
  },
  {
    id: 'limpeza-tradicional',
    name: 'Limpeza de Pele Tradicional',
    subtitle: 'Higienização facial completa',
    category: 'Facial',
    tag: 'Facial',
    highlightBadge: 'Essencial',
    durationLabel: 'Facial',
    priceLabel: 'Sob consulta',
    description:
      'Protocolo clássico para desobstrução dos poros, controlo da oleosidade e renovação equilibrada da pele, respeitando a necessidade de cada tipo de rosto.',
    benefits: [
      'Desobstrução profunda dos poros',
      'Equilíbrio da oleosidade e hidratação',
      'Sensação duradoura de frescor',
    ],
    recommendedFor: 'Manutenção periódica da saúde facial.',
    imageUrl: '/src/assets/images/t_limpeza_tradicional.jpg',
    tone: 'card-mist',
    initials: 'LT',
  },
  {
    id: 'silk-skin',
    name: 'Silk Skin',
    subtitle: 'Brilho para a pele',
    category: 'Facial',
    tag: 'Facial',
    highlightBadge: 'Glow natural',
    durationLabel: 'Facial',
    priceLabel: 'Sob consulta',
    description:
      'Tratamento focado em devolver brilho saudável, hidratação e viço à pele, com acabamento sedoso e aparência descansada.',
    benefits: [
      'Brilho saudável e natural',
      'Hidratação profunda da superfície cutânea',
      'Ideal antes de eventos ou como cuidado regular',
    ],
    recommendedFor: 'Peles desidratadas, cansadas ou sem luminosidade.',
    imageUrl: '/src/assets/images/t_silk_skin.jpg',
    tone: 'card-teal-2',
    initials: 'SS',
  },
  {
    id: 'radiofrequencia-facial',
    name: 'Radiofrequência Facial',
    subtitle: 'Reafirmar e estimular colágeno',
    category: 'Facial',
    tag: 'Facial',
    highlightBadge: 'Firmeza',
    durationLabel: 'Facial',
    priceLabel: 'Sob consulta',
    description:
      'Tecnologia não invasiva que aquece suavemente as camadas profundas da pele para estimular firmeza, sustentação e vitalidade facial.',
    benefits: [
      'Efeito reafirmante progressivo',
      'Estímulo natural da firmeza da pele',
      'Sessão confortável sem tempo de recuperação',
    ],
    recommendedFor: 'Quem deseja mais firmeza e contorno facial.',
    imageUrl: '/src/assets/images/t_radiofreq_facial.jpg',
    tone: 'card-sage-2',
    initials: 'RF',
  },
  {
    id: 'hidra-gloss',
    name: 'Hidra Gloss',
    subtitle: 'Hidratação e brilho labial',
    category: 'Facial',
    tag: 'Facial',
    highlightBadge: 'Realce suave',
    durationLabel: 'Facial',
    priceLabel: 'Sob consulta',
    description:
      'Cuidado labial regenerador que devolve maciez, hidratação intensa e aspecto saudável e naturalmente luminoso aos lábios.',
    benefits: [
      'Combate o ressecamento labial',
      'Realça a cor natural e a textura',
      'Efeito hidratado e suave',
    ],
    recommendedFor: 'Lábios ressecados ou com linhas finas de desidratação.',
    imageUrl: '/src/assets/images/t_hidra_gloss.jpg',
    tone: 'card-sand',
    initials: 'HG',
  },
  {
    id: 'lash-lifting',
    name: 'Lash Lifting',
    subtitle: 'Curvatura natural dos cílios',
    category: 'Facial',
    tag: 'Facial',
    highlightBadge: 'Olhar aberto',
    durationLabel: 'Facial',
    priceLabel: 'Sob consulta',
    description:
      'Realce dos cílios naturais com curvatura elegante e duradoura, dispensando extensões e valorizando o olhar no dia a dia.',
    benefits: [
      'Valoriza os próprios cílios com naturalidade',
      'Praticidade na rotina diária',
      'Acabamento leve e elegante',
    ],
    recommendedFor: 'Quem procura um olhar mais definido sem extensões.',
    imageUrl: '/src/assets/images/t_lash_lifting.jpg',
    tone: 'card-aqua',
    initials: 'LL',
  },
  {
    id: 'drenagem-linfatica',
    name: 'Drenagem Linfática',
    subtitle: 'Bem-estar e redução de retenção',
    category: 'Corporal',
    tag: 'Corporal',
    highlightBadge: 'Leveza',
    durationLabel: 'Corporal',
    priceLabel: 'Sob consulta',
    description:
      'Massagem suave e ritmada voltada à estimulação do sistema linfático, alívio de inchaço e relaxamento corporal profundo.',
    benefits: [
      'Auxilia na redução de líquidos retidos',
      'Promove leveza nas pernas e abdómen',
      'Efeito calmante e restaurador',
    ],
    recommendedFor: 'Inchaço, cansaço físico e cuidados de bem-estar.',
    imageUrl: '/src/assets/images/t_drenagem_linfatica.jpg',
    tone: 'card-mist',
    initials: 'DL',
  },
  {
    id: 'depilacao-cera',
    name: 'Depilação a Cera',
    subtitle: 'Prática e duradoura',
    category: 'Corporal',
    tag: 'Corporal',
    highlightBadge: 'Pele lisinha',
    durationLabel: 'Corporal',
    priceLabel: 'Sob consulta',
    description:
      'Remoção prática e cuidadosa dos pelos com pele lisinha e bem tratada por mais tempo.',
    benefits: [
      'Resultado prático e duradouro',
      'Cuidado com a sensibilidade da pele',
      'Atendimento ágil e higiénico',
    ],
    recommendedFor: 'Quem procura praticidade semanal e toque macio.',
    imageUrl: '/src/assets/images/t_depilacao_cera.jpg',
    tone: 'card-sand',
    initials: 'DC',
  },
  {
    id: 'eletroestimulacao',
    name: 'Eletroestimulação',
    subtitle: 'Tonicidade e estímulo muscular',
    category: 'Corporal',
    tag: 'Corporal',
    highlightBadge: 'Tonicidade',
    durationLabel: 'Corporal',
    priceLabel: 'Sob consulta',
    description:
      'Recurso corporal que auxilia no fortalecimento muscular, tonicidade da região tratada e suporte em protocolos de contorno.',
    benefits: [
      'Complemento eficaz para firmeza e tônus',
      'Protocolo adaptado à zona corporal',
      'Potencializa resultados quando combinado',
    ],
    recommendedFor: 'Quem deseja reforçar a tonicidade muscular e o contorno.',
    imageUrl: '/src/assets/images/t_eletroestimulacao.jpg',
    tone: 'card-teal-2',
    initials: 'EE',
  },
  {
    id: 'radiofrequencia-corporal',
    name: 'Radiofrequência Corporal',
    subtitle: 'Firmeza e qualidade da pele',
    category: 'Corporal',
    tag: 'Corporal',
    highlightBadge: 'Reafirmação',
    durationLabel: 'Corporal',
    priceLabel: 'Sob consulta',
    description:
      'Tratamento confortável focado na melhoria da flacidez tissular e da textura da pele em áreas como abdómen, braços, coxas e glúteos.',
    benefits: [
      'Melhora o aspeto de flacidez',
      'Contribui para uma pele mais firme e lisa',
      'Procedimento não invasivo',
    ],
    recommendedFor: 'Firmeza cutânea e cuidado pós-variações de peso.',
    imageUrl: '/src/assets/images/t_radiofreq_corporal.jpg',
    tone: 'card-teal-1',
    initials: 'RC',
  },
  {
    id: 'lipocavitacao',
    name: 'Lipocavitação',
    subtitle: 'Apoio à redução localizada',
    category: 'Corporal',
    tag: 'Corporal',
    highlightBadge: 'Contorno',
    durationLabel: 'Corporal',
    priceLabel: 'Sob consulta',
    description:
      'Tecnologia não invasiva voltada a zonas de gordura localizada, frequentemente integrada a protocolos de drenagem e modelagem.',
    benefits: [
      'Atuação direcionada a áreas específicas',
      'Sem cortes nem período de repouso',
      'Integra-se facilmente à drenagem',
    ],
    recommendedFor: 'Definição de medidas e protocolos corporais personalizados.',
    imageUrl: '/src/assets/images/t_lipocavitacao.jpg',
    tone: 'card-sage-2',
    initials: 'LC',
  },
  {
    id: 'massagem-turbinada',
    name: 'Massagem Turbinada (Glúteos)',
    subtitle: 'Modelagem e firmeza',
    category: 'Corporal',
    tag: 'Corporal',
    highlightBadge: 'Glúteos',
    durationLabel: 'Corporal',
    priceLabel: 'Sob consulta',
    description:
      'Técnica vigorosa de modelagem direcionada à ativação da circulação local, melhoria do contorno e realce da região dos glúteos.',
    benefits: [
      'Estimula a circulação e o aspeto da pele',
      'Apoio visível à definição dos glúteos',
      'Pode ser combinada com radiofrequência ou drenagem',
    ],
    recommendedFor: 'Realce, contorno e tonicidade na região dos glúteos.',
    imageUrl: '/src/assets/images/t_massagem_turbinada.jpg',
    tone: 'card-deep',
    initials: 'MT',
  },
  {
    id: 'depilacao-laser',
    name: 'Depilação a Laser',
    subtitle: 'Redução progressiva e duradoura',
    category: 'Corporal',
    tag: 'Corporal',
    highlightBadge: 'Pele lisinha',
    durationLabel: 'Corporal',
    priceLabel: 'Sob consulta',
    description:
      'Tecnologia segura e eficaz para redução progressiva dos pelos, proporcionando praticidade, conforto e pele lisinha por muito mais tempo.',
    benefits: [
      'Redução progressiva e duradoura dos pelos',
      'Atendimento seguro e confortável',
      'Ideal para diferentes zonas corporais',
    ],
    recommendedFor: 'Quem busca liberdade e praticidade no dia a dia.',
    imageUrl: '/src/assets/images/t_depilacao_laser.jpg',
    tone: 'card-teal-1',
    initials: 'DL',
  },
];

export const CONCERNS: ConcernItem[] = [
  {
    id: 'estrias',
    quote: '“Você vai deixar suas estrias decidirem como você se sente?”',
    category: 'ESTRIAS',
    description:
      'Com o protocolo Perfect Stril conseguimos melhorar até 90% a aparência, profundidade e cor das estrias, sem pigmentos, de forma não invasiva e indolor.',
    recommendedTreatments: ['Perfect Stril (Fim das Estrias)', 'Radiofrequência Corporal'],
    tone: 'deep-petrol',
    imageUrl: '/src/assets/images/concern_estrias_care_1797651780293.jpg',
  },
  {
    id: 'drenagem-correta',
    quote: '“Drenagem deixou roxos e ficou dolorido?”',
    category: 'DRENAGEM',
    description:
      'Há algo errado aí. A drenagem bem executada combina movimentos mais fortes e repetitivos com técnica segura: drena e modela com resultados em uma só sessão, sem machucar.',
    recommendedTreatments: ['Drenagem Linfática'],
    tone: 'teal-mist',
    imageUrl: '/src/assets/images/concern_drenagem_gentle_1797651781365.jpg',
  },
  {
    id: 'pele-longo-prazo',
    quote: '“A pele que você quer não se constrói em um dia.”',
    category: 'CUIDADO FACIAL',
    description:
      'É durante o inverno e com constância que uma pele renovada, luminosa e saudável é construída. Planejamos o cuidado facial certo para sua estação e rotina.',
    recommendedTreatments: ['Limpeza de Pele CR Seda', 'Dermaplaning', 'Silk Skin'],
    tone: 'eucalyptus',
    imageUrl: '/src/assets/images/concern_pele_inverno_single_1797651806414.jpg',
  },
  {
    id: 'indolor-gestante',
    quote: '“Quero limpar e iluminar a pele sem dor nem aparelhos.”',
    category: 'MÉTODO NATURAL',
    description:
      'O método exclusivo CR Seda remove cravos, clareia e ilumina utilizando produtos naturais e sem aparelhos — inclusive grávidas podem fazer.',
    recommendedTreatments: ['Limpeza de Pele CR Seda'],
    tone: 'sage-spa',
    imageUrl: '/src/assets/images/concern_metodo_natural_1797651781385.jpg',
  },
  {
    id: 'contorno-firmeza',
    quote: '“Procuro firmeza, leveza e definição corporal.”',
    category: 'MODELAGEM',
    description:
      'Combinamos técnicas manuais e tecnologias corporais de forma personalizada para apoiar a redução de medidas, tonicidade e realce dos glúteos.',
    recommendedTreatments: [
      'Lipocavitação',
      'Radiofrequência Corporal',
      'Eletroestimulação',
      'Massagem Turbinada (Glúteos)',
    ],
    tone: 'twilight-teal',
    imageUrl: '/src/assets/images/concern_contorno_firmeza_1797651782901.jpg',
  },
  {
    id: 'realce-natural',
    quote: '“Quero realçar o olhar e os lábios com leveza.”',
    category: 'REALCE NATURAL',
    description:
      'Pequenos cuidados que transformam a expressão sem perder a naturalidade: cílios curvados, lábios hidratados e pele com brilho saudável.',
    recommendedTreatments: ['Lash Lifting', 'Hidra Gloss', 'Depilação a Cera'],
    tone: 'soft-linen',
    imageUrl: '/src/assets/images/concern_realce_natural_1797651783429.jpg',
  },
];

export const SERVICES: ServiceCategoryCard[] = [
  {
    id: 'facial',
    title: 'Estética Facial',
    meta: '7 TRATAMENTOS · PORTO',
    countLabel: '7 protocolos',
    description:
      'Cuidados completos para limpar, renovar, iluminar e reafirmar o rosto — incluindo o método exclusivo CR Seda.',
    items: [
      'Limpeza de Pele Tradicional',
      'Limpeza de Pele CR Seda',
      'Dermaplaning',
      'Silk Skin (Brilho para a Pele)',
      'Radiofrequência (Reafirmar)',
      'Hidra Gloss',
      'Lash Lifting',
    ],
    idealFor: 'Cravos, opacidade, firmeza facial, hidratação labial e realce do olhar.',
    tone: 'teal-mist',
    imageUrl: '/src/assets/images/s_estetica_facial.jpg',
  },
  {
    id: 'corporal',
    title: 'Estética Corporal',
    meta: '9 TRATAMENTOS · PORTO',
    countLabel: '9 protocolos',
    description:
      'Protocolos de drenagem, modelagem, firmeza, depilação e o tratamento moderno Perfect Stril para estrias.',
    items: [
      'Drenagem Linfática',
      'Drenagem Renata França',
      'Perfect Stril (Fim das Estrias)',
      'Depilação a Cera',
      'Depilação a Laser',
      'Eletroestimulação',
      'Radiofrequência',
      'Lipocavitação',
      'Massagem Turbinada (Glúteos)',
    ],
    idealFor: 'Retenção de líquidos, estrias, contorno corporal, glúteos e depilação.',
    tone: 'deep-petrol',
    imageUrl: '/src/assets/images/s_estetica_corporal.jpg',
  },
];

export const METHODS: MethodItem[] = [
  {
    id: 'cr-seda',
    shortTitle: 'CR Seda',
    eyebrow: 'MÉTODO EXCLUSIVO · CLÉO RIBEIRO',
    title: 'Limpeza CR Seda',
    summary:
      'Este método que eu desenvolvi tem um resultado incrível. Totalmente indolor, sem uso de aparelhos e feito com produtos naturais, consegue além da remoção de cravos, clarear e iluminar a pele. Inclusive grávidas podem fazer.',
    durationNote: 'Indolor & natural',
    badgeNote: 'Apta para gestantes',
    highlights: [
      'Remoção de cravos sem dor',
      'Sem uso de aparelhos, apenas produtos naturais',
      'Clareia e ilumina a pele desde o atendimento',
    ],
    linkedTreatmentIds: ['limpeza-cr-seda'],
    tone: 'teal-mist',
    imageUrl: '/src/assets/images/cr_seda_hands_1798132100001.jpg',
  },
  {
    id: 'perfect-stril',
    shortTitle: 'Perfect Stril',
    eyebrow: 'TRATAMENTO MODERNO · FIM DAS ESTRIAS',
    title: 'Perfect Stril',
    summary:
      'Tratamento moderno e inovador para eliminação de estrias. No protocolo conseguimos melhorar até 90% a aparência, profundidade e cor das estrias, sem pigmentos. Tratamento não invasivo e indolor.',
    durationNote: 'Até 90% de melhora',
    badgeNote: 'Sem pigmentos',
    highlights: [
      'Não utiliza pigmentos de camuflagem',
      'Não invasivo e indolor',
      'Melhora aparência, profundidade e cor das estrias',
    ],
    linkedTreatmentIds: ['perfect-stril'],
    tone: 'deep-petrol',
    imageUrl: '/src/assets/images/perfect_stril_hands_1798132100002.jpg',
  },
  {
    id: 'renata-franca',
    shortTitle: 'Renata França',
    eyebrow: 'MÉTODO BRASILEIRO · DRENAGEM MODELADORA',
    title: 'Renata França',
    summary:
      'Esta drenagem, criada por uma brasileira, se diferencia da tradicional porque tem movimentos mais fortes e repetitivos, conseguindo além de drenar também modelar o corpo com resultados incríveis em uma só sessão.',
    durationNote: '1 sessão visível',
    badgeNote: 'Drena e modela',
    highlights: [
      'Movimentos mais firmes e repetitivos',
      'Combina drenagem linfática com modelagem',
      'Resultados incríveis logo na primeira sessão',
    ],
    linkedTreatmentIds: ['drenagem-renata-franca'],
    tone: 'sage-spa',
    imageUrl: '/src/assets/images/drenagem_renata_hands_1798132059403.jpg',
  },
  {
    id: 'silk-dermaplaning',
    shortTitle: 'Luminosidade',
    eyebrow: 'RENOVAÇÃO FACIAL · VIÇO E TEXTURA',
    title: 'Silk & Dermaplaning',
    summary:
      'Protocolos pensados para renovar a textura, devolver brilho saudável e preparar a pele para absorver melhor cada ativo.',
    durationNote: 'Facial',
    badgeNote: 'Brilho imediato',
    highlights: [
      'Dermaplaning para toque liso e renovado',
      'Silk Skin focado em brilho e viço',
      'Hidra Gloss e Lash Lifting para realce natural',
    ],
    linkedTreatmentIds: ['dermaplaning', 'silk-skin'],
    tone: 'eucalyptus',
    imageUrl: '/src/assets/images/dermaplaning_facial_1797651319380.jpg',
  },
  {
    id: 'modelagem-corporal',
    shortTitle: 'Modelagem',
    eyebrow: 'ESTÉTICA CORPORAL · FIRMEZA E CONTORNO',
    title: 'Contorno & Firmeza',
    summary:
      'Associação estratégica de recursos manuais e equipamentos para firmeza da pele, definição localizada e realce dos glúteos.',
    durationNote: 'Sob avaliação',
    badgeNote: 'Protocolo personalizado',
    highlights: [
      'Radiofrequência, Eletroestimulação e Lipocavitação',
      'Massagem Turbinada com foco nos glúteos',
      'Planeamento ajustado ao objetivo de cada cliente',
    ],
    linkedTreatmentIds: ['lipocavitacao', 'massagem-turbinada'],
    tone: 'twilight-teal',
    imageUrl: '',
  },
];

export const HOW_IT_STARTS: HowItStartsStep[] = [
  {
    number: '01',
    badgeText: 'Contacto direto · (+351) 935 820 772',
    title: 'Fale comigo sobre o seu objetivo',
    description:
      'Envie uma mensagem pelo formulário ou WhatsApp contando o que gostaria de cuidar no rosto ou no corpo.',
    tone: 'sage-spa',
    imageUrl: '/src/assets/images/cleo_ribeiro_portrait.jpg',
  },
  {
    number: '02',
    badgeText: 'Plano personalizado para a sua pele',
    title: 'Definimos o melhor protocolo',
    description:
      'Com base em mais de 23 anos de experiência, indico os tratamentos ideais para o seu caso, fase e rotina.',
    tone: 'teal-mist',
    imageUrl: '/src/assets/images/step_02_protocolo.jpg',
  },
  {
    number: '03',
    badgeText: 'Rua de Santa Catarina 1500 · Porto',
    title: 'Viva essa experiência no estúdio',
    description:
      'Atendimento calmo, individualizado e focado em resultados visíveis e autoestima desde a primeira sessão.',
    tone: 'deep-petrol',
    imageUrl: '/src/assets/images/step_03_estudio_porto_1797652968389.jpg',
  },
];

export const WHAT_TO_EXPECT: ExpectItem[] = [
  {
    id: 'experiencia',
    title: '+20 anos de experiência',
    description:
      'Atuação sólida em estética facial e corporal, unindo técnica apurada e olhar atento a cada cliente.',
    icon: 'check',
    variant: 'cream',
  },
  {
    id: 'indolor',
    title: 'Métodos indolores & naturais',
    description:
      'Protocolos como CR Seda e Perfect Stril priorizam conforto, segurança e resultados sem agressão.',
    icon: 'clock',
    variant: 'espresso',
  },
  {
    id: 'formadora',
    title: 'Formadora há +10 anos',
    description:
      'Mais de uma década formando novas profissionais da estética — rigor técnico que se reflete no seu atendimento.',
    icon: 'lock',
    variant: 'linen',
  },
  {
    id: 'autoestima',
    title: 'Foco em autoestima real',
    description:
      'Cada sessão é pensada para cuidar da pele, do corpo e da confiança de forma acolhedora e honesta.',
    icon: 'switch',
    variant: 'linen',
  },
];

export const FEES_CONTENT = {
  eyebrow: 'VALORES & AGENDAMENTOS',
  titleLead: 'Atendimento claro,',
  titleItalic: 'sem surpresas.',
  subtitle:
    'Consulte os valores e durações atualizados diretamente pelo nosso painel administrativo. Protocolos especiais e pacotes podem ser confirmados no agendamento.',
  badges: ['Avaliação personalizada', 'Protocolos individuais', 'Pacotes corporais'],
  ctaLabel: 'Ver lista de tratamentos',
  cardEyebrow: 'COMO FUNCIONA O AGENDAMENTO',
  cardTitle: 'Simples, direto e pessoal.',
  steps: [
    {
      title: 'Escolha o foco desejado',
      description: 'Facial, corporal, estrias ou um protocolo assinatura como o CR Seda.',
    },
    {
      title: 'Confirme horário e valor',
      description: 'Resposta direta pelo WhatsApp ou telefone (+351) 935 820 772.',
    },
    {
      title: 'Atendimento no Porto',
      description: 'Rua de Santa Catarina 1500, 4000-498 · Porto, Portugal.',
    },
  ],
  table: [
    {
      service: 'Limpeza de Pele CR Seda',
      category: 'Facial · Assinatura',
      duration: 'A definir',
      fee: 'Sob consulta',
      notes: 'Indolor, natural, apta para grávidas',
    },
    {
      service: 'Limpeza Tradicional / Dermaplaning / Silk Skin',
      category: 'Facial',
      duration: 'A definir',
      fee: 'Sob consulta',
      notes: 'Renovação e luminosidade facial',
    },
    {
      service: 'Radiofrequência Facial · Hidra Gloss · Lash Lifting',
      category: 'Facial',
      duration: 'A definir',
      fee: 'Sob consulta',
      notes: 'Firmeza, hidratação e olhar natural',
    },
    {
      service: 'Perfect Stril (Fim das Estrias)',
      category: 'Corporal · Destaque',
      duration: 'Sob avaliação',
      fee: 'Sob consulta',
      notes: 'Até 90% de melhora, sem pigmentos',
    },
    {
      service: 'Drenagem Renata França & Linfática',
      category: 'Corporal',
      duration: 'A definir',
      fee: 'Sob consulta',
      notes: 'Sessão avulsa ou pacote',
    },
    {
      service:
        'Depilação · Eletroestimulação · Radiofrequência · Lipocavitação · Turbinada',
      category: 'Corporal',
      duration: 'A definir',
      fee: 'Sob consulta',
      notes: 'Protocolo conforme zona corporal',
    },
  ],
  cancellationPolicy:
    'Para alterar ou remarcar a sua sessão, basta avisar com antecedência pelo WhatsApp ou telefone (+351) 935 820 772.',
};

export const VOICE_CARDS: VoiceCard[] = [
  {
    id: 'voice-cr-seda',
    isFeatureCard: true,
    eyebrow: 'MÉTODO CR SEDA',
    title: 'Cléo Ribeiro',
    subtitle: 'Esteticista e Formadora',
    quote: '',
    summary:
      'Desenvolvido pessoalmente pela Cléo, o método CR Seda remove cravos sem dor, sem aparelhos e com produtos naturais — seguro inclusive para gestantes.',
    tone: 'card-teal-1',
    imageUrl: '/src/assets/images/cleo_ribeiro_portrait.jpg',
  },
  {
    id: 'voice-inverno',
    isFeatureCard: false,
    eyebrow: 'NA VOZ DA CLÉO',
    title: 'Cléo Ribeiro',
    subtitle: 'Cuidado facial contínuo',
    quote:
      'O verão dos seus sonhos começa agora: a pele que você quer não se constrói em um dia — é durante o inverno que ela é construída.',
    summary: '',
    tone: 'card-mist',
    imageUrl: '',
  },
  {
    id: 'voice-perfect',
    isFeatureCard: true,
    eyebrow: 'PERFECT STRIL',
    title: 'Fim das Estrias',
    subtitle: 'Não invasivo e indolor',
    quote: '',
    summary:
      'No protocolo Perfect Stril conseguimos melhorar até 90% a aparência, profundidade e cor das estrias, sem pigmentos.',
    tone: 'card-deep',
    imageUrl: '/src/assets/images/voice_estrias.jpg',
  },
  {
    id: 'voice-drenagem',
    isFeatureCard: false,
    eyebrow: 'NA VOZ DA CLÉO',
    title: 'Cléo Ribeiro',
    subtitle: 'Drenagem Renata França',
    quote:
      'Drenagem deixou roxos e ficou dolorido? Tem algo errado aí. A técnica certa drena e modela com resultados desde a primeira sessão.',
    summary: '',
    tone: 'card-sage-1',
    imageUrl: '',
  },
  {
    id: 'voice-formacao',
    isFeatureCard: true,
    eyebrow: 'FORMAÇÃO & EXPERIÊNCIA',
    title: '+10 anos formando',
    subtitle: 'Profissionais da estética',
    quote: '',
    summary:
      'Além do atendimento em cabine no Porto, a Cléo é formadora há mais de 10 anos, compartilhando prática real e ética profissional.',
    tone: 'card-teal-2',
    imageUrl: '/src/assets/images/voice_formacao_cleo_1797798815349.jpg',
  },
];

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'pele-no-inverno',
    category: 'PELE & ROTINA',
    readTime: '3 MIN DE LEITURA',
    date: '@cleo.esteticista',
    title: 'A pele que você quer não se constrói em um dia',
    excerpt:
      'Por que o inverno é a estação ideal para renovar, clarear e preparar a pele com constância.',
    tone: 'teal-mist',
    imageUrl: '/src/assets/images/journal_pele_inverno_1797798817093.jpg',
    paragraphs: [
      'Muitas pessoas só lembram de intensificar os cuidados faciais quando o calor já chegou. No entanto, é nos meses mais amenos que a pele responde melhor a protocolos de renovação e luminosidade.',
      'Com menos exposição solar direta, conseguimos trabalhar textura, brilho e equilíbrio da pele com ainda mais segurança e constância.',
      'Protocolos como a Limpeza de Pele CR Seda, Dermaplaning e Silk Skin ajudam a remover impurezas e células mortas de forma confortável, mantendo o viço ao longo de todo o ano.',
      'Cuidar da pele não é sobre pressa — é sobre criar uma rotina possível, orientada por quem acompanha de perto o que o seu rosto precisa em cada estação.',
    ],
    takeaways: [
      'Aproveite o inverno para construir uma base saudável e luminosa.',
      'A constância traz resultados mais duradouros do que soluções imediatas.',
      'Peça uma avaliação antes de escolher o seu próximo protocolo facial.',
    ],
  },
  {
    id: 'drenagem-sem-dor',
    category: 'DRENAGEM',
    readTime: '3 MIN DE LEITURA',
    date: '@cleo.esteticista',
    title: 'Drenagem deixou roxos? Tem algo errado aí',
    excerpt:
      'Entenda a diferença da Drenagem Renata França e por que a técnica correta não precisa machucar.',
    tone: 'sage-spa',
    imageUrl: '/src/assets/images/journal_drenagem_sem_dor_1797798818537.jpg',
    paragraphs: [
      'Uma dúvida muito comum no estúdio é se a drenagem modeladora precisa doer ou deixar marcas roxas para “fazer efeito”. A resposta é clara: não.',
      'A Drenagem Renata França se diferencia da tradicional porque usa movimentos mais firmes e repetitivos, mas sempre respeitando a anatomia e o conforto do corpo.',
      'Quando bem executada, ela reduz a sensação de inchaço, promove leveza imediata e ajuda a modelar o contorno corporal já em uma só sessão — sem hematomas.',
      'O resultado vem da técnica, da cadência correta e do conhecimento de quem aplica.',
    ],
    takeaways: [
      'Dor intensa e hematomas não são sinais de uma boa drenagem.',
      'A técnica Renata França une firmeza, ritmo e segurança.',
      'Os resultados de leveza e desinchaço podem ser sentidos já na 1.ª sessão.',
    ],
  },
  {
    id: 'perfect-stril-estrias',
    category: 'ESTRIAS',
    readTime: '3 MIN DE LEITURA',
    date: '@cleo.esteticista',
    title: 'Você vai deixar suas estrias decidirem como você se sente?',
    excerpt:
      'Conheça o Perfect Stril: tratamento moderno, não invasivo, indolor e sem uso de pigmentos.',
    tone: 'deep-petrol',
    imageUrl: '/src/assets/images/journal_perfect_stril_1797798818055.jpg',
    paragraphs: [
      'Durante muito tempo, quem tinha estrias ouvia que não existia solução ou que a única alternativa era tentar camuflá-las com pigmentos.',
      'Hoje, com o protocolo moderno Perfect Stril, conseguimos melhorar até 90% a aparência, profundidade e cor das estrias sem recorrer a pigmentos.',
      'O tratamento é não invasivo e indolor, pensado para estimular a regeneração natural da própria pele em cada região tratada.',
      'Cada corpo tem a sua história — e cuidar do que te incomoda é uma escolha de autoestima, conforto e bem-estar.',
    ],
    takeaways: [
      'Melhora de até 90% na aparência, profundidade e cor das estrias.',
      'Protocolo sem pigmentos, não invasivo e indolor.',
      'Avaliação personalizada para alinhar expectativas reais.',
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'gestantes',
    question: 'Grávidas podem fazer a Limpeza de Pele CR Seda?',
    answer:
      'Sim! O método CR Seda foi desenvolvido pela Cléo Ribeiro sem uso de aparelhos e com produtos naturais, sendo totalmente indolor e seguro inclusive para gestantes.',
  },
  {
    id: 'perfect-stril-faq',
    question: 'O tratamento Perfect Stril usa pigmentos ou dói?',
    answer:
      'Não. É um tratamento moderno, não invasivo, indolor e sem pigmentos. No protocolo conseguimos melhorar até 90% a aparência, profundidade e cor das estrias.',
  },
  {
    id: 'drenagem-faq',
    question: 'A Drenagem Renata França deixa hematomas?',
    answer:
      'Não deve deixar. Diferencia-se da tradicional pelos movimentos mais fortes e repetitivos, mas sempre aplicados com técnica correta — drenando e modelando com resultados incríveis em uma só sessão.',
  },
  {
    id: 'onde-fica',
    question: 'Onde fica o espaço da Cléo Ribeiro?',
    answer:
      'O atendimento acontece na Rua de Santa Catarina 1500, 4000-498, no Porto — Portugal. Os agendamentos podem ser feitos pelo telefone/WhatsApp (+351) 935 820 772.',
  },
  {
    id: 'formacao',
    question: 'A Cléo também oferece formação em estética?',
    answer:
      'Sim. Além de esteticista com mais de 20 anos de experiência, a Cléo é formadora há mais de 10 anos. Envie uma mensagem para saber sobre próximas turmas e conteúdos.',
  },
];

export const FORMACOES_CONTENT: {
  eyebrow: string;
  titleLead: string;
  titleItalic: string;
  subtitle: string;
  certBadge: string;
  scheduleNote: string;
  footnote: string;
  imageUrl: string;
  items: FormacaoItem[];
} = {
  eyebrow: 'FORMAÇÕES PROFISSIONAIS',
  titleLead: 'Formações presenciais',
  titleItalic: 'com prática real.',
  subtitle:
    'Aulas individuais no Porto conduzidas pessoalmente por Cléo Ribeiro — teoria clara, prática orientada e certificação no final.',
  certBadge: 'Formadora certificada — CCP (Certificado de Competências Pedagógicas)',
  scheduleNote: 'Aulas individuais · Não tem datas certas, mediante marcações',
  footnote:
    'Todas as formações são teórico-práticas e incluem apostila (manual) e diploma no final.',
  imageUrl: '/src/assets/images/formacao_cr_seda.jpg',
  items: [
    {
      id: 'limpeza-de-pele',
      title: 'Formação de Limpeza de Pele',
      duration: '16 horas',
      description:
        'Aprenda duas técnicas de limpeza de pele: a técnica tradicional e o método CR Seda, desenvolvido por Cléo Ribeiro. Formação teórico-prática, com treino em modelos reais, para sair pronta a trabalhar.',
      highlights: [
        'Duração: 16 horas',
        'Inclui: apostila (manual) e diploma no final',
      ],
    },
    {
      id: 'drenagem-linfatica',
      title: 'Formação de Drenagem Linfática',
      duration: '2 dias — 16 horas',
      description:
        'Formação teórico-prática de drenagem linfática manual, com treino completo da técnica e da sequência de manobras. Ideal para quem quer trabalhar bem-estar, retenção de líquidos e pós-operatório.',
      highlights: [
        'Duração: 2 dias — 16 horas',
        'Inclui: apostila (manual) e diploma no final',
      ],
    },
    {
      id: 'massagem-modeladora',
      title: 'Formação de Massagem Modeladora',
      duration: '2 dias — 16 horas',
      description:
        'Aprenda as técnicas de massagem modeladora para modelar o corpo e melhorar o contorno corporal. Formação teórico-prática, com treino das manobras passo a passo.',
      highlights: [
        'Duração: 2 dias — 16 horas',
        'Inclui: apostila (manual) e diploma no final',
        'Formadora certificada — CCP (Certificado de Competências Pedagógicas)',
      ],
    },
    {
      id: 'depilacao-a-cera',
      title: 'Formação de Depilação a Cera',
      duration: '16 horas',
      description:
        'Formação teórico-prática de depilação a cera, com as técnicas e os cuidados para um serviço seguro, higiénico e com bom acabamento, em todas as zonas do corpo.',
      highlights: [
        'Duração: 16 horas',
        'Inclui: apostila (manual) e diploma no final',
      ],
    },
  ],
};

export const FOOTER_LINKS = {
  practice: [
    {label: 'Tratamentos', href: '#therapists'},
    {label: 'Formações', href: '#formacoes'},
    {label: 'Sobre a Cléo', href: '#approach'},
    {label: 'Valores & Marcações', href: '#fees'},
    {label: 'Dicas', href: '#journal'},
    {label: 'Contacto', href: '#contact'},
  ],
  services: [
    {label: 'Estética Facial', href: '#services'},
    {label: 'Estética Corporal', href: '#services'},
    {label: 'Limpeza CR Seda', href: '#methods'},
    {label: 'Perfect Stril', href: '#methods'},
    {label: 'Drenagem Renata França', href: '#methods'},
  ],
  legal: [
    {label: 'Política de privacidade', href: '#faq'},
    {label: 'Termos de uso', href: '#faq'},
    {label: 'Instagram @cleo.esteticista', href: SITE_META.instagramHref},
  ],
};

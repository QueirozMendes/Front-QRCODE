// ============================================================================
// PÁGINAS DE SOLUÇÕES (SEO)
// ----------------------------------------------------------------------------
// Cada entrada vira uma landing page em /solucoes/[slug], otimizada pra uma
// busca de alto volume no Google Brasil. Conteúdo em PT-BR com FAQ (gera
// JSON-LD FAQPage), passos, benefícios e links internos cruzados.
// ============================================================================

export interface SolucaoFAQ {
  q: string
  a: string
}

export interface SolucaoBenefit {
  title: string
  description: string
}

export interface Solucao {
  slug: string
  label: string
  metaTitle: string
  metaDescription: string
  keywords: string
  h1: string
  subtitle: string
  intro: string
  benefits: SolucaoBenefit[]
  steps: string[]
  faq: SolucaoFAQ[]
  related: string[]
  ctaTitle: string
  ctaSubtitle: string
}

export const solucoes: Solucao[] = [
  {
    slug: "qr-code-pix",
    label: "QR Code Pix",
    metaTitle: "QR Code Pix: Gere Grátis e Receba Pagamentos na Hora",
    metaDescription:
      "Crie seu QR Code Pix em segundos. Receba pagamentos instantâneos, acompanhe quantas pessoas escanearam e edite quando quiser. Teste grátis por 7 dias.",
    keywords:
      "qr code pix, gerar qr code pix, qr code pix grátis, criar qr code pix, qr code para receber pix, pix qr code",
    h1: "QR Code Pix: receba pagamentos em segundos",
    subtitle:
      "Gere um QR Code Pix profissional, coloque no balcão, no cardápio ou na nota fiscal — e receba na hora, sem maquininha.",
    intro:
      "O Pix se tornou a forma de pagamento preferida dos brasileiros, e o QR Code é o jeito mais rápido de receber. Com o QR Flow, você cria um QR Code Pix personalizado com a sua marca, acompanha quantas pessoas escanearam e pode atualizar a chave sem reimprimir nada.",
    benefits: [
      {
        title: "Receba sem maquininha",
        description:
          "Basta imprimir o QR Code e colocar no ponto de venda. O cliente escaneia, digita o valor e pronto — dinheiro na conta na hora, sem taxas de máquina.",
      },
      {
        title: "Personalizado com a sua marca",
        description:
          "Escolha cores, adicione seu logo e use um dos 20 modelos profissionais. Um QR Code bonito passa confiança e aumenta a conversão.",
      },
      {
        title: "Rastreável e editável",
        description:
          "Veja quantas pessoas escanearam, em que dia e horário. Trocou de banco? Atualize a chave Pix sem trocar o material impresso.",
      },
      {
        title: "Ideal pra comércio e autônomos",
        description:
          "Restaurantes, lojas, prestadores de serviço e profissionais liberais usam QR Code Pix pra agilizar o caixa e reduzir filas.",
      },
    ],
    steps: [
      "Crie sua conta grátis no QR Flow",
      "Escolha o tipo \"Pix\" e informe sua chave (CPF, CNPJ, e-mail, telefone ou aleatória)",
      "Personalize as cores e adicione seu logo",
      "Baixe em alta resolução e imprima onde quiser",
    ],
    faq: [
      {
        q: "O QR Code Pix do QR Flow é grátis?",
        a: "Sim. Você pode testar gratuitamente por 7 dias e criar seu QR Code Pix em segundos. Os planos pagos liberam analytics avançados, QR Codes ilimitados e personalização completa.",
      },
      {
        q: "Posso trocar a chave Pix depois de imprimir o QR Code?",
        a: "Sim! Essa é a grande vantagem do QR Code dinâmico do QR Flow: você atualiza a chave a qualquer momento e o mesmo QR Code impresso continua funcionando.",
      },
      {
        q: "O QR Code Pix funciona com qualquer banco?",
        a: "Sim. O QR Code Pix funciona com todos os bancos e carteiras digitais que participam do Pix — Nubank, Itaú, Bradesco, Caixa, PicPay, Mercado Pago e todos os demais.",
      },
      {
        q: "Consigo saber quantas pessoas escanearam meu QR Code Pix?",
        a: "Sim. O QR Flow mostra o número de scans, horários, dispositivos e localização aproximada — dados que ajudam você a entender o comportamento dos seus clientes.",
      },
    ],
    related: ["qr-code-whatsapp", "qr-code-para-lojas", "gerador-de-qr-code"],
    ctaTitle: "Crie seu QR Code Pix agora",
    ctaSubtitle: "Leva menos de 2 minutos. Teste grátis por 7 dias, sem cartão de crédito.",
  },
  {
    slug: "gerador-de-qr-code",
    label: "Gerador de QR Code",
    metaTitle: "Gerador de QR Code Grátis, Profissional e com Analytics",
    metaDescription:
      "Gerador de QR Code online: crie QR Codes personalizados com logo e cores, rastreie scans em tempo real e edite o destino sem reimprimir. Teste grátis.",
    keywords:
      "gerador de qr code, gerador qr code grátis, criar qr code, fazer qr code, qr code online, gerador de qr code com logo",
    h1: "Gerador de QR Code profissional e rastreável",
    subtitle:
      "Muito além do QR Code preto e branco: personalize com sua marca, edite o destino quando quiser e saiba exatamente quantas pessoas escanearam.",
    intro:
      "Geradores gratuitos criam QR Codes estáticos que você nunca mais pode mudar — e não mostram nenhum dado. O QR Flow gera QR Codes dinâmicos: você troca o link de destino a qualquer momento, acompanha cada scan em tempo real e ainda personaliza o visual com cores, logo e 20 modelos profissionais.",
    benefits: [
      {
        title: "8 tipos de QR Code",
        description:
          "Link, WhatsApp, Pix, Wi-Fi, cartão de visita (vCard), e-mail, SMS e localização. Um gerador completo pra qualquer necessidade.",
      },
      {
        title: "Edite sem reimprimir",
        description:
          "Errou o link? Mudou a promoção? Troque o destino do QR Code impresso em segundos — economia de até 80% em custos de reimpressão.",
      },
      {
        title: "Analytics em tempo real",
        description:
          "Scans por dia, dispositivo, cidade, horário e origem da campanha. Descubra o que funciona e otimize seu marketing.",
      },
      {
        title: "Design profissional",
        description:
          "20 modelos prontos, cantos personalizados, degradês e logo no centro. Seu QR Code com a cara da sua marca.",
      },
    ],
    steps: [
      "Crie sua conta grátis",
      "Escolha o tipo de QR Code (link, Pix, WhatsApp, Wi-Fi...)",
      "Personalize cores, formato e logo",
      "Baixe em alta resolução e acompanhe os scans no painel",
    ],
    faq: [
      {
        q: "Qual a diferença entre QR Code estático e dinâmico?",
        a: "O estático grava o conteúdo direto no código — impresso, nunca mais muda. O dinâmico aponta pra um link gerenciável: você pode trocar o destino, pausar e ver estatísticas de scans a qualquer momento.",
      },
      {
        q: "O QR Code gerado expira?",
        a: "Não. Enquanto sua conta estiver ativa, seus QR Codes dinâmicos continuam funcionando — e os dados de scans ficam guardados no seu painel.",
      },
      {
        q: "Posso colocar meu logo no QR Code?",
        a: "Sim. O editor do QR Flow permite adicionar logo no centro, mudar cores, aplicar degradê e escolher entre 20 modelos profissionais sem perder a leitura do código.",
      },
      {
        q: "Em que formato posso baixar o QR Code?",
        a: "Você baixa em alta resolução, pronto pra impressão em cartões, banners, embalagens, cardápios e qualquer material gráfico.",
      },
    ],
    related: ["qr-code-pix", "qr-code-whatsapp", "qr-code-rastreavel"],
    ctaTitle: "Gere seu primeiro QR Code agora",
    ctaSubtitle: "Grátis por 7 dias. Sem cartão de crédito, sem complicação.",
  },
  {
    slug: "qr-code-cardapio-digital",
    label: "QR Code para Cardápio Digital",
    metaTitle: "QR Code para Cardápio Digital: Crie o Seu em Minutos",
    metaDescription:
      "Transforme seu cardápio em digital com QR Code. Atualize preços sem reimprimir, veja horários de pico e capture contatos de clientes. Teste grátis.",
    keywords:
      "qr code cardápio digital, cardápio digital qr code, qr code cardápio, cardápio qr code restaurante, menu digital qr code",
    h1: "QR Code para cardápio digital: atualize preços sem reimprimir",
    subtitle:
      "Coloque um QR Code na mesa e deixe o cliente acessar o cardápio no celular. Mudou o preço? Atualize em segundos — o QR Code impresso continua o mesmo.",
    intro:
      "Reimprimir cardápio toda vez que o preço muda custa caro. Com o QR Code dinâmico do QR Flow, o cardápio fica no celular do cliente: você atualiza o link quando quiser, descobre os horários de pico do salão e ainda pode capturar o WhatsApp dos clientes pra enviar promoções.",
    benefits: [
      {
        title: "Zero reimpressão",
        description:
          "Mudou preço, prato ou promoção? Atualize o link do cardápio no painel — o QR Code plastificado na mesa continua funcionando.",
      },
      {
        title: "Horários de pico revelados",
        description:
          "Veja em que dias e horários os clientes mais acessam o cardápio. Dados reais pra planejar equipe e estoque.",
      },
      {
        title: "Capture clientes",
        description:
          "Combine com formulário de captação: o cliente deixa o WhatsApp e você envia promoções depois, direto pelo painel.",
      },
      {
        title: "Um QR Code por mesa",
        description:
          "Crie QR Codes separados por mesa ou área e descubra quais pontos do salão têm mais movimento.",
      },
    ],
    steps: [
      "Crie sua conta e gere um QR Code tipo Link apontando pro seu cardápio (PDF, site ou app de delivery)",
      "Personalize com as cores e o logo do restaurante",
      "Imprima e plastifique um pra cada mesa",
      "Acompanhe acessos no painel e atualize o cardápio quando quiser",
    ],
    faq: [
      {
        q: "Preciso ter um site pra usar cardápio digital com QR Code?",
        a: "Não. Você pode apontar o QR Code pra um PDF hospedado, pro seu perfil no iFood, pro catálogo do WhatsApp Business ou pra qualquer página onde seu cardápio esteja.",
      },
      {
        q: "Se eu mudar o cardápio, preciso imprimir outro QR Code?",
        a: "Não! Essa é a vantagem do QR Code dinâmico: você troca o destino no painel e o mesmo QR Code impresso passa a mostrar o cardápio novo.",
      },
      {
        q: "Consigo saber quantos clientes acessaram o cardápio?",
        a: "Sim. O painel mostra scans por dia, horário e dispositivo — assim você descobre os horários de pico e mede o movimento de cada mesa.",
      },
      {
        q: "Funciona pra delivery também?",
        a: "Sim. Muitos restaurantes colocam o QR Code na embalagem apontando pro cardápio ou pro WhatsApp de pedidos — o cliente pede de novo com um scan.",
      },
    ],
    related: ["qr-code-para-restaurantes", "qr-code-pix", "qr-code-whatsapp"],
    ctaTitle: "Crie o QR Code do seu cardápio agora",
    ctaSubtitle: "Em 5 minutos suas mesas têm cardápio digital. Teste grátis por 7 dias.",
  },
  {
    slug: "qr-code-whatsapp",
    label: "QR Code para WhatsApp",
    metaTitle: "QR Code para WhatsApp: Receba Mensagens com um Scan",
    metaDescription:
      "Crie um QR Code que abre conversa direto no seu WhatsApp com mensagem pronta. Ideal pra vitrines, cartões e embalagens. Rastreie cada scan. Teste grátis.",
    keywords:
      "qr code whatsapp, qr code para whatsapp, gerar qr code whatsapp, criar qr code whatsapp, qr code whatsapp business, link whatsapp qr code",
    h1: "QR Code para WhatsApp: transforme scans em conversas",
    subtitle:
      "O cliente escaneia e cai direto no seu WhatsApp, com mensagem pré-preenchida. Sem digitar número, sem fricção — só conversa e venda.",
    intro:
      "O WhatsApp é onde o brasileiro compra. Um QR Code na vitrine, no cartão de visita ou na embalagem elimina a barreira de anotar número: um scan e a conversa começa. Com o QR Flow você ainda define a mensagem inicial, acompanha quantas conversas cada material gerou e pode automatizar o primeiro atendimento com chatbot.",
    benefits: [
      {
        title: "Mensagem pré-preenchida",
        description:
          "Defina o texto que chega pronto: \"Oi! Vi seu anúncio e quero saber mais\". O cliente só aperta enviar.",
      },
      {
        title: "Descubra o que gera conversa",
        description:
          "Crie um QR Code pra cada material (vitrine, panfleto, embalagem) e veja no painel qual canal traz mais clientes.",
      },
      {
        title: "Atendimento automático",
        description:
          "Combine com o chatbot do QR Flow: o robô responde na hora, qualifica o cliente e captura nome e e-mail direto pro seu CRM.",
      },
      {
        title: "Número atualizável",
        description:
          "Trocou de número? Atualize no painel e todos os QR Codes impressos continuam funcionando.",
      },
    ],
    steps: [
      "Crie sua conta e escolha o tipo \"WhatsApp\"",
      "Informe seu número e a mensagem pré-preenchida",
      "Personalize o visual com sua marca",
      "Imprima na vitrine, cartão ou embalagem e acompanhe os scans",
    ],
    faq: [
      {
        q: "Funciona com WhatsApp Business?",
        a: "Sim. O QR Code abre conversa em qualquer WhatsApp — pessoal ou Business — do número que você cadastrar.",
      },
      {
        q: "Posso definir a mensagem que o cliente envia?",
        a: "Sim. Você configura a mensagem pré-preenchida, o que ajuda a identificar de onde veio o contato (ex.: \"Vi o QR Code da vitrine\").",
      },
      {
        q: "Consigo medir quantos contatos vieram do QR Code?",
        a: "Sim. Cada scan é registrado com data, horário e dispositivo. Criando um QR Code por material, você compara o desempenho de cada canal.",
      },
      {
        q: "Dá pra automatizar as respostas?",
        a: "Sim. O QR Flow tem chatbot pra WhatsApp: ele responde automaticamente, faz perguntas e salva os dados do cliente como lead no seu CRM.",
      },
    ],
    related: ["qr-code-cartao-de-visita", "qr-code-pix", "qr-code-para-lojas"],
    ctaTitle: "Crie seu QR Code de WhatsApp agora",
    ctaSubtitle: "Mais conversas, mais vendas. Teste grátis por 7 dias.",
  },
  {
    slug: "qr-code-wifi",
    label: "QR Code para Wi-Fi",
    metaTitle: "QR Code para Wi-Fi: Conecte Clientes sem Digitar Senha",
    metaDescription:
      "Crie um QR Code de Wi-Fi: o cliente escaneia e conecta na rede automaticamente, sem digitar senha. Perfeito pra cafés, consultórios e lojas. Teste grátis.",
    keywords:
      "qr code wifi, qr code para wifi, gerar qr code wifi, qr code senha wifi, qr code rede wifi, wifi qr code",
    h1: "QR Code para Wi-Fi: conexão com um scan, sem digitar senha",
    subtitle:
      "Chega de soletrar senha de Wi-Fi pra cliente. Um QR Code na mesa ou no balcão conecta qualquer celular automaticamente.",
    intro:
      "Cafés, restaurantes, consultórios, salões e coworkings vivem repetindo a senha do Wi-Fi. Com um QR Code de Wi-Fi do QR Flow, o cliente escaneia e o celular conecta sozinho — experiência profissional e sem fricção. E se você trocar a senha, é só atualizar o código no painel.",
    benefits: [
      {
        title: "Conexão automática",
        description:
          "O QR Code carrega nome da rede e senha. O celular conecta sozinho — funciona em Android e iPhone, sem instalar nada.",
      },
      {
        title: "Senha protegida",
        description:
          "Ninguém precisa ver ou anotar a senha. Você pode trocá-la periodicamente e atualizar o QR Code sem reimprimir.",
      },
      {
        title: "Experiência premium",
        description:
          "Um QR Code bonito com sua marca na mesa passa profissionalismo e melhora a avaliação do seu estabelecimento.",
      },
      {
        title: "Aproveite o momento",
        description:
          "Cliente conectado é cliente disponível: combine com QR Code de cardápio ou WhatsApp pra transformar a visita em relacionamento.",
      },
    ],
    steps: [
      "Crie sua conta e escolha o tipo \"Wi-Fi\"",
      "Informe o nome da rede (SSID), a senha e o tipo de segurança",
      "Personalize com a identidade do seu negócio",
      "Imprima e coloque nas mesas, balcão ou recepção",
    ],
    faq: [
      {
        q: "O QR Code de Wi-Fi funciona em iPhone e Android?",
        a: "Sim. Tanto iPhone (iOS 11+) quanto Android leem QR Codes de Wi-Fi pela própria câmera e conectam automaticamente.",
      },
      {
        q: "Se eu trocar a senha do Wi-Fi, preciso de outro QR Code?",
        a: "Com o QR Flow você atualiza os dados da rede no painel e o mesmo QR Code impresso continua conectando os clientes.",
      },
      {
        q: "É seguro compartilhar o Wi-Fi por QR Code?",
        a: "É mais seguro que deixar a senha escrita na parede: o cliente conecta sem ver a senha, e você pode trocá-la regularmente sem custo de reimpressão.",
      },
      {
        q: "Onde devo colocar o QR Code de Wi-Fi?",
        a: "Nas mesas, no balcão, na recepção ou junto ao cardápio — onde o cliente senta e pega o celular. Muitos negócios combinam Wi-Fi + cardápio no mesmo display.",
      },
    ],
    related: ["qr-code-cardapio-digital", "qr-code-para-restaurantes", "qr-code-para-lojas"],
    ctaTitle: "Crie seu QR Code de Wi-Fi agora",
    ctaSubtitle: "Seus clientes conectados em segundos. Teste grátis por 7 dias.",
  },
  {
    slug: "qr-code-cartao-de-visita",
    label: "QR Code Cartão de Visita",
    metaTitle: "QR Code Cartão de Visita Digital (vCard): Crie o Seu",
    metaDescription:
      "Crie um cartão de visita digital com QR Code (vCard): a pessoa escaneia e salva seu contato completo no celular. Atualize dados sem reimprimir. Teste grátis.",
    keywords:
      "qr code cartão de visita, cartão de visita digital, vcard qr code, qr code vcard, cartão de visita qr code, cartão digital qr code",
    h1: "Cartão de visita digital com QR Code: seu contato salvo em um scan",
    subtitle:
      "A pessoa escaneia e seu nome, telefone, e-mail, empresa e site entram direto na agenda dela. Sem digitar, sem perder cartão.",
    intro:
      "Cartão de papel vai pro bolso e some. Com um QR Code vCard do QR Flow, seu contato completo é salvo na agenda do celular em segundos — e se você mudar de telefone ou empresa, atualiza os dados sem reimprimir nada. Ideal pra vendedores, corretores, advogados, médicos e qualquer profissional que vive de relacionamento.",
    benefits: [
      {
        title: "Contato completo na agenda",
        description:
          "Nome, telefones, e-mail, empresa, cargo, site e endereço — tudo salvo com um scan, sem erro de digitação.",
      },
      {
        title: "Atualize sem reimprimir",
        description:
          "Mudou de número ou de empresa? Atualize o vCard no painel: todos os cartões já distribuídos passam a entregar o contato novo.",
      },
      {
        title: "Saiba quem se interessou",
        description:
          "Veja quantas pessoas escanearam seu cartão, quando e onde — um termômetro real do seu networking.",
      },
      {
        title: "Impressione no primeiro contato",
        description:
          "QR Code personalizado com suas cores e logo no verso do cartão físico, na assinatura de e-mail ou no crachá do evento.",
      },
    ],
    steps: [
      "Crie sua conta e escolha o tipo \"vCard\"",
      "Preencha seus dados profissionais completos",
      "Personalize o QR Code com sua identidade visual",
      "Imprima no cartão físico ou use digital em assinatura de e-mail e redes sociais",
    ],
    faq: [
      {
        q: "O que é um vCard?",
        a: "vCard é o formato universal de cartão de contato digital. Quando alguém escaneia seu QR Code vCard, o celular oferece salvar seu contato completo na agenda — funciona em iPhone e Android.",
      },
      {
        q: "Se eu mudar de telefone, o QR Code impresso continua válido?",
        a: "Sim! Com o vCard dinâmico do QR Flow, você atualiza os dados no painel e todos os cartões já impressos passam a entregar o contato atualizado.",
      },
      {
        q: "Onde posso usar o QR Code de cartão de visita?",
        a: "No verso do cartão físico, na assinatura de e-mail, no perfil do LinkedIn, no crachá de eventos, em apresentações e até na capa do celular.",
      },
      {
        q: "Consigo medir o resultado do meu networking?",
        a: "Sim. O painel mostra quantas pessoas escanearam seu cartão, em que datas e cidades — perfeito pra avaliar eventos e feiras.",
      },
    ],
    related: ["qr-code-whatsapp", "qr-code-para-eventos", "gerador-de-qr-code"],
    ctaTitle: "Crie seu cartão de visita digital agora",
    ctaSubtitle: "Networking sem fricção. Teste grátis por 7 dias.",
  },
  {
    slug: "qr-code-para-restaurantes",
    label: "QR Code para Restaurantes",
    metaTitle: "QR Code para Restaurantes: Cardápio, Pix e Fidelização",
    metaDescription:
      "QR Codes para restaurantes: cardápio digital, pagamento Pix, Wi-Fi pra clientes, avaliações no Google e captação de contatos. Tudo em um painel. Teste grátis.",
    keywords:
      "qr code restaurante, qr code para restaurante, cardápio qr code, qr code mesa restaurante, qr code delivery, qr code bar",
    h1: "QR Code para restaurantes: da mesa ao delivery",
    subtitle:
      "Cardápio digital, pagamento por Pix, Wi-Fi sem senha, avaliação no Google e captação de clientes — tudo com QR Codes gerenciados num painel só.",
    intro:
      "O restaurante é o ambiente perfeito pro QR Code: o cliente está sentado, com o celular na mão. O QR Flow permite montar toda a operação — cardápio na mesa, Pix no caixa, Wi-Fi liberado, pedido de avaliação na saída e QR Code na embalagem do delivery — e medir o desempenho de cada ponto de contato.",
    benefits: [
      {
        title: "Cardápio que se atualiza sozinho",
        description:
          "Mudou preço ou prato do dia? Atualize no painel. O QR Code plastificado na mesa continua o mesmo — zero reimpressão.",
      },
      {
        title: "Caixa mais rápido com Pix",
        description:
          "QR Code Pix no balcão e na comanda: o cliente paga em segundos, sem maquininha e sem fila.",
      },
      {
        title: "Mais avaliações no Google",
        description:
          "QR Code na saída ou na comanda apontando pra sua página de avaliações. Mais estrelas, mais clientes novos.",
      },
      {
        title: "Delivery que vira recompra",
        description:
          "QR Code na embalagem levando pro WhatsApp de pedidos. O cliente pede de novo com um scan — sem depender de app com comissão.",
      },
    ],
    steps: [
      "Crie sua conta no QR Flow",
      "Gere os QR Codes: cardápio (Link), pagamento (Pix), Wi-Fi e avaliação Google (Link)",
      "Personalize todos com a identidade do restaurante",
      "Imprima, distribua e acompanhe o desempenho de cada um no painel",
    ],
    faq: [
      {
        q: "Quantos QR Codes um restaurante normalmente usa?",
        a: "Os mais comuns são: cardápio (um por mesa ou um geral), Pix no caixa, Wi-Fi, avaliação no Google e um na embalagem de delivery. Com o QR Flow você gerencia todos no mesmo painel, organizados em pastas.",
      },
      {
        q: "Dá pra saber qual mesa acessa mais o cardápio?",
        a: "Sim. Criando um QR Code por mesa, o painel mostra os scans de cada uma — você descobre as áreas mais movimentadas do salão.",
      },
      {
        q: "Como o QR Code ajuda a ter mais avaliações no Google?",
        a: "Você cria um QR Code apontando direto pro link de avaliação do seu negócio no Google. Cliente satisfeito escaneia na saída e avalia na hora, sem precisar procurar.",
      },
      {
        q: "Funciona pra bares e cafeterias também?",
        a: "Sim. A mesma estrutura — cardápio, Pix, Wi-Fi e avaliações — funciona pra bares, cafeterias, padarias, hamburguerias e qualquer negócio de alimentação.",
      },
    ],
    related: ["qr-code-cardapio-digital", "qr-code-pix", "qr-code-wifi"],
    ctaTitle: "Monte a operação QR do seu restaurante",
    ctaSubtitle: "Cardápio, Pix e Wi-Fi em um painel só. Teste grátis por 7 dias.",
  },
  {
    slug: "qr-code-para-lojas",
    label: "QR Code para Lojas",
    metaTitle: "QR Code para Lojas e Comércio: Promoções e Fidelização",
    metaDescription:
      "QR Codes para lojas físicas: promoções na vitrine, catálogo no WhatsApp, cadastro de clientes e Pix no caixa. Meça tudo em tempo real. Teste grátis.",
    keywords:
      "qr code loja, qr code para loja, qr code vitrine, qr code promoção, qr code comércio, qr code varejo, qr code fidelidade",
    h1: "QR Code para lojas: transforme a vitrine em canal de vendas",
    subtitle:
      "Promoção na vitrine, catálogo no WhatsApp, cadastro de clientes e Pix no caixa. Cada QR Code é um vendedor trabalhando 24 horas.",
    intro:
      "Sua vitrine é vista por centenas de pessoas por dia — inclusive quando a loja está fechada. Um QR Code bem posicionado transforma essa audiência em conversas no WhatsApp, cadastros e vendas. Com o QR Flow, você mede exatamente quantas pessoas cada campanha atraiu e constrói uma base de clientes pra vender de novo.",
    benefits: [
      {
        title: "Vitrine que vende 24h",
        description:
          "QR Code na vitrine levando pro catálogo ou WhatsApp. Quem passa fora do horário escaneia e compra depois.",
      },
      {
        title: "Base de clientes própria",
        description:
          "Formulários de captação integrados: o cliente se cadastra pra ganhar desconto e entra no seu CRM automaticamente.",
      },
      {
        title: "Promoções mensuráveis",
        description:
          "Um QR Code por campanha ou por cartaz: descubra qual promoção, produto ou ponto da loja atrai mais scans.",
      },
      {
        title: "Caixa ágil com Pix",
        description:
          "QR Code Pix fixo no balcão: pagamento instantâneo sem taxas de maquininha.",
      },
    ],
    steps: [
      "Crie sua conta e gere QR Codes por objetivo: vitrine, promoção, cadastro e Pix",
      "Personalize com as cores da sua marca",
      "Espalhe pela loja: vitrine, prateleiras, balcão e sacolas",
      "Acompanhe scans e leads no painel e repita o que funciona",
    ],
    faq: [
      {
        q: "Como uso QR Code pra fidelizar clientes?",
        a: "Crie um QR Code com formulário de captação: o cliente deixa nome e WhatsApp em troca de um cupom. Depois, você envia promoções pela plataforma e ele volta a comprar.",
      },
      {
        q: "Dá pra saber qual campanha trouxe mais clientes?",
        a: "Sim. Cada QR Code tem estatísticas próprias — criando um por campanha, cartaz ou produto, você compara o desempenho no painel e investe no que dá resultado.",
      },
      {
        q: "O que colocar no QR Code da vitrine?",
        a: "As opções mais eficazes: catálogo de produtos, WhatsApp com mensagem pronta, página da promoção do mês ou formulário de desconto pra primeira compra.",
      },
      {
        q: "Preciso de site pra usar QR Code na loja?",
        a: "Não. Você pode apontar pro WhatsApp, pro Instagram, pro catálogo do WhatsApp Business ou pra um formulário de captação criado dentro do próprio QR Flow.",
      },
    ],
    related: ["qr-code-whatsapp", "qr-code-pix", "qr-code-rastreavel"],
    ctaTitle: "Coloque sua loja pra vender com QR Codes",
    ctaSubtitle: "Vitrine, promoções e cadastros mensuráveis. Teste grátis por 7 dias.",
  },
  {
    slug: "qr-code-para-eventos",
    label: "QR Code para Eventos",
    metaTitle: "QR Code para Eventos: Check-in, Credenciais e Networking",
    metaDescription:
      "QR Codes para eventos: inscrições, materiais do evento, networking com vCard e pesquisa de satisfação. Meça o engajamento em tempo real. Teste grátis.",
    keywords:
      "qr code evento, qr code para eventos, qr code convite, qr code inscrição evento, qr code credencial, qr code feira",
    h1: "QR Code para eventos: do convite à pesquisa de satisfação",
    subtitle:
      "Inscrições no cartaz, materiais na palestra, networking no crachá e feedback na saída — tudo mensurável em tempo real.",
    intro:
      "Eventos são cheios de pontos de contato — convite, credencial, palco, stand, saída — e cada um pode virar um QR Code que gera dado e engajamento. Com o QR Flow, organizadores e expositores medem o interesse do público em tempo real e capturam leads qualificados durante o evento.",
    benefits: [
      {
        title: "Inscrições sem fricção",
        description:
          "QR Code no cartaz e nos stories levando direto pro formulário de inscrição. Cada scan é registrado por origem.",
      },
      {
        title: "Materiais sempre atualizados",
        description:
          "Slides, programação e mapas atrás do mesmo QR Code — se algo mudar de última hora, você atualiza o link e pronto.",
      },
      {
        title: "Networking no crachá",
        description:
          "vCard no crachá: os participantes trocam contatos com um scan, sem pilha de cartões de papel.",
      },
      {
        title: "Feedback na hora",
        description:
          "QR Code de pesquisa de satisfação na saída, enquanto a experiência está fresca. Mais respostas, dados melhores.",
      },
    ],
    steps: [
      "Crie sua conta e gere QR Codes por ponto de contato: inscrição, materiais, networking, pesquisa",
      "Personalize com a identidade do evento",
      "Distribua em cartazes, crachás, telões e stands",
      "Acompanhe o engajamento em tempo real no painel",
    ],
    faq: [
      {
        q: "Como uso QR Code pra capturar leads em feiras e stands?",
        a: "Crie um QR Code com formulário de captação: o visitante escaneia, deixa os dados e entra automaticamente no CRM do QR Flow com a tag do evento — pronto pro follow-up.",
      },
      {
        q: "Posso mudar o conteúdo do QR Code durante o evento?",
        a: "Sim. QR Codes dinâmicos podem trocar de destino a qualquer momento — ideal pra programação que muda ou pra liberar os slides só depois da palestra.",
      },
      {
        q: "Como medir o sucesso de cada divulgação do evento?",
        a: "Crie um QR Code por canal (cartaz, panfleto, stories, e-mail). O painel mostra quantos scans e inscrições cada canal gerou.",
      },
      {
        q: "QR Code funciona pra eventos pequenos também?",
        a: "Sim — de workshops e casamentos a grandes congressos. Convites, listas de presentes, álbuns de fotos e agradecimentos também funcionam muito bem com QR Codes.",
      },
    ],
    related: ["qr-code-cartao-de-visita", "qr-code-rastreavel", "gerador-de-qr-code"],
    ctaTitle: "Prepare os QR Codes do seu evento",
    ctaSubtitle: "Inscrições, networking e feedback mensuráveis. Teste grátis por 7 dias.",
  },
  {
    slug: "qr-code-rastreavel",
    label: "QR Code Rastreável",
    metaTitle: "QR Code Rastreável com Analytics: Meça Suas Campanhas",
    metaDescription:
      "QR Code rastreável com analytics completo: scans por cidade, dispositivo, horário e campanha (UTM). Prove o ROI do marketing offline. Teste grátis.",
    keywords:
      "qr code rastreável, qr code com analytics, rastrear qr code, qr code métricas, qr code campanha, qr code utm, qr code marketing",
    h1: "QR Code rastreável: prove o resultado do marketing offline",
    subtitle:
      "Quantas pessoas escanearam o panfleto? E o outdoor? Com QR Codes rastreáveis, o marketing físico ganha métricas de campanha digital.",
    intro:
      "O maior problema do marketing offline sempre foi medir. O QR Code rastreável do QR Flow resolve isso: cada scan registra cidade, dispositivo, horário e origem — com suporte a UTM pra integrar ao Google Analytics. Agências e times de marketing usam pra provar ROI de panfletos, outdoors, embalagens e PDV.",
    benefits: [
      {
        title: "Analytics completo por scan",
        description:
          "Cidade, dispositivo, sistema, navegador, dia e hora de cada scan — em dashboards prontos, sem configurar nada.",
      },
      {
        title: "UTM e Google Analytics",
        description:
          "Parâmetros UTM automáticos em cada QR Code: os scans aparecem no seu Google Analytics como qualquer campanha digital.",
      },
      {
        title: "Teste A/B no mundo físico",
        description:
          "Dois cartazes, dois QR Codes: descubra qual criativo, ponto ou mensagem converte mais — com dados, não achismo.",
      },
      {
        title: "Relatórios pra clientes",
        description:
          "Agências acompanham campanhas de vários clientes em pastas separadas, com equipe e permissões por função.",
      },
    ],
    steps: [
      "Crie sua conta e gere um QR Code dinâmico por campanha ou peça",
      "Configure os parâmetros UTM (origem, mídia, campanha)",
      "Publique nos materiais: panfleto, outdoor, PDV, embalagem",
      "Acompanhe scans em tempo real e compare o desempenho das peças",
    ],
    faq: [
      {
        q: "Que dados o QR Code rastreável coleta?",
        a: "Número de scans, scans únicos, cidade e estado, tipo de dispositivo, sistema operacional, navegador, dia e horário — tudo em tempo real e conforme a LGPD.",
      },
      {
        q: "Como integro os scans ao Google Analytics?",
        a: "O QR Flow adiciona parâmetros UTM automaticamente ao link de destino. Cada scan chega ao seu Google Analytics identificado por origem, mídia e campanha.",
      },
      {
        q: "Dá pra comparar o desempenho de vários materiais?",
        a: "Sim. Crie um QR Code por peça (panfleto A, panfleto B, outdoor, PDV) e compare os scans no painel — o teste A/B do mundo físico.",
      },
      {
        q: "Serve pra agências que gerenciam vários clientes?",
        a: "Sim. Organize QR Codes em pastas por cliente, convide a equipe com permissões por função e acompanhe todas as campanhas num painel só.",
      },
    ],
    related: ["gerador-de-qr-code", "qr-code-para-lojas", "qr-code-para-eventos"],
    ctaTitle: "Comece a medir seu marketing offline",
    ctaSubtitle: "Analytics de campanha digital pro mundo físico. Teste grátis por 7 dias.",
  },
]

export function getSolucao(slug: string): Solucao | undefined {
  return solucoes.find((s) => s.slug === slug)
}

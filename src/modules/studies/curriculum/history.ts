import type { Curriculum } from './contract';

export const history: Curriculum = {
  format: 'alfred.curriculum',
  version: 1,
  id: 'history',
  revision: 1,
  title: 'História do Brasil: da colonização à chegada da corte',
  description: 'Leia fontes de 1500 e 1808 e investigue como os interesses da Coroa, a produção açucareira e o trabalho escravizado marcaram o Brasil colonial.',
  license: 'CC-BY-4.0',
  references: [
    {
      id: 'carta-caminha',
      title: 'Carta de Pero Vaz de Caminha, 1500 — manuscrito no Arquivo Nacional da Torre do Tombo',
      url: 'https://digitarq.arquivos.pt/legacyDocument/ANTT/4185836',
      license: 'Domínio público (texto original)',
    },
    {
      id: 'registro-unesco',
      title: 'Carta de Pero Vaz de Caminha — Programa Memória do Mundo da UNESCO',
      url: 'https://www.unesco.org/en/memory-world/letter-pero-vaz-de-caminha',
    },
    {
      id: 'historia-britannica',
      title: 'História do Brasil: início da colonização portuguesa — Enciclopédia Britannica',
      url: 'https://www.britannica.com/place/Brazil/History',
    },
    {
      id: 'escravidao-colonial',
      title: 'Governo e escravidão no Brasil colonial — Enciclopédia Britannica',
      url: 'https://www.britannica.com/place/Brazil/Royal-governors-Jesuits-and-the-enslaved',
    },
    {
      id: 'trafico-atlantico',
      title: 'SlaveVoyages — bases de dados do tráfico transatlântico de pessoas escravizadas',
      url: 'https://www.slavevoyages.org/',
    },
    {
      id: 'carta-regia',
      title: 'Carta Régia de 28 de janeiro de 1808 — transcrição na Câmara dos Deputados',
      url: 'https://www2.camara.leg.br/legin/fed/carreg_sn/anterioresa1824/cartaregia-35757-28-janeiro-1808-539177-publicacaooriginal-37144-pe.html',
      license: 'Domínio público (texto original)',
    },
    {
      id: 'corte-e-independencia',
      title: 'A transferência da corte e a independência do Brasil — Enciclopédia Britannica',
      url: 'https://www.britannica.com/place/Brazil/Independence',
    },
  ],
  units: [
    {
      id: 'encontro-de-perspectivas',
      title: '1500: o encontro narrado por Caminha',
      outcome: 'Identificar quem escreve a carta de 1500, para quem ela foi escrita e de que ponto de vista ela narra o encontro.',
      prerequisites: [],
      references: ['carta-caminha', 'registro-unesco'],
      explanation: [
        'Em abril de 1500, a frota portuguesa comandada por Pedro Álvares Cabral chegou ao litoral do atual sul da Bahia. Diferentes povos indígenas já habitavam o território. A carta que Pero Vaz de Caminha concluiu em 1º de maio relatava ao rei D. Manuel I o que o escrivão da frota havia observado e o que julgava importante comunicar.',
        'Paráfrase do trecho final da carta de Caminha. O escrivão apresenta as águas como sinal de que a terra poderia produzir muito e considera que o maior proveito seria converter os habitantes ao cristianismo.',
        'Na carta, as águas são uma observação, a produtividade é uma expectativa e a conversão é uma proposta. Ao separar essas três coisas, podemos usar a carta para estudar os planos de um agente da Coroa sem atribuir a mesma intenção aos povos indígenas, que não são os autores do relato.',
      ],
      example: {
        prompt: 'Um texto de exposição diz que a carta mostra que os habitantes queriam se converter. Como você revisaria a legenda?',
        steps: [
          'Localize a proposta de conversão na paráfrase e identifique quem a apresenta. É Caminha quem avalia o que seria proveitoso.',
          'Relacione a proposta ao destinatário. Ao escrever ao rei, o escrivão sugere um fim para a presença portuguesa na região.',
          'Reescreva a legenda com o sujeito explícito. Caminha apresenta a conversão dos habitantes como um objetivo desejável para a Coroa.',
        ],
      },
      visual: {
        title: 'Como a posição do autor orienta a leitura',
        steps: [
          { label: 'Encontro', detail: 'Caminha presencia o contato como escrivão da frota portuguesa.' },
          { label: 'Seleção', detail: 'Ao preparar a carta para o rei, ele escolhe o que relatar e sugere possibilidades para a Coroa.' },
          { label: 'Interpretação', detail: 'O destinatário ajuda a explicar as propostas do texto e indica quais perspectivas precisam ser buscadas em outras fontes.' },
        ],
      },
      diagnostic: {
        prompt: 'Quem é o destinatário da carta escrita por Pero Vaz de Caminha em 1500?',
        options: [
          { label: 'Os habitantes indígenas que a frota encontrou.', feedback: 'Os habitantes aparecem no relato. A carta foi enviada a Portugal.', misconception: 'pessoas-descritas-como-destinatarias' },
          { label: 'D. Manuel I, rei de Portugal.', feedback: 'Isso. Caminha escreveu ao rei sobre o encontro e avaliou o que poderia interessar à Coroa.' },
          { label: 'Pedro Álvares Cabral, comandante da frota.', feedback: 'Cabral comandava a expedição da qual o escrivão participava. O relato era dirigido ao rei.', misconception: 'comandante-como-destinatario' },
        ],
        correct: 1,
        hint: 'Pense em quem receberia em Portugal as notícias e propostas da expedição.',
      },
      practice: [
        {
          prompt: 'Na paráfrase, em que categoria entra a ideia de que a terra poderia produzir muito?',
          options: [
            { label: 'Uma informação sobre o volume de uma colheita já realizada.', feedback: 'A carta não registra uma colheita que comprove a previsão.', misconception: 'previsao-como-medicao' },
            { label: 'Uma proposta feita pelos habitantes a Caminha.', feedback: 'A avaliação é formulada pelo escrivão. O trecho não atribui essa proposta aos habitantes.', misconception: 'avaliacao-atribuida-aos-habitantes' },
            { label: 'Uma expectativa de Caminha a partir do que ele viu.', feedback: 'Isso. Caminha usa a abundância de água para imaginar um resultado futuro.' },
          ],
          correct: 2,
          hint: 'Compare a observação das águas com o verbo “poderia”.',
        },
        {
          prompt: 'Qual informação exigiria fontes adicionais à carta de Caminha?',
          options: [
            { label: 'Como os povos indígenas envolvidos interpretaram o encontro.', feedback: 'Isso. A carta registra o que o escrivão viu e entendeu. Para investigar outras perspectivas, é preciso ampliar o conjunto de fontes.' },
            { label: 'Que futuro Caminha propôs para a religião dos habitantes.', feedback: 'A proposta de conversão já aparece no trecho do escrivão.', misconception: 'proposta-ausente-do-trecho' },
            { label: 'Qual característica da terra Caminha usou para estimar a produtividade.', feedback: 'A paráfrase já identifica a característica que chamou a atenção dele, a abundância de água.', misconception: 'observacao-ausente-do-trecho' },
          ],
          correct: 0,
          hint: 'Procure a pergunta que depende da perspectiva de quem não escreveu a carta.',
        },
      ],
      transfer: {
        prompt: 'Imagine um relato de viagem em que o escrivão, sem compreender a língua local, vê moradores apontarem para o interior e informa ao rei que ali haveria ouro. Qual legenda de museu distingue melhor gesto e interpretação?',
        options: [
          { label: 'Os moradores confirmaram que havia ouro no interior.', feedback: 'O relato informa um gesto. A ideia de que ele indicava ouro é do escrivão.', misconception: 'gesto-como-confirmacao' },
          { label: 'O escrivão interpretou o gesto como indicação de ouro. O sentido dado pelos moradores permanece incerto.', feedback: 'Isso. A legenda preserva o que foi relatado e atribui a hipótese à pessoa que a formulou.' },
          { label: 'O gesto prova que os moradores queriam esconder o ouro.', feedback: 'O relato não comprova a existência de ouro nem permite atribuir essa intenção aos moradores.', misconception: 'intencao-sem-evidencia' },
        ],
        correct: 1,
        hint: 'Separe o que alguém viu do que essa pessoa concluiu a partir do gesto.',
      },
      recheck: {
        prompt: 'Em um relatório fictício de 1600, um cartógrafo que percorreu apenas a costa descreve o interior como desabitado. Uma equipe de arqueologia encontrou vestígios de uma aldeia da mesma época na região. Como um painel de museu pode apresentar essas evidências?',
        options: [
          { label: 'O interior estava desabitado porque o relatório foi escrito na época.', feedback: 'Um registro da época ainda tem limites. O itinerário mostra que o cartógrafo não visitou o interior.', misconception: 'data-do-registro-como-garantia' },
          { label: 'Os vestígios provam que o cartógrafo visitou a aldeia e decidiu omiti-la.', feedback: 'Os vestígios indicam ocupação. Não informam o que o cartógrafo viu ou quis registrar.', misconception: 'ocupacao-como-prova-de-omissao' },
          { label: 'O relatório traz a avaliação de quem viu a costa. Os vestígios documentam a presença de uma aldeia no interior.', feedback: 'Isso. A legenda explica o alcance de cada fonte e usa evidência local para avaliar a afirmação do cartógrafo.' },
        ],
        correct: 2,
        hint: 'Compare o lugar percorrido pelo autor com o lugar estudado pela equipe de arqueologia.',
      },
      card: {
        prompt: 'Por que saber que a carta de Caminha foi escrita para D. Manuel I ajuda a interpretá-la?',
        answer: 'O destinatário ajuda a entender por que o escrivão destaca o potencial da terra e apresenta a conversão como proposta.',
      },
      project: {
        prompt: 'Escreva uma legenda de três ou quatro frases para expor a Carta de Caminha. Use a paráfrase da unidade como fonte e acrescente uma pergunta que orientaria a busca por outras perspectivas sobre o encontro.',
        criteria: [
          { title: 'Identificação da fonte', evidence: 'Nomeia Caminha, D. Manuel I e o ano de 1500.' },
          { title: 'Leitura do trecho', evidence: 'Usa o exemplo das águas ou da conversão e identifica de quem é a expectativa ou a proposta.' },
          { title: 'Pergunta de pesquisa', evidence: 'Formula uma pergunta sobre o encontro que exigiria evidência além da carta.' },
        ],
      },
    },
    {
      id: 'acucar-e-trabalho',
      title: 'Engenhos, escravidão e circulação do açúcar',
      outcome: 'Explicar a cadeia de produção do açúcar colonial, situar nela o trabalho escravizado e reconhecer formas de resistência.',
      prerequisites: ['encontro-de-perspectivas'],
      references: ['historia-britannica', 'escravidao-colonial', 'trafico-atlantico'],
      explanation: [
        'A produção de açúcar para exportação se expandiu no século XVI, com destaque para Pernambuco e Bahia. A palavra “engenho” podia designar a moenda que esmagava a cana e também o conjunto que reunia cultivo e fabricação. A cana cortada precisava chegar à moenda. Depois, o caldo era cozido e o açúcar era posto em formas para cristalizar e purgar, etapa em que o melaço escorria.',
        'Houve escravização de indígenas, e a produção açucareira passou a depender amplamente do trabalho de africanos trazidos à força pelo tráfico atlântico e de seus descendentes escravizados na colônia. Pessoas submetidas a esse sistema trabalharam em diferentes etapas, do plantio à fabricação. Fugir e formar comunidades como os quilombos foram formas de resistência à escravidão.',
        'O açúcar seguia para os portos e era vendido em mercados atlânticos. Registros de exportação mostram a circulação do produto, e registros de viagens negreiras ajudam a reconstruir o tráfico de pessoas. Para estudar quem fazia o quê em um engenho específico, é preciso cruzar essas fontes com registros locais.',
      ],
      example: {
        prompt: 'Em um engenho fictício, a cana já foi cortada e a moenda quebra. Que etapas ficam comprometidas?',
        steps: [
          'Acompanhe a matéria-prima. Sem moer a cana, aquele engenho não obtém dela o caldo necessário para fabricar o açúcar.',
          'Siga o percurso até o porto. Se não houver estoque nem outra moenda disponível, aquela remessa de açúcar ficará comprometida.',
          'Identifique o trabalho ao longo do percurso. Cultivar, cortar, transportar, moer e cozinhar o caldo eram tarefas humanas. O equipamento era um elo dessa cadeia.',
        ],
      },
      visual: {
        title: 'Da cana cortada ao mercado atlântico',
        steps: [
          { label: 'Lavoura', detail: 'A colheita fornece a cana que trabalhadores levam até a moenda.' },
          { label: 'Moagem', detail: 'A cana é esmagada. O caldo extraído segue para as caldeiras.' },
          { label: 'Cozimento e purga', detail: 'O caldo é concentrado no fogo. Nas formas, o açúcar cristaliza e o melaço escorre.' },
          { label: 'Porto', detail: 'O açúcar é acondicionado e transportado para o embarque e a venda.' },
        ],
      },
      diagnostic: {
        prompt: 'Qual é a função da moenda na produção de açúcar de cana?',
        options: [
          { label: 'Esmagar a cana para extrair o caldo.', feedback: 'Isso. O caldo obtido na moenda é a matéria-prima da etapa de cozimento.' },
          { label: 'Aquecer o caldo até ele ficar mais concentrado.', feedback: 'Essa etapa ocorre nas caldeiras, depois que o caldo é extraído.', misconception: 'moenda-como-caldeira' },
          { label: 'Deixar o melaço escorrer do açúcar nas formas.', feedback: 'O escoamento ocorre na purga, depois do cozimento.', misconception: 'moenda-como-purga' },
        ],
        correct: 0,
        hint: 'Pense no que se obtém ao pressionar os pedaços de cana.',
      },
      practice: [
        {
          prompt: 'Qual formulação explica a relação entre o tráfico atlântico e a produção açucareira colonial?',
          options: [
            { label: 'O tráfico recrutava trabalhadores que escolhiam migrar para os engenhos.', feedback: 'As pessoas escravizadas eram submetidas a deslocamento forçado e à coerção no trabalho.', misconception: 'trafico-como-migracao-voluntaria' },
            { label: 'O tráfico transportava pessoas à força, e parte delas foi escravizada em atividades ligadas ao açúcar.', feedback: 'Isso. O tráfico foi uma das bases de um sistema de produção que dependia de trabalho escravizado.' },
            { label: 'O tráfico dizia respeito apenas ao embarque de açúcar para a Europa.', feedback: 'O açúcar circulava como mercadoria. Os registros do tráfico documentam o transporte forçado de pessoas.', misconception: 'confusao-entre-trafico-e-exportacao' },
          ],
          correct: 1,
          hint: 'Identifique quem era transportado à força e como isso se ligava ao trabalho na colônia.',
        },
        {
          prompt: 'Uma pessoa escravizada foge de um engenho e se junta a uma comunidade de fugitivos. Como interpretar essa ação?',
          options: [
            { label: 'Como uma etapa comum de contratação para outra propriedade.', feedback: 'A fuga rompia com o controle do senhor. Não era uma mudança prevista em um contrato de trabalho livre.', misconception: 'fuga-como-contratacao' },
            { label: 'Como prova de que a escravidão acabou na região.', feedback: 'A fuga e a formação de comunidades mostram formas de resistência durante a vigência da escravidão.', misconception: 'fuga-como-abolicao' },
            { label: 'Como uma forma de resistir à escravidão e organizar a vida fora do controle do senhor.', feedback: 'Isso. A fuga e a organização coletiva podiam abrir espaço para exercer autonomia em meio à escravidão.' },
          ],
          correct: 2,
          hint: 'Observe de quem a pessoa tentava escapar e com quem passou a viver.',
        },
      ],
      transfer: {
        prompt: 'Um registro fictício de porto mostra que as exportações de açúcar cresceram em dois anos. Um pesquisador quer saber se cresceu também o número de pessoas escravizadas em um engenho da região. Que procedimento é mais adequado?',
        options: [
          { label: 'Procurar inventários ou registros do próprio engenho em datas próximas e comparar o que registram sobre as pessoas escravizadas.', feedback: 'Isso. A comparação precisa de evidência sobre a população do engenho. O registro do porto permite investigar a circulação do açúcar.' },
          { label: 'Usar a mesma taxa de aumento para as exportações e para a população escravizada do engenho.', feedback: 'A produção e a circulação podem mudar por muitas razões. A quantidade exportada pelo porto não mede a população de um engenho.', misconception: 'exportacao-como-contagem-de-pessoas' },
          { label: 'Contar os desembarques de pessoas escravizadas em toda a colônia e atribuí-los a esse engenho.', feedback: 'O total colonial não revela para onde cada pessoa foi levada depois do desembarque.', misconception: 'total-colonial-como-dado-local' },
        ],
        correct: 0,
        hint: 'A pergunta é sobre pessoas em um local específico. Busque uma fonte compatível com essa escala.',
      },
      recheck: {
        prompt: 'Uma ficha fictícia de museu diz que pessoas escravizadas trabalhavam apenas no corte da cana. O inventário de um engenho registra pessoas escravizadas entre quem cortava a cana, quem cuidava das caldeiras e quem transportava caixas. Como revisar a ficha?',
        options: [
          { label: 'Nesse engenho, o trabalho escravizado aparece no corte da cana, no cozimento do caldo e no transporte do açúcar.', feedback: 'Isso. As ocupações do inventário ligam o trabalho escravizado a etapas diferentes da mesma cadeia.' },
          { label: 'Nesse engenho, o trabalho escravizado aparece só na lavoura. Cortar cana, cuidar das caldeiras e transportar caixas são tarefas da colheita.', feedback: 'As caldeiras entram na fabricação, e as caixas são transportadas depois que o açúcar foi acondicionado.', misconception: 'todas-as-tarefas-como-colheita' },
          { label: 'Todos os engenhos da colônia tinham o mesmo número de pessoas escravizadas em cada tarefa.', feedback: 'O inventário documenta um engenho. Ele permite identificar a variedade de tarefas ali sem estabelecer uma divisão de trabalho para toda a colônia.', misconception: 'inventario-local-como-padrao-colonial' },
        ],
        correct: 0,
        hint: 'Ligue cada ocupação à etapa correspondente e confira a quantos engenhos a fonte se refere.',
      },
      card: {
        prompt: 'Que produto da moagem entra nas caldeiras e que fator humano sustenta essa cadeia?',
        answer: 'O caldo de cana vai para as caldeiras. O sistema açucareiro colonial dependia amplamente do trabalho de pessoas escravizadas em várias etapas.',
      },
      project: {
        prompt: 'Monte um esquema da cana ao porto. Você pode digitar as etapas e ligá-las com setas (→). Em duas legendas curtas, explique como o trabalho escravizado participava da produção e apresente uma forma de resistência.',
        criteria: [
          { title: 'Sequência da produção', evidence: 'As setas mostram como a cana vira caldo, o caldo vira açúcar e o açúcar segue para o embarque.' },
          { title: 'Trabalho e coerção', evidence: 'A primeira legenda situa duas tarefas no esquema e identifica o caráter forçado do trabalho escravizado.' },
          { title: 'Resistência', evidence: 'A segunda legenda descreve uma ação, como a fuga ou a formação de um quilombo, e explica como ela enfrentava o controle senhorial.' },
        ],
      },
    },
    {
      id: 'corte-e-portos',
      title: '1808: a chegada da corte e a abertura dos portos',
      outcome: 'Relacionar a transferência da corte à crise europeia e interpretar o alcance e os limites da Carta Régia de 1808.',
      prerequisites: ['acucar-e-trabalho'],
      references: ['corte-e-independencia', 'carta-regia'],
      explanation: [
        'Em 1807, diante da invasão de Portugal por tropas napoleônicas, a corte portuguesa deixou Lisboa sob a proteção britânica. D. João governava como príncipe regente em nome de D. Maria I. A comitiva desembarcou em Salvador em janeiro de 1808 e seguiu para o Rio de Janeiro em março, onde se instalou a sede do governo português.',
        'Paráfrase da Carta Régia de 28 de janeiro de 1808, assinada em Salvador e dirigida ao governador da Bahia. D. João apresenta a interrupção do comércio da capitania como motivo para agir. Ele autoriza a entrada de mercadorias em navios portugueses ou de potências em paz com a Coroa, mediante direitos alfandegários, e permite exportar produtos coloniais com exceções, entre elas o pau-brasil.',
        'A carta abriu caminho para o comércio direto com parceiros estrangeiros e enfraqueceu a exclusividade de Portugal no comércio colonial. O texto registra as regras e a justificativa do regente. Para saber quanto se comercializou depois da medida, precisaríamos consultar registros de alfândega.',
        'Em 1815, o Brasil passou a integrar o Reino Unido de Portugal, Brasil e Algarves como reino sob a mesma Coroa. A separação política de Portugal ocorreu em 1822, catorze anos depois da abertura dos portos.',
      ],
      example: {
        prompt: 'Em fevereiro de 1808, um comerciante de Salvador recebe mercadorias num navio de uma potência em paz com a Coroa. Como a carta ajuda a avaliar se a operação é permitida?',
        steps: [
          'Identifique o sentido da viagem comercial. Trata-se de trazer mercadorias para a capitania, uma importação.',
          'Aplique as condições de entrada. O navio pertence a uma potência em paz com a Coroa, e as mercadorias estão sujeitas aos direitos alfandegários.',
          'Indique o alcance da conclusão. A carta autoriza uma operação nessas condições. A comprovação de que a carga chegou e pagou os direitos viria de um registro comercial ou alfandegário.',
        ],
      },
      visual: {
        title: 'Da crise em Portugal à mudança nas regras comerciais',
        steps: [
          { label: 'Invasão de Portugal', detail: 'A ameaça francesa leva a corte a sair de Lisboa em 1807.' },
          { label: 'Chegada a Salvador', detail: 'Na primeira escala no Brasil, D. João responde à interrupção do comércio indicada pelo governador.' },
          { label: 'Abertura dos portos', detail: 'A carta amplia o comércio direto permitido e estabelece condições e exceções.' },
          { label: 'Instalação no Rio de Janeiro', detail: 'Depois da escala na Bahia, a sede do governo português passa a funcionar no Rio, de onde a Coroa continua a tomar decisões.' },
        ],
      },
      diagnostic: {
        prompt: 'Em que ordem ocorreu a transferência da corte portuguesa em 1807 e 1808?',
        options: [
          { label: 'Saída de Lisboa, instalação no Rio e primeira escala em Salvador.', feedback: 'Salvador foi a primeira escala de D. João no Brasil, antes da instalação no Rio.', misconception: 'ordem-das-escalas-invertida' },
          { label: 'Saída de Lisboa, escala em Salvador e instalação no Rio.', feedback: 'Isso. A escala na Bahia veio antes da instalação da corte no Rio de Janeiro.' },
          { label: 'Saída de Lisboa e instalação definitiva em Salvador.', feedback: 'A carta foi assinada em Salvador. A sede do governo se instalou no Rio de Janeiro.', misconception: 'escala-como-sede-da-corte' },
        ],
        correct: 1,
        hint: 'Qual cidade recebeu o regente primeiro e em qual ele estabeleceu a corte?',
      },
      practice: [
        {
          prompt: 'Que situação o regente usa para justificar a medida na própria Carta Régia?',
          options: [
            { label: 'O governador da Bahia relatara a interrupção do comércio da capitania em meio à crise europeia.', feedback: 'Isso. O regente usa esse relato de interrupção e prejuízos para justificar a mudança imediata.' },
            { label: 'A independência de 1822 exigia estabelecer novas tarifas.', feedback: 'A carta foi escrita em 1808, quatorze anos antes da independência.', misconception: 'abertura-como-efeito-da-independencia' },
            { label: 'A Coroa havia decidido cancelar a cobrança de direitos alfandegários.', feedback: 'A carta estabelece condições de cobrança. A interrupção do comércio é o problema apresentado.', misconception: 'abertura-como-fim-das-tarifas' },
          ],
          correct: 0,
          hint: 'Procure na paráfrase o problema já existente quando o regente precisou decidir.',
        },
        {
          prompt: 'Qual alternativa explica uma mudança comercial de 1808 sem confundi-la com uma mudança de soberania?',
          options: [
            { label: 'A assinatura da carta criou um governo brasileiro independente.', feedback: 'O príncipe regente português assinou a medida durante a transferência da corte. A independência ocorreu em 1822.', misconception: 'carta-como-declaracao-de-independencia' },
            { label: 'A carta manteve as trocas diretas reservadas a navios e comerciantes portugueses.', feedback: 'A carta admitiu comércio direto com estrangeiros nas condições fixadas pela Coroa.', misconception: 'exclusividade-comercial-intacta' },
            { label: 'O comércio direto com parceiros estrangeiros passou a ser permitido em certas condições, sob autoridade da Coroa portuguesa.', feedback: 'Isso. A carta mudou a regulação do comércio e foi expedida pelo próprio governo português.' },
          ],
          correct: 2,
          hint: 'Identifique primeiro o assunto da carta e depois quem tinha autoridade para assiná-la.',
        },
      ],
      transfer: {
        prompt: 'Um manifesto fictício de março de 1808 traz duas cargas para exportação no mesmo navio de um país em paz com a Coroa: açúcar e pau-brasil. O que a Carta Régia permite concluir sobre as duas cargas?',
        options: [
          { label: 'As duas cargas se enquadram na abertura porque estão no mesmo navio autorizado.', feedback: 'A condição do navio não elimina as exceções que se aplicam a determinados produtos.', misconception: 'navio-autorizado-libera-toda-carga' },
          { label: 'O açúcar pode se enquadrar na autorização geral, e o pau-brasil fica de fora por ser uma exceção expressa.', feedback: 'Isso. A regra geral e a exceção aplicam-se às mercadorias individualmente, mesmo quando viajam juntas.' },
          { label: 'As duas cargas ficam proibidas porque a carta autorizou somente importações.', feedback: 'A carta também trata da exportação e estabelece exceções a essa autorização.', misconception: 'abertura-sem-exportacoes' },
        ],
        correct: 1,
        hint: 'Aplique a regra de saída a cada produto separadamente.',
      },
      recheck: {
        prompt: 'Imagine uma exposição que reúna a Carta Régia de 1808 e um documento de 1816 emitido em nome do Reino Unido de Portugal, Brasil e Algarves. A legenda diz que a primeira carta tornou o Brasil independente. Qual revisão explica melhor os dois documentos?',
        options: [
          { label: 'A abertura comercial de 1808 tornou o Brasil independente, e o documento de 1816 registra seu retorno ao domínio português.', feedback: 'A Carta Régia alterou as regras comerciais sob a autoridade portuguesa. A separação política veio em 1822.', misconception: 'abertura-como-independencia-temporaria' },
          { label: 'A Carta Régia alterou regras de comércio. Em 1816, o Brasil integrava o Reino Unido sob a mesma Coroa de Portugal e dos Algarves.', feedback: 'Isso. A carta trata do comércio, e o segundo documento ajuda a situar o Brasil na monarquia antes da independência.' },
          { label: 'O Reino Unido já existia antes de 1808. A Carta Régia apenas transferiu sua sede para Portugal.', feedback: 'O Reino Unido foi criado em 1815. A carta de 1808 trata do comércio e foi assinada na escala da corte em Salvador.', misconception: 'antecipa-a-criacao-do-reino-unido' },
        ],
        correct: 1,
        hint: 'Separe a regra de comércio do estatuto político e localize as duas datas antes de 1822.',
      },
      card: {
        prompt: 'O que a Carta Régia de 1808 mudou no comércio e que limite ela manteve?',
        answer: 'Autorizou o comércio direto com potências em paz com a Coroa, manteve direitos de entrada e excluiu da autorização geral de exportação produtos como o pau-brasil.',
      },
      project: {
        prompt: 'Escreva um painel de exposição de cinco a sete frases sobre a chegada da corte. Encadeie a partida e as duas chegadas, use a Carta Régia para explicar a mudança comercial e indique uma fonte com a qual você investigaria seus efeitos.',
        criteria: [
          { title: 'Cronologia explicada', evidence: 'Relaciona a crise europeia à saída de Lisboa e ordena a escala em Salvador e a instalação no Rio de Janeiro.' },
          { title: 'Regra e limite', evidence: 'Atribui a medida ao príncipe regente e identifica uma permissão e uma condição ou exceção do documento.' },
          { title: 'Evidência de efeito', evidence: 'Nomeia um registro, como um livro de entradas de navios, e diz que dado compararia antes e depois da carta.' },
        ],
      },
    },
    {
      id: 'reino-e-independencia',
      title: 'Da sede da corte à independência',
      outcome: 'Distinguir as mudanças de 1808, 1815, 1821 e 1822 e reconhecer a permanência da escravidão após a ruptura política.',
      prerequisites: ['corte-e-portos'],
      references: ['corte-e-independencia', 'escravidao-colonial'],
      explanation: [
        'Em 1808, com a instalação da corte no Rio de Janeiro, a monarquia portuguesa passou a governar a partir da América. Em 1815, o Brasil foi elevado a reino e passou a integrar o Reino Unido de Portugal, Brasil e Algarves. Sua posição dentro da monarquia mudou, e os reinos permaneceram unidos sob a mesma Coroa.',
        'Após a Revolução Liberal do Porto, D. João VI voltou a Portugal em 1821 e seu filho D. Pedro permaneceu no Brasil como regente. As Cortes reunidas em Lisboa também exigiram o retorno de D. Pedro. A decisão dele de ficar agravou a disputa sobre quem exerceria a autoridade no Brasil e antecedeu a ruptura com Portugal em 1822.',
        'A independência estabeleceu um Estado separado de Portugal sob D. Pedro I. A escravidão persistiu no Império do Brasil e foi abolida por lei em 1888. Podemos, assim, acompanhar duas histórias em ritmos diferentes, a da soberania política e a das relações de trabalho permitidas por lei.',
      ],
      example: {
        prompt: 'Uma linha do tempo de museu usa a mesma legenda, “Criação de um novo país”, para os marcos de 1815 e 1822. Como tornar as duas legendas precisas?',
        steps: [
          'Identifique o que mudou em 1815. O Brasil ganhou o estatuto de reino dentro da monarquia portuguesa.',
          'Identifique o que mudou em 1822. O Brasil separou-se politicamente de Portugal e se constituiu como Estado independente.',
          'Escreva uma legenda para cada mudança. Em 1815, o Brasil passou a integrar o Reino Unido como reino. Em 1822, tornou-se independente de Portugal.',
        ],
      },
      visual: {
        title: 'Da corte no Rio à ruptura com Portugal',
        steps: [
          { label: '1808 — Sede no Rio', detail: 'A transferência da corte leva o centro de decisões da monarquia portuguesa para o Rio de Janeiro.' },
          { label: '1815 — Reino Unido', detail: 'Com a corte ainda no Rio, o Brasil é elevado a reino dentro da mesma monarquia.' },
          { label: '1821 — Regência de D. Pedro', detail: 'D. João VI volta a Portugal e deixa D. Pedro como regente. A exigência das Cortes para que o regente também volte acirra a disputa pela autoridade.' },
          { label: '1822 — Independência', detail: 'A disputa culmina na separação política. O novo Estado governa de forma independente de Portugal e mantém a escravidão em vigor.' },
        ],
      },
      diagnostic: {
        prompt: 'Quem ficou como regente no Brasil quando D. João VI voltou a Portugal em 1821?',
        options: [
          { label: 'D. Maria I', feedback: 'D. Maria I já havia morrido em 1816, quando D. João subiu ao trono.', misconception: 'maria-como-regente-em-oitocentos' },
          { label: 'D. Pedro, filho de D. João VI', feedback: 'Isso. D. Pedro ficou no Brasil como regente e tornou-se imperador após a independência.' },
          { label: 'D. João VI', feedback: 'D. João VI era o rei que regressava a Portugal. Ele deixou a regência com seu filho D. Pedro.', misconception: 'confunde-rei-e-regente-em-oitocentos' },
        ],
        correct: 1,
        hint: 'O regente era o filho do rei que mais tarde se tornaria imperador do Brasil.',
      },
      practice: [
        {
          prompt: 'Em 1818, qual era a posição do Brasil em relação a Portugal?',
          options: [
            { label: 'O Brasil já era um Estado independente.', feedback: 'A elevação a reino ocorreu em 1815, dentro da monarquia portuguesa. A independência veio em 1822.', misconception: 'antecipacao-da-independencia' },
            { label: 'O estatuto do Brasil continuava igual ao de antes de 1815.', feedback: 'Em 1815, o Brasil foi elevado a reino, o que mudou seu estatuto dentro da monarquia.', misconception: 'ignora-alteracao-do-estatuto-do-brasil' },
            { label: 'O Brasil e Portugal faziam parte do mesmo Reino Unido.', feedback: 'Isso. Em 1818, o Brasil já era reino e continuava ligado a Portugal pela mesma Coroa.' },
          ],
          correct: 2,
          hint: 'Situe 1818 entre a elevação a reino e a separação política.',
        },
        {
          prompt: 'A escravidão continuou em vigor depois de 1822. Como relacionar esse fato à independência?',
          options: [
            { label: 'A independência mudou a soberania, e a escravidão continuou legal no novo Estado.', feedback: 'Isso. A mudança de governo e a permanência da escravidão aconteceram ao mesmo tempo.' },
            { label: 'A independência aboliu a escravidão, e o Império a restabeleceu logo depois.', feedback: 'A escravidão permaneceu legal após a independência, até a abolição em 1888.', misconception: 'supoe-abolicao-e-restabelecimento' },
            { label: 'A continuidade da escravidão mostra que a soberania permaneceu com Portugal.', feedback: 'Um Estado independente pode conservar instituições e relações de trabalho do período anterior.', misconception: 'deduz-soberania-da-relacao-de-trabalho' },
          ],
          correct: 0,
          hint: 'Pergunte quem governava e, separadamente, o que a lei ainda permitia.',
        },
      ],
      transfer: {
        prompt: 'Um jornal de museu compara dois registros fictícios de 1819 e 1824. Os dois descrevem o mesmo engenho vendendo açúcar e mantendo trabalhadores escravizados. Qual manchete relaciona os registros ao contexto político de cada data?',
        options: [
          { label: 'Brasileiros registram engenho do Império independente em 1819', feedback: 'Em 1819, o Brasil ainda fazia parte do Reino Unido. O Império independente surgiu em 1822.', misconception: 'imperio-em-data-anterior' },
          { label: 'Entre o Reino Unido e o Império independente, o engenho mantém o trabalho escravizado', feedback: 'Isso. Os registros cercam a mudança de soberania e mostram a continuidade da escravidão naquele engenho.' },
          { label: 'Passagem ao Império converte trabalhadores escravizados do engenho em assalariados', feedback: 'O registro de 1824 ainda descreve trabalho escravizado. A ruptura política não mudou a condição documentada.', misconception: 'deduz-assalariamento-da-independencia' },
        ],
        correct: 1,
        hint: 'Posicione as datas em relação a 1822 e compare a condição dos trabalhadores nos dois registros.',
      },
      recheck: {
        prompt: 'Em uma biblioteca, uma pesquisadora separa dois documentos fictícios. Em 1821, um decreto usa o título “Príncipe Regente do Brasil” para D. Pedro. Em 1823, outro usa “Imperador do Brasil”. Qual nota explica a mudança de título?',
        options: [
          { label: 'A elevação a reino em 1815 já havia tornado D. Pedro imperador. O decreto de 1821 recupera um título antigo.', feedback: 'Em 1815, o Brasil passou a integrar o Reino Unido como reino sob a mesma Coroa. D. Pedro se tornou imperador em 1822.', misconception: 'atribui-titulo-imperial-a-elevacao-a-reino' },
          { label: 'Com o retorno de D. João VI em 1821, o Brasil se tornou independente naquele mesmo ano.', feedback: 'D. Pedro permaneceu como regente quando o rei voltou a Portugal. A ruptura política ocorreu no ano seguinte.', misconception: 'confunde-retorno-do-rei-com-ruptura' },
          { label: 'D. Pedro era regente antes da separação de Portugal e passou a imperador com a criação do Império independente.', feedback: 'Isso. Entre os dois documentos houve uma mudança de soberania, e os títulos registram funções diferentes.' },
        ],
        correct: 2,
        hint: 'Procure o acontecimento entre as duas datas que mudou a relação política com Portugal.',
      },
      card: {
        prompt: 'Que diferença há entre a elevação do Brasil a reino em 1815 e a independência de 1822?',
        answer: 'Em 1815, o Brasil tornou-se reino dentro de uma monarquia unida a Portugal. Em 1822, constituiu um Estado separado de Portugal.',
      },
      project: {
        prompt: 'Prepare quatro legendas curtas para uma linha do tempo com os anos de 1808, 1815, 1821 e 1822. Diga o que mudou em cada data. Ao final, escreva uma frase que ligue a linha do tempo ao estudo dos engenhos, identificando uma permanência após a independência.',
        criteria: [
          { title: 'Sede do governo e regência', evidence: 'Situa a instalação da corte no Rio em 1808 e relaciona o retorno de D. João VI a Portugal em 1821 à permanência de D. Pedro no Brasil como regente.' },
          { title: 'Estatuto e soberania', evidence: 'Distingue a elevação a reino em 1815, dentro da monarquia portuguesa, da separação política em 1822.' },
          { title: 'Permanência histórica', evidence: 'Explica que a escravidão sustentou atividades dos engenhos e continuou em vigor depois da independência.' },
        ],
      },
    },
  ],
};

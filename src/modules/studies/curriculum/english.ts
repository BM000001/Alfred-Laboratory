import type { Curriculum } from './contract';

export const english: Curriculum = {
  format: 'alfred.curriculum',
  version: 1,
  id: 'english',
  revision: 1,
  title: 'Inglês A1 no dia a dia',
  description: 'Entenda falas curtas, leia placas e horários, escreva recados e pratique conversas de primeiro contato, localização, transporte e atendimento em um café.',
  license: 'CC-BY-4.0',
  references: [
    {
      id: 'niveis-qecr',
      title: 'Conselho da Europa — níveis do Quadro Europeu Comum de Referência para Línguas',
      url: 'https://www.coe.int/en/web/common-european-framework-reference-languages/level-descriptions',
    },
    {
      id: 'escuta-a-um',
      title: 'British Council — compreensão oral no nível A1',
      url: 'https://learnenglish.britishcouncil.org/free-resources/listening/a1',
    },
    {
      id: 'leitura-a-um',
      title: 'British Council — leitura no nível A1',
      url: 'https://learnenglish.britishcouncil.org/free-resources/reading/a1',
    },
    {
      id: 'conversa-a-um',
      title: 'British Council — produção e interação oral no nível A1',
      url: 'https://learnenglish.britishcouncil.org/free-resources/speaking/a1',
    },
    {
      id: 'escrita-a-um',
      title: 'British Council — escrita no nível A1',
      url: 'https://learnenglish.britishcouncil.org/free-resources/writing/a1',
    },
  ],
  units: [
    {
      id: 'primeiras-apresentacoes',
      title: 'Apresentar-se no primeiro dia de aula',
      outcome: 'Identificar nome e país em uma apresentação curta, preencher um crachá e iniciar uma conversa com um colega.',
      prerequisites: [],
      references: ['niveis-qecr', 'escuta-a-um', 'conversa-a-um', 'escrita-a-um'],
      explanation: [
        'No primeiro dia de aula, diga “Hello!” ou “Hi!” ao encontrar alguém. Use “My name is Lina” para informar seu nome e “I’m from Brazil” para dizer de onde você é. “I’m” é a forma curta de “I am”.',
        'Para ouvir a resposta, faça uma pergunta de cada vez. “What’s your name?” pede o nome e “Where are you from?” pede o lugar de origem. Finalize com “Nice to meet you!” quando conhecer a pessoa.',
        'Em um crachá com os campos “Name” e “Country”, escreva seu nome e seu país. Se não entender o que a outra pessoa diz, peça que ela repita com “Can you say that again, please?”',
      ],
      example: {
        prompt: 'Você está em um curso de férias. Apresente-se como Lina, do Brasil. Seu colega diz “Hi! I’m Ben. I’m from Ireland.”',
        steps: [
          'Cumprimente e se apresente. Diga “Hi! My name is Lina. I’m from Brazil.”',
          'Identifique o nome e o país na fala de Ben. Ele diz “I’m Ben” para dar o nome e “I’m from Ireland” para informar o país.',
          'Responda “Nice to meet you, Ben!” e preencha seu crachá com “Name: Lina” e “Country: Brazil”.',
        ],
      },
      visual: {
        title: 'Do primeiro cumprimento ao crachá preenchido',
        steps: [
          { label: 'Abrir a conversa', detail: '“Hi!” chama a atenção do colega. “My name is Lina” informa com quem ele está falando.' },
          { label: 'Pedir a informação que falta', detail: 'Ao ouvir o nome do colega, use “Where are you from?” para descobrir seu lugar de origem.' },
          { label: 'Registrar nome e país', detail: 'Passe os dados pedidos para o crachá. “Name” recebe o nome. “Country” recebe o país.' },
        ],
      },
      diagnostic: {
        prompt: 'Ouça a apresentação antes de abrir a transcrição. Qual país a pessoa menciona ao dizer de onde é?',
        options: [
          { label: 'Austrália', feedback: 'Ouça novamente a palavra que vem depois de “from”. O país mencionado é o Canadá.', misconception: 'escuta-confunde-com-australia' },
          { label: 'Canadá', feedback: 'Isso. A pessoa diz “I am from Canada” para indicar seu país.' },
          { label: 'Estados Unidos', feedback: 'O áudio menciona outro país. Preste atenção ao som de “Canada” depois de “from”.', misconception: 'escuta-confunde-com-estados-unidos' },
        ],
        correct: 1,
        hint: 'Na escuta, espere a palavra “from”. O país vem logo depois.',
      },
      practice: [
        {
          prompt: 'Uma colega pergunta “Where are you from?” Você é do Brasil. O que responde?',
          options: [
            { label: 'My name is Ana.', feedback: 'Essa fala dá o nome da pessoa. A pergunta pede o lugar de origem.', misconception: 'nome-no-lugar-da-origem' },
            { label: 'Nice to meet you.', feedback: 'Essa expressão é usada ao conhecer alguém. Ainda falta dizer de onde você é.', misconception: 'cumprimento-no-lugar-da-origem' },
            { label: 'I’m from Brazil.', feedback: 'Isso. “I’m from” seguido de um lugar informa de onde você é.' },
          ],
          correct: 2,
          hint: 'Use na resposta a mesma palavra que indica origem na pergunta, “from”.',
        },
        {
          prompt: 'Leia o crachá “Name: Nia / Country: Kenya”. Como a pessoa do crachá pode se apresentar?',
          options: [
            { label: 'Hi! I’m Nia. I’m from Kenya.', feedback: 'Isso. A fala informa o nome Nia e o país Kenya, como no crachá.' },
            { label: 'Hi! I’m Kenya. I’m from Nia.', feedback: 'Os campos do crachá indicam que Nia é o nome e Kenya é o país.', misconception: 'inversao-de-nome-e-pais' },
            { label: 'Hi! I’m Nia. I’m from Brazil.', feedback: 'O nome está certo. Para o país, use o valor indicado no campo “Country”.', misconception: 'ignora-campo-pais' },
          ],
          correct: 0,
          hint: 'Leia “Name” e “Country” antes de montar as duas frases.',
        },
      ],
      transfer: {
        prompt: 'Em um encontro de intercâmbio, uma visitante diz “Hi. My name is Jo.” A ficha já tem o nome dela e falta preencher “Country”. Qual pergunta ajuda a completar a ficha?',
        options: [
          { label: 'What’s your name?', feedback: 'Jo já disse seu nome. Essa pergunta pede uma informação que você já tem.', misconception: 'repeticao-de-pergunta-respondida' },
          { label: 'Can you say that again, please?', feedback: 'Pedir para repetir é útil quando você não entende. Jo ainda não disse o país.', misconception: 'repeticao-em-vez-de-pergunta-nova' },
          { label: 'Where are you from?', feedback: 'Isso. A pergunta pede a informação de origem que falta na ficha.' },
        ],
        correct: 2,
        hint: 'Que pergunta usa “from” para pedir o dado que falta?',
      },
      recheck: {
        prompt: 'Na recepção de uma oficina, chegam dois visitantes. Um diz “I’m Luz. I’m from Chile.” O outro diz “I’m Kai. I’m from Japan.” Você recebe o crachá “Name: Luz / Country: Japan”. Como corrige o crachá mantendo o nome Luz?',
        options: [
          { label: 'Name: Luz / Country: Japan', feedback: 'O campo “Name” já está certo. “Japan” foi o país informado por Kai.', misconception: 'atribui-a-origem-do-outro-visitante' },
          { label: 'Name: Luz / Country: Chile', feedback: 'Isso. Luz informa seu nome e diz que é do Chile.' },
          { label: 'Name: Kai / Country: Chile', feedback: 'O país está certo para Luz. Kai é o nome do outro visitante.', misconception: 'troca-o-nome-no-cracha' },
        ],
        correct: 1,
        hint: 'Veja quem diz “I’m from Chile” e preencha os dois campos com os dados dessa pessoa.',
      },
      card: {
        prompt: 'Como você pergunta de onde alguém é e responde que é do Brasil?',
        answer: '“Where are you from?” — “I’m from Brazil.”',
      },
      project: {
        prompt: 'Em dupla, simulem a recepção de um curso. Cada pessoa escolhe um nome e um país, se apresenta e pergunta o país do colega. Em seguida, preencha um crachá em inglês para o colega com os dados que ouviu.',
        criteria: [
          { title: 'Apresentação oral', evidence: 'Cumprimenta e diz seu nome e país de forma que o colega consiga entendê-los.' },
          { title: 'Interação oral', evidence: 'Pergunta a origem e reage ao que ouve, confirmando o país ou pedindo que o colega repita.' },
          { title: 'Crachá escrito', evidence: 'Registra o nome e o país informados pelo colega nos campos “Name” e “Country”.' },
        ],
      },
      audio: {
        clip: 'welcome',
        transcript: 'Hello. My name is Sam. I am from Canada. Nice to meet you.',
      },
    },
    {
      id: 'lugares-na-cidade',
      title: 'Pedir e indicar a localização de um lugar',
      outcome: 'Entender descrições curtas de localização, localizar lugares em um esquema de rua e orientar um visitante oralmente e por escrito.',
      prerequisites: ['primeiras-apresentacoes'],
      references: ['escuta-a-um', 'leitura-a-um', 'conversa-a-um'],
      explanation: [
        'Para abordar alguém na rua, diga “Excuse me” e pergunte “Where is the library?” A palavra “library” significa biblioteca. Outras referências que podem aparecer em placas são “bank” (banco), “park” (parque) e “bus stop” (ponto de ônibus).',
        'Use “next to” para dois lugares que ficam lado a lado e “across from” para um lugar diretamente do outro lado da rua. Em “The café is across from the station”, a estação é o ponto de referência.',
        'Depois de nomear o lugar, você pode retomá-lo com “it”. Em “The café is next to the bank. It is across from the station”, as duas frases ajudam a localizar o café.',
      ],
      example: {
        prompt: 'Leia o esquema da rua. Lado A, da esquerda para a direita: “Café | Bank”. Lado B, nas posições correspondentes: “Station | Park”. Um visitante pergunta “Where is the café?”',
        steps: [
          'Ache “Café” no lado A. O banco está ao lado do café. Diga “The café is next to the bank.”',
          'Olhe a posição correspondente do outro lado. A estação fica em frente ao café. Acrescente “It’s across from the station.”',
          'Se o visitante perguntar “Across from the station?”, confirme com “Yes, across from the station.”',
        ],
      },
      visual: {
        title: 'Do lugar procurado ao ponto de referência',
        steps: [
          { label: 'Localizar o destino', detail: 'Na pergunta “Where is the café?”, procure o café no esquema antes de escolher uma referência.' },
          { label: 'Conferir as posições', detail: 'Na mesma calçada, procure o vizinho imediato. Na outra calçada, procure o lugar diretamente em frente.' },
          { label: 'Montar a resposta', detail: 'Use “next to” para ligar o destino ao vizinho ou “across from” para ligá-lo ao lugar em frente. Termine nomeando a referência.' },
        ],
      },
      diagnostic: {
        prompt: 'Ouça as indicações antes de abrir a transcrição. Qual lugar fica diretamente em frente à biblioteca?',
        options: [
          { label: 'O parque', feedback: 'Isso. A relação com o parque vem na segunda frase, “It is across from the park”.' },
          { label: 'O banco', feedback: 'O banco aparece depois de “next to”. Ele fica ao lado da biblioteca.', misconception: 'ao-lado-como-em-frente' },
          { label: 'O ponto de ônibus', feedback: 'O áudio menciona o banco e o parque como referências. Ouça o lugar que vem depois de “across from”.', misconception: 'referencia-nao-mencionada-na-escuta' },
        ],
        correct: 0,
        hint: 'Escute até a segunda frase e identifique a palavra que vem depois de “across from”.',
      },
      practice: [
        {
          prompt: 'Leia o recado “The hotel is across from the bank.” Onde você deve procurar o hotel se está na porta do banco?',
          options: [
            { label: 'No estabelecimento vizinho, na mesma calçada.', feedback: 'Um vizinho ao lado seria indicado por “next to”.', misconception: 'em-frente-como-ao-lado' },
            { label: 'Diretamente em frente, na outra calçada.', feedback: 'Isso. O banco é o ponto de referência em frente ao hotel.' },
            { label: 'Dentro do banco.', feedback: '“Across from” indica uma posição do outro lado da rua. Para indicar o interior, a frase poderia usar “in”.', misconception: 'em-frente-como-dentro' },
          ],
          correct: 1,
          hint: 'Imagine olhar de frente para o outro lado da rua.',
        },
        {
          prompt: 'O ponto de ônibus fica ao lado do hotel. Qual recado em inglês você pode deixar para um colega encontrar o ponto?',
          options: [
            { label: 'The hotel is next to the park.', feedback: 'O recado precisa localizar o ponto de ônibus. Aqui, a frase fala do hotel e introduz um parque.', misconception: 'troca-de-destino-e-referencia' },
            { label: 'The bus stop is across from the hotel.', feedback: 'Os lugares estão certos, mas essa descrição põe o ponto em frente ao hotel.', misconception: 'usa-across-from-para-vizinho' },
            { label: 'The bus stop is next to the hotel.', feedback: 'Isso. O ponto de ônibus é o destino, a relação é “next to” e o hotel é a referência.' },
          ],
          correct: 2,
          hint: 'Comece com o lugar procurado e escolha a expressão que indica vizinhança.',
        },
      ],
      transfer: {
        prompt: 'Você procura uma farmácia. Lado A da rua: “Park | Hotel”. Lado B, nas posições correspondentes: “Bank | Pharmacy”. O atendente diz “It’s next to the bank.” Qual mensagem completa a indicação para seu colega ficar atento ao lado certo da rua?',
        options: [
          { label: 'The pharmacy is across from the hotel.', feedback: 'Isso. A farmácia e o hotel ocupam posições correspondentes em lados opostos da rua.' },
          { label: 'The pharmacy is next to the park.', feedback: 'O parque fica no outro lado e em outra posição. O vizinho imediato da farmácia é o banco.', misconception: 'trata-diagonal-como-vizinhanca' },
          { label: 'The pharmacy is across from the bank.', feedback: 'O banco está ao lado da farmácia, conforme o esquema e a fala do atendente.', misconception: 'usa-across-from-na-mesma-calcada' },
        ],
        correct: 0,
        hint: 'Encontre “Pharmacy” no esquema e olhe o nome que ocupa a mesma posição do outro lado.',
      },
      recheck: {
        prompt: 'Você está no ponto de ônibus e lê duas instruções para chegar a uma oficina de bicicletas. “The door is across from the bus stop. It’s next to the café.” Na sua calçada estão “Hotel | Bus stop | Door A”. Na calçada oposta, nas posições correspondentes, estão “Café | Door B | Door C”. Qual porta serve para entrar na oficina?',
        options: [
          { label: 'Porta A', feedback: 'A porta A está ao lado do ponto. A primeira instrução indica que a porta procurada fica em frente ao ponto.', misconception: 'trata-referencia-oposta-como-vizinha' },
          { label: 'Porta C', feedback: 'A porta C está do outro lado da rua, mas fica em frente à porta A e não é vizinha do café.', misconception: 'escolhe-a-coluna-oposta-errada' },
          { label: 'Porta B', feedback: 'Isso. A porta B fica em frente ao ponto e é vizinha do café na outra calçada.' },
        ],
        correct: 2,
        hint: 'Encontre a porta diretamente em frente ao ponto e confira se o café fica ao lado dela.',
      },
      card: {
        prompt: 'Qual é a diferença entre “next to the bank” e “across from the bank”?',
        answer: '“Next to the bank” é ao lado do banco. “Across from the bank” é em frente ao banco, do outro lado da rua.',
      },
      project: {
        prompt: 'Façam um esquema com “Library | Bank” de um lado e “Park | Café” do outro, nas posições correspondentes. Uma pessoa pede a localização da biblioteca. A outra responde usando dois pontos de referência. Troquem os papéis para localizar o café. Depois, escrevam um recado em inglês para quem quer encontrar o banco.',
        criteria: [
          { title: 'Pergunta em voz alta', evidence: 'Usa “Excuse me” e “Where is…?” para perguntar pela biblioteca ou pelo café.' },
          { title: 'Orientação oral', evidence: 'Explica a posição usando “next to” e “across from” com as referências do esquema e confirma uma referência se o visitante perguntar.' },
          { title: 'Recado escrito', evidence: 'Nomeia o banco como destino e indica em uma frase a relação correta com a biblioteca ou o café.' },
        ],
      },
      audio: {
        clip: 'directions',
        transcript: 'The library is next to the bank. It is across from the park.',
      },
    },
    {
      id: 'horarios-e-compromissos',
      title: 'Combinar um horário e escolher um ônibus',
      outcome: 'Entender os horários de saída e chegada em avisos curtos, escolher um trajeto e combinar um horário em inglês.',
      prerequisites: ['lugares-na-cidade'],
      references: ['escuta-a-um', 'leitura-a-um', 'escrita-a-um'],
      explanation: [
        'Em quadros de horário, “leaves” indica a saída e “arrives” indica a chegada. Para uma aula ou outro evento, “starts” indica o início. Ao ler ou escutar um horário, associe cada número ao evento ou à ação a que ele pertence.',
        'Para falar de horários, use “at”. “At eight” significa às oito, e “at eight thirty”, às oito e meia. “A.m.” indica horários da madrugada ou da manhã, e “p.m.” indica horários da tarde ou da noite. Meio-dia é “12 p.m.” e meia-noite é “12 a.m.”',
        'Para perguntar o horário do ônibus, diga “What time does the bus leave?” Se o objetivo é chegar antes do início de uma aula, compare a chegada do ônibus com o início da aula. Confirme o combinado com um recado como “Let’s meet at the station at eight.”',
      ],
      example: {
        prompt: 'A aula começa às 10:00 a.m. No quadro de horários, leia “Bus A: leaves 9:00 a.m., arrives 9:30 a.m.” e “Bus B: leaves 9:30 a.m., arrives 10:30 a.m.” Qual ônibus você escolhe?',
        steps: [
          'Leia a hora de chegada de cada ônibus. O A chega às 9:30 da manhã e o B, às 10:30.',
          'Compare com o início da aula. Só o ônibus A chega antes das 10:00.',
          'Avise seu colega da escolha e da saída. Escreva “Let’s take Bus A. It leaves at nine.”',
        ],
      },
      visual: {
        title: 'Do horário da aula à escolha do ônibus',
        steps: [
          { label: 'Marcar o limite', detail: 'Na linha do tempo, ponha o início da aula às 10:00. Você precisa chegar antes desse ponto.' },
          { label: 'Testar cada chegada', detail: 'A chegada do ônibus A às 9:30 fica antes do início. A do B às 10:30 fica depois.' },
          { label: 'Voltar à saída', detail: 'Escolhido o ônibus A, volte na linha do tempo até a saída às 9:00. Combine um encontro antes desse horário.' },
        ],
      },
      diagnostic: {
        prompt: 'Ouça o aviso antes de abrir a transcrição. A que horas o ônibus sai?',
        options: [
          { label: '9:00', feedback: 'Esse é o horário de início da aula. Escute a segunda frase para encontrar a saída do ônibus.', misconception: 'inicio-da-aula-como-saida' },
          { label: '8:00', feedback: 'Você identificou a hora. A palavra “thirty” acrescenta trinta minutos.', misconception: 'perda-dos-minutos-na-escuta' },
          { label: '8:30', feedback: 'Isso. “The bus leaves at eight thirty” informa a saída às oito e meia.' },
        ],
        correct: 2,
        hint: 'Escute a frase com “leaves” até o fim. Ela informa a hora e os minutos.',
      },
      practice: [
        {
          prompt: 'Leia o aviso “Art class starts at six p.m.” Em que horário você deve colocar o início da aula na agenda de 24 horas?',
          options: [
            { label: '06:00', feedback: 'Esse seria o horário para “six a.m.”. O aviso diz “p.m.”.', misconception: 'troca-de-am-e-pm' },
            { label: '18:00', feedback: 'Isso. “Six p.m.” corresponde às 18:00.' },
            { label: '18:30', feedback: 'O aviso informa seis em ponto. Para seis e meia, ele diria “six thirty”.', misconception: 'acrescenta-meia-hora' },
          ],
          correct: 1,
          hint: 'Confira “p.m.” e veja se a frase inclui algum número de minutos.',
        },
        {
          prompt: 'Você vai buscar Ari no ponto de destino e já sabe a hora da partida. O que pergunta para descobrir quando deve estar no ponto?',
          options: [
            { label: 'What time does the bus arrive?', feedback: 'Isso. “Arrive” pede o horário em que o ônibus chega.' },
            { label: 'What time does the bus leave?', feedback: 'Essa pergunta pede a partida, que você já conhece.', misconception: 'pergunta-saida-em-vez-de-chegada' },
            { label: 'Where is the bus stop?', feedback: 'A pergunta com “where” ajuda a localizar o ponto. Aqui a informação que falta é a hora da chegada.', misconception: 'pergunta-lugar-em-vez-de-hora' },
          ],
          correct: 0,
          hint: 'Escolha uma pergunta com “What time” e o verbo usado para chegada.',
        },
      ],
      transfer: {
        prompt: 'Você e um colega só podem pegar o ônibus depois das 15h40. O aviso da biblioteca diz “Book club starts at 4:30 p.m.” No ponto, leia “Bus A: leaves 3:30 p.m., arrives 4:00 p.m. / Bus B: leaves 4:00 p.m., arrives 4:20 p.m.” Qual mensagem combina uma viagem que funciona para os dois?',
        options: [
          { label: 'Let’s take Bus B. It leaves at four.', feedback: 'Isso. Vocês podem pegar o ônibus B às 16h, e ele chega às 16h20, antes do encontro.' },
          { label: 'Let’s take Bus B. It leaves at four twenty.', feedback: 'O ônibus B é a escolha certa, mas 16h20 é o horário de chegada. No ponto, às 16h20, vocês já terão perdido o ônibus.', misconception: 'informa-chegada-como-saida' },
          { label: 'Let’s take Bus A. It leaves at three thirty.', feedback: 'O ônibus A chega antes do encontro, mas sai às 15h30, quando vocês ainda não podem embarcar.', misconception: 'ignora-limite-de-embarque' },
        ],
        correct: 0,
        hint: 'Confira se o ônibus sai depois das 15h40 e chega antes do início do encontro.',
      },
      recheck: {
        prompt: 'Vocês vão ao cinema. O aviso diz “Film starts at 7:30 p.m.” O ônibus de vocês chega às 19h, e o ponto fica em frente ao cinema. Uma amiga escreve “Can we meet at the cinema at seven thirty?” Vocês querem se encontrar antes do filme. Qual resposta propõe um horário que funciona?',
        options: [
          { label: 'Let’s meet at the cinema at seven fifteen.', feedback: 'Isso. 19h15 é depois da chegada do ônibus e antes do início do filme.' },
          { label: 'Let’s meet at the cinema at seven thirty.', feedback: '19h30 é a hora em que o filme começa. O encontro precisa acontecer antes.', misconception: 'encontro-no-inicio-do-evento' },
          { label: 'Let’s meet at the cinema at six thirty.', feedback: '18h30 seria antes do filme, mas vocês ainda estariam a caminho.', misconception: 'encontro-antes-da-chegada' },
        ],
        correct: 0,
        hint: 'Procure um horário entre a chegada do ônibus e o início do filme.',
      },
      card: {
        prompt: 'Como você pergunta a hora da chegada de um ônibus e responde que ele chega às oito e meia?',
        answer: '“What time does the bus arrive?” — “It arrives at eight thirty.”',
      },
      project: {
        prompt: 'Em dupla, combinem como chegar a uma aula que começa às 11:30 a.m. Uma pessoa tem o quadro de horários: “Bus A: leaves 10:00 a.m., arrives 10:30 a.m. / Bus B: leaves 11:00 a.m., arrives 12:00 p.m.” A outra sabe a hora da aula e pergunta pela saída e pela chegada. Escolham um ônibus e escrevam um recado em inglês com a linha e o horário de saída.',
        criteria: [
          { title: 'Perguntas em voz alta', evidence: 'Pergunta os horários de saída e chegada com “What time” e distingue “leave” de “arrive”.' },
          { title: 'Confirmação oral', evidence: 'Diz a que horas começa a aula e confirma com o colega qual linha chega antes desse horário.' },
          { title: 'Recado de viagem', evidence: 'Indica em inglês o ônibus A e registra corretamente a saída às 10:00 da manhã.' },
        ],
      },
      audio: {
        clip: 'schedule',
        transcript: 'The class starts at nine. The bus leaves at eight thirty.',
      },
    },
    {
      id: 'pedido-no-cafe',
      title: 'Ler o cardápio e fazer um pedido no café',
      outcome: 'Identificar um pedido falado, ler um cardápio simples, negociar uma substituição e registrar o pedido final.',
      prerequisites: ['horarios-e-compromissos'],
      references: ['escuta-a-um', 'leitura-a-um', 'conversa-a-um', 'escrita-a-um'],
      explanation: [
        'No balcão, comece com “Good morning” se for de manhã. Para pedir, use “Can I have a coffee, please?” A expressão “a coffee” indica uma porção de café. Da mesma forma, “a tea” pode indicar uma xícara de chá.',
        'Leia o cardápio para conferir nomes e preços. Para pedir dois itens juntos, ligue-os com “and”. Se ouvir “Sorry, no sandwiches today”, o atendente avisou que os sanduíches acabaram. Escolha outro item disponível e faça um novo pedido.',
        'Para perguntar quanto custa o pedido, diga “How much is that?” Ao ouvir a resposta, confira o total e encerre com “Thank you”. Se for anotar o pedido, registre só os itens que ficaram combinados.',
      ],
      example: {
        prompt: 'No balcão, você lê “Coffee £2 / Apple juice £3 / Muffin £2”. Você quer uma bebida fria e um bolinho e tem £5.',
        steps: [
          'Escolha “apple juice” para o suco de maçã e “muffin” para o bolinho. Os dois custam £5 juntos.',
          'Diga “Can I have an apple juice and a muffin, please?” A expressão “an apple juice” indica uma porção de suco.',
          'Pergunte “How much is that?” Ao ouvir “Five pounds”, confira o total e diga “Thank you.”',
        ],
      },
      visual: {
        title: 'Do cardápio ao pedido confirmado',
        steps: [
          { label: 'Escolher', detail: 'Cruze o que você quer comer e beber com os itens e preços disponíveis no cardápio.' },
          { label: 'Pedir', detail: 'Passe os nomes do cardápio para a frase “Can I have …, please?” e use “and” para juntar os itens.' },
          { label: 'Ajustar', detail: 'Se o atendente disser que um item acabou, volte ao cardápio, escolha outro e confirme a nova combinação.' },
          { label: 'Registrar', detail: 'Passe os itens confirmados para a comanda e confira se o preço informado bate com o total do cardápio.' },
        ],
      },
      diagnostic: {
        prompt: 'Ouça o pedido no balcão antes de abrir a transcrição. Quais são os dois itens que a pessoa pede?',
        options: [
          { label: 'Café e sanduíche', feedback: 'O sanduíche está certo. A bebida ouvida é “tea”, que significa chá.', misconception: 'confunde-cha-com-cafe' },
          { label: 'Chá e sanduíche', feedback: 'Isso. Os dois itens aparecem ligados por “and”, em “a tea and a sandwich”.' },
          { label: 'Chá e bolinho', feedback: 'O chá está certo. Depois de “and”, a pessoa pede “a sandwich”.', misconception: 'confunde-sanduiche-com-bolinho' },
        ],
        correct: 1,
        hint: 'Identifique a bebida antes de “and” e o lanche logo depois.',
      },
      practice: [
        {
          prompt: 'O cardápio diz “Tea £2 / Water £1 / Sandwich £4 / Toast £2”. Você tem £4 e quer chá e algo para comer. Qual pedido cabe no orçamento?',
          options: [
            { label: 'Can I have a tea and some toast, please?', feedback: 'Isso. O chá e a torrada atendem às duas preferências e custam £4 no total.' },
            { label: 'Can I have a tea and a sandwich, please?', feedback: 'Você escolheu chá e um lanche, mas a combinação custa £6.', misconception: 'considera-preco-isolado' },
            { label: 'Can I have a water and some toast, please?', feedback: 'Essa combinação custa £3, mas pede água em vez do chá que você quer.', misconception: 'orcamento-sem-preferencia' },
          ],
          correct: 0,
          hint: 'Localize “tea” e some seu preço ao de cada opção de lanche.',
        },
        {
          prompt: 'Você pediu um chá e uma torrada. Antes de pagar, quer saber o preço dos dois juntos. O que diz?',
          options: [
            { label: 'Can I have some toast, please?', feedback: 'Assim você faz um pedido de torrada. Para saber o total, faça uma pergunta de preço.', misconception: 'refaz-pedido-ao-perguntar-preco' },
            { label: 'What time does the café open?', feedback: 'Essa pergunta pede o horário de abertura do café.', misconception: 'pergunta-horario-ao-pagar' },
            { label: 'How much is that?', feedback: 'Isso. No balcão, “that” retoma o pedido completo e “how much” pergunta o preço.' },
          ],
          correct: 2,
          hint: 'Qual expressão se usa para perguntar quanto custa algo?',
        },
      ],
      transfer: {
        prompt: 'Em outro café, o cardápio diz “Tea £2 / Cheese sandwich £3 / Soup £4 / Cake £2”. Você tem £5, quer chá e um lanche salgado. Ao pedir o sanduíche, ouve “Sorry, no cheese sandwiches today.” Qual resposta mantém o que é possível dentro do orçamento?',
        options: [
          { label: 'Can I have a tea and some soup, please?', feedback: 'A sopa é salgada, mas o novo pedido com chá custaria £6.', misconception: 'substituicao-acima-do-orcamento' },
          { label: 'Just a tea, please.', feedback: 'Isso. “Just a tea” mantém o chá. O sanduíche acabou e a sopa com chá passa do orçamento.' },
          { label: 'Can I have a tea and some cake, please?', feedback: 'O chá com bolo custa £4. O bolo não atende ao pedido de um lanche salgado.', misconception: 'substituicao-ignora-tipo-de-lanche' },
        ],
        correct: 1,
        hint: 'Retire o item indisponível e veja se resta uma opção salgada que caiba nas £3 depois do chá.',
      },
      recheck: {
        prompt: 'Você pediu café e torrada. No cardápio, “Coffee £2 / Tea £2 / Toast £2”. Na comanda, o atendente escreveu “Tea + toast = £4”. Vocês ainda estão no balcão. O que você diz para corrigir o pedido?',
        options: [
          { label: 'How much is that?', feedback: 'Essa pergunta pede o preço. O total está certo e a correção é no nome da bebida.', misconception: 'pergunta-preco-quando-o-item-esta-errado' },
          { label: 'A coffee and some toast, please.', feedback: 'Isso. Você confirma a torrada e informa que a bebida é café.' },
          { label: 'A tea and some toast, please.', feedback: 'Essa frase confirma o chá que já aparece na comanda. Para pedir café, use “coffee”.', misconception: 'confirma-bebida-incorreta-da-comanda' },
        ],
        correct: 1,
        hint: 'Compare a bebida da comanda com a bebida que você quer. As duas têm o mesmo preço.',
      },
      card: {
        prompt: 'Como você pede um café e um sanduíche e depois pergunta o preço total?',
        answer: '“Can I have a coffee and a sandwich, please?” — “How much is that?”',
      },
      project: {
        prompt: 'Simulem um pedido em dupla com o cardápio “Tea £2 / Coffee £2 / Toast £2 / Sandwich £4 / Muffin £3”. O cliente tem £5 e quer uma bebida e um lanche. O atendente escolhe um lanche para anunciar que acabou com “Sorry, no … today”. Façam o pedido, ajustem se necessário, confirmem o preço em inglês e escrevam a comanda final. Depois, troquem os papéis.',
        criteria: [
          { title: 'Pedido falado', evidence: 'Cumprimenta e pede uma bebida e um lanche do cardápio com “Can I have …, please?”.' },
          { title: 'Confirmação no balcão', evidence: 'O cliente reage ao aviso de disponibilidade e pergunta o preço. O atendente confirma os itens e informa um total que cabe nas £5.' },
          { title: 'Comanda escrita', evidence: 'Registra os nomes em inglês, as quantidades e o total em libras para os itens combinados.' },
        ],
      },
      audio: {
        clip: 'cafe',
        transcript: 'Good morning. Can I have a tea and a sandwich, please?',
      },
    },
  ],
};

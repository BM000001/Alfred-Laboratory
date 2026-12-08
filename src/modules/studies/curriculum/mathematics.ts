import type { Curriculum } from './contract';

export const mathematics: Curriculum = {
  format: 'alfred.curriculum',
  version: 1,
  id: 'mathematics',
  revision: 1,
  title: 'Fundamentos de matemática',
  description: 'Use conjuntos, lógica e funções para interpretar cadastros, aplicar regras, calcular tarifas e justificar decisões sob restrições.',
  license: 'CC-BY-4.0',
  references: [
    {
      id: 'matematica-discreta-levin',
      title: 'Oscar Levin — Discrete Mathematics: An Open Introduction, conjuntos e lógica',
      url: 'https://discrete.openmathbooks.org/dmoi4.html',
    },
    {
      id: 'openstax-funcoes',
      title: 'OpenStax — Precalculus 2e, funções e notação de função',
      url: 'https://openstax.org/books/precalculus-2e/pages/1-1-functions-and-function-notation',
    },
    {
      id: 'openstax-problemas',
      title: 'OpenStax — Elementary Algebra 2e, estratégia de resolução de problemas',
      url: 'https://openstax.org/books/elementary-algebra-2e/pages/2-2-use-a-problem-solving-strategy',
    },
  ],
  units: [
    {
      id: 'conjuntos',
      title: 'Conjuntos e operações',
      outcome: 'Conte pessoas sem duplicar cadastros e diferencie união, interseção, diferença e complemento.',
      prerequisites: [],
      references: ['matematica-discreta-levin'],
      explanation: [
        'Uma biblioteca oferece oficinas de fotografia e de encadernação. Se cada pessoa tem seu próprio código, cada lista de inscrições pode ser tratada como um conjunto de códigos. A ordem dos códigos não muda o conjunto, e registrar o mesmo código duas vezes não cria um novo elemento. Duas pessoas com o mesmo nome continuam distintas se seus códigos forem diferentes.',
        'Se F é o conjunto da fotografia e E o da encadernação, a união F ∪ E reúne quem está em pelo menos uma oficina. A interseção F ∩ E reúne quem está nas duas. A diferença F ∖ E reúne quem está em fotografia e está fora de encadernação.',
        'O complemento tem um universo de referência. Se U é o conjunto de pessoas cadastradas na biblioteca, U ∖ (F ∪ E) reúne quem está no cadastro e ainda não se inscreveu em nenhuma das duas oficinas. Alguém de fora de U também está fora das oficinas, mas não entra nesse complemento.',
        'Para contar a união de dois conjuntos finitos, some os tamanhos das listas e subtraia o tamanho da interseção. A soma bruta conta duas vezes cada pessoa presente nas duas oficinas. Se F = E = {B2}, há uma única pessoa inscrita, embora a soma dos tamanhos dê dois.',
      ],
      example: {
        prompt: 'O cadastro é U = {B1, B2, B3, B4, B5}. Fotografia tem F = {B1, B2, B4} e encadernação tem E = {B2, B3}. Quem está em pelo menos uma oficina, só em fotografia ou em nenhuma?',
        steps: [
          'Marque B2 como pertencente às duas listas. Assim, F ∩ E = {B2}.',
          'Reúna todos os códigos das duas listas uma vez. F ∪ E = {B1, B2, B3, B4}, com 3 + 2 − 1 = 4 pessoas.',
          'Retire B2 de F para obter F ∖ E = {B1, B4}.',
          'Compare a união ao cadastro U. O único código de U fora da união é B5, que não está em nenhuma oficina.',
        ],
      },
      visual: {
        title: 'Dois conjuntos dentro do cadastro da biblioteca',
        steps: [
          { label: 'Delimitar o universo', detail: 'Imagine uma caixa com os cinco códigos do cadastro. Toda marcação acontece dentro dela.' },
          { label: 'Sobrepor as oficinas', detail: 'Dentro da caixa, desenhe dois círculos que se cruzam. Coloque B2 no cruzamento, B1 e B4 na região só de F, e B3 só em E.' },
          { label: 'Ler as regiões', detail: 'Os dois círculos inteiros formam a união. A parte do círculo F fora do cruzamento dá a diferença F ∖ E.' },
          { label: 'Ler o exterior', detail: 'B5 sobra dentro da caixa, mas fora dos dois círculos. Essa região mostra o complemento da união em U.' },
        ],
      },
      diagnostic: {
        prompt: 'O código B2 aparece duas vezes na lista de fotografia e uma vez na de encadernação. Quantas pessoas ele representa ao juntar as duas listas sem duplicatas?',
        options: [
          { label: 'Uma pessoa.', feedback: 'O código identifica a mesma pessoa em todos os registros. Ele é um único elemento da união.' },
          { label: 'Duas pessoas, uma por oficina.', feedback: 'As duas inscrições dizem respeito à mesma pessoa. A união reúne códigos de pessoas, e B2 entra uma vez.', misconception: 'inscricao-confundida-com-pessoa' },
          { label: 'Três pessoas, uma por linha do cadastro.', feedback: 'Linhas repetidas podem registrar o mesmo código. A contagem pedida é de pessoas distintas.', misconception: 'linha-repetida-conta-como-elemento' },
        ],
        correct: 0,
        hint: 'Pergunte o que o código identifica e se esse significado muda entre listas.',
      },
      practice: [
        {
          prompt: 'A oficina de fotografia tem 18 pessoas, a de encadernação tem 12 e 5 estão nas duas. Quantas estão em pelo menos uma oficina?',
          options: [
            { label: '30.', feedback: 'A soma 18 + 12 inclui duas vezes as cinco pessoas em comum.', misconception: 'uniao-soma-sem-ajuste' },
            { label: '25.', feedback: 'A conta 18 + 12 − 5 deixa cada pessoa em comum com uma única contagem.' },
            { label: '20.', feedback: 'A conta 18 + 12 − 10 remove as duas ocorrências de cada pessoa em comum. A união deve mantê-las uma vez.', misconception: 'intersecao-removida-duas-vezes' },
          ],
          correct: 1,
          hint: 'Comece pela soma e corrija apenas as contagens que estão sobrando.',
        },
        {
          prompt: 'No cadastro U = {B1, B2, B3, B4}, fotografia tem F = {B1, B3} e encadernação tem E = {B3, B4}. Quem está em encadernação, mas não em fotografia?',
          options: [
            { label: '{B3}', feedback: 'B3 está nas duas oficinas. A pergunta exclui quem também faz fotografia.', misconception: 'diferenca-trocada-por-intersecao' },
            { label: '{B1}', feedback: 'B1 aparece só em fotografia. Essa seria a diferença F ∖ E, com a ordem invertida.', misconception: 'ordem-da-diferenca-invertida' },
            { label: '{B4}', feedback: 'Entre os códigos de E, B4 é o único que não aparece em F.' },
          ],
          correct: 2,
          hint: 'Comece pelos códigos de encadernação e elimine os que também estão em fotografia.',
        },
      ],
      transfer: {
        prompt: 'Em uma unidade de saúde, T reúne as pessoas que fizeram triagem, V reúne as que receberam vacina e C reúne as que autorizaram contato. A equipe quer enviar lembretes apenas a pessoas que fizeram triagem, ainda não receberam vacina e autorizaram contato. Qual lista deve usar?',
        options: [
          { label: '(T ∩ C) ∖ V', feedback: 'A interseção exige triagem e autorização. A diferença remove desse grupo quem já recebeu vacina.' },
          { label: '(T ∪ C) ∖ V', feedback: 'A união inclui quem fez triagem sem autorizar contato e quem autorizou contato sem fazer triagem.', misconception: 'uniao-enfraquece-filtro-conjunto' },
          { label: 'T ∖ (V ∩ C)', feedback: 'Essa diferença exclui apenas quem recebeu vacina e autorizou contato ao mesmo tempo. Pode deixar passar pessoas sem autorização.', misconception: 'diferenca-substitui-filtro-obrigatorio' },
        ],
        correct: 0,
        hint: 'Combine primeiro as duas condições obrigatórias e depois retire quem já recebeu vacina.',
      },
      recheck: {
        prompt: 'Uma rádio oferece um tutorial a quem configurou exatamente um de dois canais de alerta. A é o conjunto de ouvintes que configuraram alertas por aplicativo, e S é o conjunto dos que configuraram alertas por SMS. Qual expressão seleciona o público do tutorial?',
        options: [
          { label: 'A ∪ S', feedback: 'A união inclui quem configurou algum canal, inclusive quem já configurou os dois.', misconception: 'uniao-inclui-quem-esta-nos-dois' },
          { label: 'A ∖ S', feedback: 'Essa diferença seleciona quem usa só o aplicativo. Quem usa só SMS também precisa receber o tutorial.', misconception: 'diferenca-unilateral-para-exatamente-um' },
          { label: '(A ∪ S) ∖ (A ∩ S)', feedback: 'A união reúne quem configurou pelo menos um canal. Retirar a interseção deixa quem configurou exatamente um.' },
        ],
        correct: 2,
        hint: 'Separe os ouvintes em quatro grupos: nenhum canal, só aplicativo, só SMS ou ambos.',
      },
      card: {
        prompt: 'Ao contar F ∪ E, por que subtrair a quantidade de elementos de F ∩ E?',
        answer: 'A soma inicial conta duas vezes cada elemento comum. A subtração devolve a contagem de cada um deles a uma ocorrência.',
      },
      project: {
        prompt: 'Crie um cadastro fictício de participantes de dois cursos de um centro comunitário. Prepare listas de pessoas inscritas em pelo menos um curso, em apenas um dos cursos e em nenhum.',
        criteria: [
          { title: 'Universo e identificação', evidence: 'Liste um universo de pelo menos seis códigos e duas listas que tenham um código em comum e deixem alguém fora dos dois cursos.' },
          { title: 'Operações justificadas', evidence: 'Mostre a união, as duas diferenças e o complemento da união, e explique a finalidade de cada lista.' },
          { title: 'Conferência de contagem', evidence: 'Calcule o tamanho da união pela lista de códigos e por meio da soma com ajuste da interseção. Explique por que os resultados coincidem.' },
        ],
      },
    },
    {
      id: 'logica',
      title: 'Lógica para aplicar regras',
      outcome: 'Traduza regras em condições lógicas e use um contraexemplo para testar uma interpretação.',
      prerequisites: ['conjuntos'],
      references: ['matematica-discreta-levin'],
      explanation: [
        'Em um laboratório comunitário, uma impressora 3D só é liberada com termo assinado e com pelo menos uma destas condições: treinamento concluído ou acompanhamento de um monitor. Suponha que essa regra seja a única decisão de acesso. Chame as condições de A, T e M, respectivamente. A liberação é dada por A ∧ (T ∨ M). Cada letra representa uma afirmação verdadeira ou falsa sobre o atendimento.',
        'O conectivo ∧ exige que os dois lados sejam verdadeiros. O conectivo ∨ aceita um lado verdadeiro ou os dois. Ter treinamento e monitor ao mesmo tempo satisfaz a parte entre parênteses. Já sem assinatura, mesmo treinamento e monitor juntos deixam a regra de liberação falsa.',
        'A assinatura é necessária: se houve liberação, então houve assinatura. Inverter essa implicação mudaria a regra. Uma pessoa com termo assinado, mas sem treinamento e sem monitor, é um contraexemplo à afirmação de que toda pessoa com termo assinado tem acesso. Assinatura e treinamento juntos são suficientes para liberar nas condições descritas.',
        'Para descobrir quando a liberação falha, use a negação. Basta faltar a assinatura ou faltarem as duas alternativas juntas: ¬A ∨ (¬T ∧ ¬M). Pense em grupos do cadastro: ∧ corresponde à interseção, ∨ à união e ¬ ao complemento em relação às pessoas avaliadas.',
      ],
      example: {
        prompt: 'Lia assinou o termo e será acompanhada por uma monitora, mas ainda não concluiu o treinamento. A impressora pode ser liberada? E se a monitora precisar sair antes do uso?',
        steps: [
          'Registre as informações: A é verdadeira, T é falsa e M é verdadeira.',
          'A parte T ∨ M é verdadeira porque pelo menos uma alternativa vale.',
          'Como A também é verdadeira, A ∧ (T ∨ M) é verdadeira e a liberação é permitida.',
          'Se a monitora sair, M vira falsa. Com T e M falsas, o termo assinado sozinho não libera a impressora.',
        ],
      },
      visual: {
        title: 'Da assinatura à decisão de acesso',
        steps: [
          { label: 'Verificar o termo', detail: 'Sem assinatura, A é falsa e o acesso é negado. Com assinatura, passe a verificar as alternativas.' },
          { label: 'Verificar treinamento ou monitoria', detail: 'Marque a segunda condição como verdadeira se houver treinamento, monitoria ou ambos.' },
          { label: 'Juntar as condições', detail: 'Libere quando o termo e a segunda condição forem verdadeiros. Se sobrar apenas o termo, o acesso é negado.' },
        ],
      },
      diagnostic: {
        prompt: 'Um usuário assinou o termo, concluiu o treinamento e também tem monitor. Pela regra descrita, o que acontece?',
        options: [
          { label: 'O acesso é negado porque o usuário precisa escolher só uma alternativa.', feedback: 'A regra aceita pelo menos uma alternativa. Treinamento e monitoria podem coexistir.', misconception: 'ou-interpretado-como-exclusivo' },
          { label: 'A decisão fica em aberto até a saída do monitor.', feedback: 'A presença de monitor ajuda a satisfazer a regra e não impede o uso por alguém treinado.', misconception: 'alternativa-presente-suspende-decisao' },
          { label: 'O acesso é liberado porque há assinatura e pelo menos uma alternativa vale.', feedback: 'Com as três condições verdadeiras, os dois lados da conjunção são verdadeiros.' },
        ],
        correct: 2,
        hint: 'Verifique se a regra pede exatamente uma alternativa ou pelo menos uma.',
      },
      practice: [
        {
          prompt: 'Qual caso refuta a afirmação “se a pessoa tem treinamento, então a impressora será liberada”?',
          options: [
            { label: 'Pessoa treinada, sem termo assinado.', feedback: 'O treinamento torna a condição inicial verdadeira, mas a falta da assinatura impede a liberação.' },
            { label: 'Pessoa treinada, com termo assinado e sem monitor.', feedback: 'Nessa situação a impressora é liberada. O caso confirma a implicação proposta para essa pessoa.', misconception: 'caso-confirmatorio-como-refutacao' },
            { label: 'Pessoa sem treinamento, com termo assinado e com monitor.', feedback: 'A pessoa pode usar a impressora, mas o enunciado a refutar começa com ter treinamento. Um contraexemplo precisa satisfazer essa condição inicial.', misconception: 'contraexemplo-com-antecedente-falso' },
          ],
          correct: 0,
          hint: 'Para refutar “se P, então Q”, procure P verdadeiro e Q falso.',
        },
        {
          prompt: 'Qual frase descreve exatamente todos os atendimentos em que o acesso é negado?',
          options: [
            { label: 'Falta assinatura, treinamento ou monitor.', feedback: 'Essa regra negaria o acesso a uma pessoa treinada e com termo assinado que esteja sem monitor.', misconception: 'nega-alternativas-uma-por-vez' },
            { label: 'Falta assinatura ou faltam tanto o treinamento quanto o monitor.', feedback: 'A regra falha se o termo estiver ausente ou se nenhuma alternativa entre parênteses estiver disponível.' },
            { label: 'Faltam assinatura, treinamento e monitor ao mesmo tempo.', feedback: 'Essa frase cobre apenas um caso. A assinatura ausente por si só já impede o acesso.', misconception: 'exige-falha-de-todas-as-condicoes' },
          ],
          correct: 1,
          hint: 'Separe a falha da condição obrigatória da falha do grupo de alternativas.',
        },
      ],
      transfer: {
        prompt: 'O sistema de um almoxarifado libera a retirada quando o atendimento está aberto e a pessoa apresenta protocolo válido ou autorização da chefia. No teste, com o atendimento fechado, houve liberação para uma pessoa com autorização e sem protocolo. Qual regra incorreta explica o resultado?',
        options: [
          { label: 'Aberto e (protocolo ou autorização).', feedback: 'Com atendimento fechado, a condição externa é falsa e essa regra negaria a retirada.', misconception: 'ignora-efeito-da-condicao-externa' },
          { label: 'Aberto e protocolo e autorização.', feedback: 'Essa regra é mais restritiva que a desejada. Sem atendimento aberto e sem protocolo, também negaria a retirada.', misconception: 'explica-liberacao-com-regra-mais-restritiva' },
          { label: '(Aberto e protocolo) ou autorização.', feedback: 'Nesse agrupamento, autorização por si só torna a regra inteira verdadeira, mesmo quando o atendimento está fechado.' },
        ],
        correct: 2,
        hint: 'Substitua “aberto” e “protocolo” por falso e “autorização” por verdadeiro em cada opção.',
      },
      recheck: {
        prompt: 'Um jardim liga a irrigação ao apertar o botão manual ou quando o solo está seco e não chove. O instalador colocou a exigência de ausência de chuva nas duas formas de ligar. Qual teste mostra a diferença entre as regras?',
        options: [
          { label: 'Solo seco, sem chuva e sem apertar o botão.', feedback: 'A irrigação liga pelas duas regras. O solo está seco e a exigência de ausência de chuva também é satisfeita.', misconception: 'teste-em-que-as-regras-concordam-ao-ligar' },
          { label: 'Solo seco, com chuva e com o botão apertado.', feedback: 'O botão deve ligar a irrigação mesmo com chuva. Na versão do instalador, a chuva bloqueia também o acionamento manual.' },
          { label: 'Solo úmido, com chuva e sem apertar o botão.', feedback: 'A irrigação fica desligada pelas duas regras. O botão não foi apertado e o solo úmido não aciona a irrigação automática.', misconception: 'teste-em-que-as-regras-concordam-ao-desligar' },
        ],
        correct: 1,
        hint: 'Procure um caso em que a exigência extra de ausência de chuva mude a decisão.',
      },
      card: {
        prompt: 'Que tipo de caso derruba uma afirmação “se P, então Q”?',
        answer: 'Um caso em que P é verdadeira e Q é falsa. Testar um caso em que P é falsa não refuta a implicação.',
      },
      project: {
        prompt: 'Uma escola empresta tablets quando há equipamento disponível e o aluno apresenta carteirinha ou confirmação na lista da turma. Especifique a regra e monte um roteiro de verificação.',
        criteria: [
          { title: 'Regra traduzida', evidence: 'Defina uma letra por condição e represente o agrupamento em uma expressão lógica.' },
          { title: 'Tabela de decisões', evidence: 'Liste as oito combinações das três condições e informe para cada uma se o empréstimo é liberado.' },
          { title: 'Contraexemplo relevante', evidence: 'Mostre uma combinação que satisfaça a frase “a carteirinha basta” mas seja negada pela regra da escola. Explique qual condição impede o empréstimo.' },
        ],
      },
    },
    {
      id: 'funcoes',
      title: 'Funções e tarifas por faixa',
      outcome: 'Interprete domínio e saída, aplique a faixa de uma tarifa e determine quando um valor cobrado identifica a entrada.',
      prerequisites: ['conjuntos', 'logica'],
      references: ['openstax-funcoes'],
      explanation: [
        'Uma gráfica aceita pedidos de até 60 cópias por vez. Para cada quantidade inteira permitida, a tabela de preços determina um único total. Assim, o total C(n) é uma função da quantidade n. O domínio inclui os inteiros de 0 a 60, considerando 0 como nenhum pedido, com custo zero.',
        'Para pedidos de pelo menos uma cópia, a gráfica cobra R$ 6,00 de preparação e R$ 0,50 por cópia até a vigésima. Cada cópia acima de 20 custa R$ 0,30. Para 1 ≤ n ≤ 20, use C(n) = 6 + 0,50n. Para 21 ≤ n ≤ 60, use C(n) = 6 + 0,50 × 20 + 0,30 × (n − 20).',
        'Uma faixa é uma condição sobre a entrada. Ao passar de 20 para 21 cópias, o preço das 20 primeiras continua igual. Só a cópia adicional entra na tarifa menor. Uma tabela com 0, 1, 20, 21 e 60 cópias ajuda a verificar a taxa de preparação, a transição de faixa e o limite de aceitação.',
        'A exigência de uma única saída vale para cada entrada. Duas entradas diferentes podem ter a mesma saída. Se um estacionamento cobra R$ 5,00 tanto por 10 quanto por 20 minutos, a tarifa ainda pode ser uma função do tempo. O valor de R$ 5,00, porém, não distingue essas duas durações.',
      ],
      example: {
        prompt: 'Uma associação pede 28 cópias. Quanto a gráfica cobra e por que a tarifa de R$ 0,30 aparece em apenas uma parte da conta?',
        steps: [
          'Confirme o domínio: 28 é inteiro, está entre 1 e 60 e fica acima de 20.',
          'Registre R$ 6,00 de preparação e R$ 10,00 pelas 20 primeiras cópias, pois 20 × 0,50 = 10.',
          'Calcule o excedente: 28 − 20 = 8 cópias, que somam 8 × 0,30 = R$ 2,40.',
          'Some as parcelas e obtenha R$ 18,40. Cobrar R$ 0,30 pelas 28 cópias daria R$ 14,40 com preparação e aplicaria a faixa excedente às primeiras 20.',
        ],
      },
      visual: {
        title: 'O caminho da quantidade até o preço',
        steps: [
          { label: 'Testar a quantidade', detail: 'Quantidades inteiras de 0 a 60 entram no modelo. A entrada 0 vai direto para a saída R$ 0,00.' },
          { label: 'Cobrar preparação e primeira faixa', detail: 'Para uma quantidade positiva, comece com R$ 6,00 e some R$ 0,50 por cópia, até a vigésima.' },
          { label: 'Acrescentar o excedente', detail: 'Se houver mais de 20 cópias, some R$ 0,30 apenas para as cópias que passaram do limite.' },
          { label: 'Exibir o total', detail: 'A entrada 20 chega a R$ 16,00. A entrada 21 segue pelo caminho do excedente e acrescenta R$ 0,30.' },
        ],
      },
      graph: {
        title: 'Explore o custo da gráfica. Compare os valores em 0, 20 e 21 cópias.',
        xLabel: 'Quantidade de cópias',
        yLabel: 'Custo em reais',
        values: Array.from({ length: 61 }, (_, copies) =>
          copies === 0 ? 0 : (600 + 50 * Math.min(copies, 20) + 30 * Math.max(0, copies - 20)) / 100),
      },
      diagnostic: {
        prompt: 'Quais entradas a função da gráfica aceita para um único pedido, considerando o caso de não pedir nada?',
        options: [
          { label: 'Qualquer número real entre 0 e 60.', feedback: 'A quantidade é uma contagem de cópias. Uma entrada como 12,5 não representa um pedido aceito.', misconception: 'dominio-continuo-para-contagem' },
          { label: 'Os números inteiros de 0 a 60, incluindo os limites.', feedback: 'Zero modela a ausência de pedido. De 1 a 60, cada inteiro representa uma quantidade aceita.' },
          { label: 'Qualquer inteiro a partir de zero.', feedback: 'A condição de até 60 cópias exclui, por exemplo, a entrada 61.', misconception: 'dominio-sem-limite-de-capacidade' },
        ],
        correct: 1,
        hint: 'Leve em conta tanto a unidade contada quanto a capacidade anunciada.',
      },
      practice: [
        {
          prompt: 'Qual é o custo de 21 cópias?',
          options: [
            { label: 'R$ 16,50.', feedback: 'Esse total cobra R$ 0,50 pela vigésima primeira cópia. Ela já pertence à faixa de R$ 0,30.', misconception: 'faixa-anterior-aplicada-ao-excedente' },
            { label: 'R$ 12,30.', feedback: 'Esse total aplica R$ 0,30 a todas as 21 cópias. A tarifa menor vale só para a cópia que ultrapassa 20.', misconception: 'desconto-retroativo-indevido' },
            { label: 'R$ 16,30.', feedback: 'O total é R$ 6,00 de preparação, R$ 10,00 pelas primeiras 20 cópias e R$ 0,30 pela última.' },
          ],
          correct: 2,
          hint: 'Parta do custo de 20 cópias e acrescente apenas o preço da próxima.',
        },
        {
          prompt: 'Um recibo de um único pedido mostra R$ 10,00. Todos os preços de pedidos com 21 ou mais cópias passam de R$ 16,00. Quantas cópias foram pedidas?',
          options: [
            { label: '8 cópias.', feedback: 'Desconte R$ 6,00 de preparação. Os R$ 4,00 restantes correspondem a 8 cópias de R$ 0,50.' },
            { label: '20 cópias.', feedback: 'Dividir R$ 10,00 por R$ 0,50 ignora a preparação. Um pedido de 20 cópias custa R$ 16,00.', misconception: 'inversao-ignora-parcela-fixa' },
            { label: '4 cópias.', feedback: 'Depois da preparação restam R$ 4,00, que é um custo. Para obter a quantidade, divida esse valor por R$ 0,50 por cópia.', misconception: 'valor-residual-confundido-com-quantidade' },
          ],
          correct: 0,
          hint: 'Encontre primeiro a faixa aplicável e depois o valor cobrado pelas cópias.',
        },
      ],
      transfer: {
        prompt: 'Um guarda-volumes cobra R$ 4,00 por hora inteira registrada, limitado a R$ 20,00 por dia. São permitidas de 1 a 8 horas inteiras. Um recibo de R$ 20,00 basta para descobrir o número de horas?',
        options: [
          { label: 'Sim, foram exatamente 5 horas.', feedback: 'Cinco horas atingem o teto. As durações permitidas acima de 5 também geram R$ 20,00.', misconception: 'ignora-teto-na-inversao' },
          { label: 'Não. Qualquer duração inteira de 5 a 8 horas gera esse valor.', feedback: 'A tarifa chega a R$ 20,00 em 5 horas e permanece nesse valor até o fim do domínio.' },
          { label: 'Não. Qualquer duração inteira de 1 a 8 horas pode gerar esse valor.', feedback: 'Até 4 horas, o custo é R$ 4,00 por hora e fica abaixo de R$ 20,00.', misconception: 'teto-aplicado-antes-do-limite' },
        ],
        correct: 1,
        hint: 'Compare o preço de 4, 5 e 6 horas e observe o que ocorre quando o teto é atingido.',
      },
      recheck: {
        prompt: 'Um barco aceita volumes de 1 a 10 kg, com pesos inteiros. O transporte de cada volume custa R$ 12,00 de 1 a 5 kg e R$ 18,00 de 6 a 10 kg. Em uma conferência, qual par de volumes tem o mesmo preço apesar da diferença de peso?',
        options: [
          { label: '6 kg e 9 kg.', feedback: 'Os dois pesos estão na faixa de 6 a 10 kg. Cada volume custa R$ 18,00.' },
          { label: '5 kg e 6 kg.', feedback: 'Um quilo separa os pesos, mas eles estão em faixas diferentes. Os preços são R$ 12,00 e R$ 18,00.', misconception: 'pesos-vizinhos-atravessam-faixa-com-mesmo-preco' },
          { label: '8 kg e 11 kg.', feedback: 'O barco aceita 8 kg por R$ 18,00. Um volume de 11 kg fica fora do domínio e não recebe preço.', misconception: 'tarifa-estendida-fora-do-dominio' },
        ],
        correct: 0,
        hint: 'Verifique primeiro se o peso é aceito, depois descubra a faixa de cada volume.',
      },
      card: {
        prompt: 'Uma função pode dar a mesma saída para duas entradas? O que isso implica ao tentar recuperar a entrada?',
        answer: 'Pode. Para cada entrada existe uma única saída, mas uma saída compartilhada não permite escolher entre as entradas que a geraram.',
      },
      project: {
        prompt: 'Modele o preço de um aluguel de ferramentas em períodos inteiros de 1 a 6 horas. A primeira hora custa R$ 12,00, cada hora extra custa R$ 5,00 e há um teto de R$ 27,00. Explique o que o recibo permite descobrir.',
        criteria: [
          { title: 'Domínio e regra', evidence: 'Indique as entradas aceitas e escreva uma regra em reais que aplique a primeira hora, as horas extras e o teto.' },
          { title: 'Tabela conferida', evidence: 'Calcule os seis preços e destaque a primeira duração que atinge o teto.' },
          { title: 'Leitura do recibo', evidence: 'Dê um preço que permita recuperar uma única duração e outro que corresponda a mais de uma duração.' },
        ],
      },
    },
    {
      id: 'resolucao-de-problemas',
      title: 'Resolução de problemas com restrições',
      outcome: 'Modele uma decisão com quantidades inteiras, separe as opções viáveis e justifique qual tem o menor custo.',
      prerequisites: ['conjuntos', 'logica', 'funcoes'],
      references: ['openstax-problemas', 'matematica-discreta-levin'],
      explanation: [
        'Uma escola precisa de transporte para uma visita. A empresa oferece vans de 16 lugares por R$ 180,00 e micro-ônibus de 28 lugares por R$ 270,00. Cada veículo fará uma única viagem no mesmo horário. Antes de comparar preços, confirme a quantidade mínima de lugares e o máximo de veículos disponíveis.',
        'Use v para o número de vans e m para o número de micro-ônibus. As quantidades são inteiros não negativos. Para levar 60 pessoas com até três veículos, os pares precisam satisfazer v + m ≤ 3 e 16v + 28m ≥ 60. Entre os pares que atendem às duas condições, procure o menor valor da função de custo 180v + 270m.',
        'Uma opção é ótima quando atende a todas as restrições e nenhuma outra opção viável custa menos. Como o limite é pequeno, organize a busca pelo número de veículos. Até dois veículos oferecem no máximo 56 lugares, então só é preciso estudar as combinações com três. Uma solução de custo baixo, como três vans, é um contraexemplo à estratégia de escolher sempre o veículo mais barato: economiza dinheiro, mas deixa 12 pessoas sem lugar.',
        'Volte ao enunciado antes de tomar a decisão. A capacidade pode superar a demanda, pois lugares ociosos são permitidos neste caso. Se o limite de veículos cair para dois, o problema fica sem solução com essa frota e uma única viagem. Ajustar a conta como se mais viagens fossem possíveis mudaria uma condição do problema.',
      ],
      example: {
        prompt: 'A escola leva 60 pessoas e pode contratar até três veículos. Qual composição atende a todos pelo menor custo?',
        steps: [
          'Com um ou dois veículos, o maior total possível é 2 × 28 = 56 lugares. Logo, é necessário contratar três.',
          'Com três veículos, teste 0, 1, 2 ou 3 micro-ônibus e complete a frota com vans. As capacidades são, respectivamente, 48, 60, 72 e 84 lugares.',
          'Descarte a combinação de 48 lugares. Os custos das três combinações viáveis são R$ 630,00, R$ 720,00 e R$ 810,00, na mesma ordem.',
          'Escolha duas vans e um micro-ônibus. Essa combinação oferece exatamente 60 lugares e seu custo é o menor entre todas as opções viáveis.',
        ],
      },
      visual: {
        title: 'Da lista de combinações à escolha de transporte',
        steps: [
          { label: 'Limitar a busca', detail: 'O máximo de três veículos define os pares possíveis. Dois veículos, mesmo os de maior capacidade, não chegam a 60 lugares.' },
          { label: 'Filtrar por capacidade', detail: 'Entre as quatro combinações de três veículos, 48 lugares fica de fora. Restam as de 60, 72 e 84.' },
          { label: 'Comparar custos', detail: 'As três candidatas custam R$ 630,00, R$ 720,00 e R$ 810,00.' },
          { label: 'Conferir a escolha', detail: 'A frota de R$ 630,00 tem 60 lugares e usa três veículos. As duas restrições estão satisfeitas.' },
        ],
      },
      diagnostic: {
        prompt: 'Para transportar 60 pessoas, uma equipe considera três vans de 16 lugares por R$ 180,00 cada. Qual é a avaliação dessa proposta?',
        options: [
          { label: 'É viável porque usa o máximo permitido de veículos.', feedback: 'Usar três veículos atende ao limite, mas não garante lugares suficientes. Três vans oferecem 48.', misconception: 'uma-restricao-basta-para-viabilidade' },
          { label: 'É a melhor proposta porque custa só R$ 540,00.', feedback: 'O preço só deve competir entre opções viáveis. Nessa frota, 12 pessoas ficariam sem lugar.', misconception: 'minimo-de-custo-sem-restricao' },
          { label: 'É inviável porque oferece apenas 48 lugares.', feedback: 'A capacidade é 3 × 16 = 48. A exigência é de pelo menos 60 lugares.' },
        ],
        correct: 2,
        hint: 'Teste as duas restrições antes de considerar o preço.',
      },
      practice: [
        {
          prompt: 'A demanda cai para 50 pessoas e, para essa data, o limite é de dois veículos. Qual frota pode ser contratada?',
          options: [
            { label: 'Dois micro-ônibus.', feedback: 'A frota oferece 56 lugares. Uma van com um micro-ônibus somaria apenas 44, e dois veículos menores oferecem ainda menos.' },
            { label: 'Um micro-ônibus e uma van.', feedback: 'A soma 28 + 16 dá 44 lugares. Há seis pessoas a mais do que a capacidade.', misconception: 'subestima-demanda-ao-somar-capacidade' },
            { label: 'Nenhuma, porque não há combinação que ofereça exatamente 50 lugares.', feedback: 'A regra pede pelo menos 50 lugares. A combinação com 56 é viável.', misconception: 'restricao-minima-tratada-como-igualdade' },
          ],
          correct: 0,
          hint: 'Interprete “pelo menos” e compare 50 com a capacidade de cada par.',
        },
        {
          prompt: 'Para 60 pessoas e até três veículos, uma equipe mostrou que duas vans e um micro-ônibus atendem por R$ 630,00. Que verificação falta para justificar o menor custo?',
          options: [
            { label: 'Confirmar que cada assento desse plano será ocupado.', feedback: 'Ocupação completa mostra que a capacidade coincide com a demanda. Outros planos com assentos sobrando poderiam ter custo menor.', misconception: 'lotacao-exata-garante-otimo' },
            { label: 'Verificar se existe alguma combinação viável que custe menos.', feedback: 'É preciso cobrir as demais possibilidades. Um limite de capacidade elimina os casos com até dois veículos; depois, compare as opções viáveis com três.' },
            { label: 'Comparar o custo do plano com o de três vans, a opção mais barata de três veículos.', feedback: 'Três vans não comportam o grupo. Uma comparação com essa única opção não cobre as demais combinações viáveis.', misconception: 'comparacao-com-inviavel-como-prova' },
          ],
          correct: 1,
          hint: 'Pense na diferença entre encontrar uma opção que funciona e provar que ela é a mais barata.',
        },
      ],
      transfer: {
        prompt: 'Uma equipe de horta precisa transportar pelo menos 135 litros de água em até três reservatórios cheios. Há reservatórios de 45 L por R$ 34,00 e de 70 L por R$ 50,00. Qual compra atende ao objetivo pelo menor custo?',
        options: [
          { label: 'Três de 45 L, por R$ 102,00.', feedback: 'Essa opção atinge 135 L, mas dois reservatórios de 70 L custam R$ 2,00 a menos e também atendem à demanda.', misconception: 'capacidade-exata-priorizada-sobre-custo' },
          { label: 'Um de 70 L e um de 45 L, por R$ 84,00.', feedback: 'O total é de apenas 115 L. A opção é barata, mas deixa faltar 20 L.', misconception: 'preco-priorizado-sobre-viabilidade' },
          { label: 'Dois de 70 L, por R$ 100,00.', feedback: 'Com dois reservatórios, só esse par chega a 135 L, pois 70 + 45 = 115. Toda compra de três custa pelo menos R$ 102,00, e um único reservatório é insuficiente.' },
        ],
        correct: 2,
        hint: 'Compare a capacidade dos pares e o menor preço possível de uma compra com três reservatórios.',
      },
      recheck: {
        prompt: 'Uma equipe tem R$ 90,00 e espaço para até três baterias. Uma bateria pequena armazena 4 unidades de energia e custa R$ 25,00. Uma grande armazena 7 unidades e custa R$ 40,00. Qual compra oferece a maior capacidade total dentro do orçamento e do espaço?',
        options: [
          { label: 'Duas grandes, com 14 unidades.', feedback: 'Duas grandes cabem no orçamento por R$ 80,00. Uma grande e duas pequenas custam R$ 90,00 e armazenam uma unidade a mais.', misconception: 'maiores-itens-garantem-maior-total' },
          { label: 'Uma grande e duas pequenas, com 15 unidades.', feedback: 'As três custam R$ 90,00. Com até duas baterias o máximo é 14 unidades, e três com pelo menos duas grandes custam R$ 105,00 ou mais.' },
          { label: 'Duas grandes e uma pequena, com 18 unidades.', feedback: 'As três cabem no espaço, mas custam R$ 105,00 e ultrapassam o orçamento em R$ 15,00.', misconception: 'capacidade-maximizada-sem-orcamento' },
        ],
        correct: 1,
        hint: 'Compare a maior capacidade com duas baterias e as combinações de três que cabem no orçamento.',
      },
      card: {
        prompt: 'O que é preciso demonstrar para afirmar que uma solução tem custo mínimo?',
        answer: 'A solução satisfaz todas as restrições e nenhuma outra combinação viável custa menos. Uma lista completa ou limites bem justificados podem sustentar a comparação.',
      },
      project: {
        prompt: 'Organize as mesas para 34 pessoas em uma atividade comunitária. O local comporta até cinco mesas. As mesas de 6 lugares custam R$ 30,00 para alugar e as de 10 lugares, R$ 55,00. Encontre a opção de menor custo e reavalie se o local passar a comportar apenas três mesas.',
        criteria: [
          { title: 'Modelo em duas variáveis', evidence: 'Defina as quantidades inteiras, escreva o limite de mesas e a capacidade mínima e registre como calcular o custo.' },
          { title: 'Comparação completa', evidence: 'Mostre as combinações viáveis com até cinco mesas ou justifique os descartes por capacidade ou custo. Identifique a opção mais barata e o número de lugares.' },
          { title: 'Mudança testada', evidence: 'Calcule a maior capacidade possível com três mesas e explique a consequência para as 34 pessoas.' },
        ],
      },
    },
  ],
};

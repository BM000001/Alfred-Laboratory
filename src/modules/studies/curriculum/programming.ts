import type { Curriculum } from './contract';

export const programming: Curriculum = {
  format: 'alfred.curriculum',
  version: 1,
  id: 'programming',
  revision: 1,
  title: 'Fundamentos de programação',
  description: 'Modele objetos em Python, conecte partes de um sistema, percorra árvores e escolha estruturas de dados para operações do dia a dia.',
  license: 'CC-BY-4.0',
  references: [
    {
      id: 'tutorial-python-classes',
      title: 'Documentação oficial do Python — Classes',
      url: 'https://docs.python.org/pt-br/3/tutorial/classes.html',
    },
    {
      id: 'especificacao-uml',
      title: 'Object Management Group — Especificação UML 2.5.1, associações compostas',
      url: 'https://www.omg.org/spec/UML/2.5.1/PDF',
    },
    {
      id: 'dicionario-nist',
      title: 'NIST — Dictionary of Algorithms and Data Structures, verbete sobre recursão',
      url: 'https://xlinux.nist.gov/dads/HTML/recursion.html',
    },
    {
      id: 'tutorial-python-colecoes',
      title: 'Documentação oficial do Python — Estruturas de dados',
      url: 'https://docs.python.org/pt-br/3/tutorial/datastructures.html',
    },
    {
      id: 'biblioteca-python-colecoes',
      title: 'Documentação oficial do Python — Contêineres especializados, incluindo deque',
      url: 'https://docs.python.org/pt-br/3/library/collections.html#collections.deque',
    },
  ],
  units: [
    {
      id: 'objetos-e-classes',
      title: 'Objetos e classes',
      outcome: 'Crie instâncias com estado próprio e explique como um método consulta ou altera o estado da instância que o chamou.',
      prerequisites: [],
      references: ['tutorial-python-classes'],
      explanation: [
        'Em uma oficina de bicicletas, cada ordem de serviço tem um código e um estado. Uma classe OrdemServico concentra o que essas ordens têm em comum: os atributos que o programa precisa guardar e as operações que pode oferecer, como concluir uma ordem.',
        'Ao instanciar a classe, o Python chama __init__ para inicializar o novo objeto. Se o método atribui self.codigo = codigo e self.concluida = False, cada ordem recebe seus próprios atributos de instância. Em ordem.concluir(), o Python passa ordem como self; o método pode fazer self.concluida = True.',
        'Duas instâncias criadas separadamente podem ter os mesmos valores iniciais e continuar sendo objetos distintos. Em contrapartida, se b = a, os dois nomes passam a apontar para o mesmo objeto. Alterar esse objeto por a aparece também quando você o consulta por b.',
        'Outro caso de compartilhamento surge quando uma lista é criada no corpo da classe. Se duas instâncias usam essa mesma lista para guardar observações, uma pode ver as observações da outra. Para dar uma lista própria a cada ordem, atribua self.observacoes = [] em __init__.',
      ],
      example: {
        prompt: 'A oficina cria a = OrdemServico("B12") e b = OrdemServico("B13"). Depois executa a.concluir(). Quais estados aparecem no painel?',
        steps: [
          'A primeira chamada inicializa a ordem B12 com concluida igual a False.',
          'A segunda chamada cria outro objeto e inicializa B13 também com concluida igual a False.',
          'Na chamada a.concluir(), self é a ordem B12. A atribuição self.concluida = True muda o estado dessa ordem.',
          'O painel mostra B12 concluída e B13 aberta. Se o segundo nome tivesse sido definido por b = a, os dois nomes mostrariam B12 concluída.',
        ],
      },
      visual: {
        title: 'Da classe à mudança em uma ordem',
        steps: [
          { label: 'Classe', detail: 'OrdemServico define como inicializar a ordem e o que o método concluir faz.' },
          { label: 'Duas instâncias', detail: 'As chamadas com B12 e B13 criam objetos distintos. Cada objeto guarda o próprio estado inicial.' },
          { label: 'Chamada em B12', detail: 'Em a.concluir(), o nome a determina qual objeto o método recebe como self.' },
          { label: 'Painel atualizado', detail: 'O método atualiza B12. A consulta ao objeto B13 ainda retorna o estado inicial.' },
        ],
      },
      diagnostic: {
        prompt: 'Um aplicativo da oficina precisa acompanhar cinco ordens com a mesma regra para concluir o serviço. Como representá-las?',
        options: [
          { label: 'Criar uma classe diferente para cada código.', feedback: 'O código é um valor que muda entre ordens. A regra de conclusão pode ser definida uma única vez na classe.', misconception: 'classe-por-registro' },
          { label: 'Criar cinco instâncias de OrdemServico, uma para cada ordem.', feedback: 'As instâncias usam a mesma regra de conclusão e guardam o estado de cada ordem separadamente.' },
          { label: 'Criar uma instância e dar cinco nomes a ela.', feedback: 'Os cinco nomes apontariam para o mesmo objeto. Uma mudança feita por qualquer nome apareceria em todos.', misconception: 'nomes-como-instancias' },
        ],
        correct: 1,
        hint: 'Separe a regra que se repete do estado que pode variar a cada atendimento.',
      },
      practice: [
        {
          prompt: 'Dois técnicos criam ordens com o mesmo código usando duas chamadas a OrdemServico("B20"). O que acontece no Python?',
          options: [
            { label: 'É criado um objeto por chamada, mesmo com códigos iguais.', feedback: 'Nesse modelo, cada chamada comum à classe cria uma instância. A unicidade do código exigiria uma regra adicional.' },
            { label: 'A segunda chamada reaproveita automaticamente a primeira ordem.', feedback: 'O Python não usa o valor de codigo para localizar uma instância já criada.', misconception: 'codigo-reaproveita-instancia' },
            { label: 'A segunda chamada altera o código da primeira ordem.', feedback: '__init__ recebe a nova ordem como self. As atribuições feitas nele se aplicam a esse objeto.', misconception: 'inicializacao-sobrescreve-outra-ordem' },
          ],
          correct: 0,
          hint: 'Siga o objeto recebido como self em cada chamada a __init__.',
        },
        {
          prompt: 'A classe tem a linha observacoes = [] no corpo da classe. Qual mudança dá a cada ordem sua própria lista?',
          options: [
            { label: 'Renomear observacoes para notas dentro da classe.', feedback: 'A troca de nome mantém uma única lista definida no corpo da classe.', misconception: 'nome-controla-compartilhamento' },
            { label: 'Em __init__, fazer self.observacoes = OrdemServico.observacoes.', feedback: 'Essa atribuição coloca em cada instância uma referência à mesma lista da classe.', misconception: 'atribuicao-copia-lista' },
            { label: 'Em __init__, fazer self.observacoes = [].', feedback: 'A expressão [] cria uma lista nova a cada inicialização, e self guarda a referência na instância.' },
          ],
          correct: 2,
          hint: 'Identifique qual opção cria uma lista nova a cada inicialização.',
        },
      ],
      transfer: {
        prompt: 'No controle de ferramentas, cada Empréstimo começa com devolvido = False. Uma recepcionista faz atual = Emprestimo("F3"), recibo = atual e depois atual.registrar_devolucao(), que define self.devolvido = True. Para preservar o estado anterior em recibo, qual ação serve?',
        options: [
          { label: 'Consultar recibo.devolvido, pois recibo foi atribuído antes da devolução.', feedback: 'A ordem das atribuições não cria uma cópia. Recibo e atual ainda apontam para o mesmo empréstimo.', misconception: 'referencia-congela-estado' },
          { label: 'Registrar o valor de atual.devolvido no recibo antes de chamar registrar_devolucao.', feedback: 'O recibo registra False como informação daquele momento. A operação posterior muda o atributo do empréstimo para True.' },
          { label: 'Criar outro nome para recibo após a devolução.', feedback: 'Dar mais um nome ao mesmo objeto continua exibindo o estado atual e não recupera o valor anterior.', misconception: 'nome-recupera-estado' },
        ],
        correct: 1,
        hint: 'O recibo precisa registrar o valor anterior ou acompanhar o objeto à medida que ele muda?',
      },
      recheck: {
        prompt: 'Em um jogo, cada chamada a Jogador() cria um objeto com pontos = 0. O jogo executa titular = Jogador(), painel = titular e titular = Jogador(), nessa ordem. Depois, titular.marcar() soma 1 a self.pontos. Quais valores aparecem em painel.pontos e titular.pontos, respectivamente?',
        options: [
          { label: '0 e 1.', feedback: 'Painel ainda aponta para o primeiro jogador. Marcar altera apenas o segundo, que agora está em titular.' },
          { label: '1 e 1.', feedback: 'Os nomes apontavam para o mesmo objeto antes da segunda criação. A nova atribuição a titular deixou painel ligado ao primeiro jogador.', misconception: 'reatribuicao-propaga-para-outro-nome' },
          { label: '1 e 0.', feedback: 'Na hora de chamar marcar, titular já aponta para o segundo jogador. É esse objeto que o método recebe como self.', misconception: 'metodo-usa-instancia-anterior' },
        ],
        correct: 0,
        hint: 'Acompanhe para qual jogador cada nome aponta depois da segunda chamada a Jogador().',
      },
      card: {
        prompt: 'O que self representa em um método de instância e o que acontece em b = a?',
        answer: 'self é a instância que recebeu a chamada. Em b = a, b passa a referenciar o mesmo objeto que a.',
      },
      project: {
        prompt: 'Modele uma reserva de equipamento com uma classe Reserva. Registre o equipamento, o estado de retirada e as observações da reserva. Demonstre o modelo com duas reservas fictícias.',
        criteria: [
          { title: 'Inicialização', evidence: 'Mostre a criação de duas instâncias com códigos diferentes, ambas inicialmente aguardando retirada.' },
          { title: 'Mudança localizada', evidence: 'Registre a retirada em apenas uma reserva e mostre o estado das duas após a operação.' },
          { title: 'Lista por reserva', evidence: 'Acrescente uma observação à primeira reserva e mostre que a lista da segunda continua vazia.' },
        ],
      },
    },
    {
      id: 'relacionamentos-e-composicao',
      title: 'Relacionamentos e composição',
      outcome: 'Modele partes de um pedido e referências a um cadastro compartilhado de acordo com as regras de cada registro.',
      prerequisites: ['objetos-e-classes'],
      references: ['tutorial-python-classes', 'especificacao-uml'],
      explanation: [
        'Uma papelaria registra cada compra em um Pedido. O pedido contém linhas, e cada LinhaPedido guarda o código do produto, a quantidade e o preço unitário cobrado. Essa relação é uma composição no domínio: a linha registra parte daquele pedido e pertence a ele.',
        'Um produto do catálogo pode aparecer em muitos pedidos. A linha pode se associar a esse cadastro pelo código e guardar o preço cobrado no momento da compra. Quando a papelaria reajusta o catálogo, pedidos anteriores continuam exibindo o valor que foi combinado.',
        'Separe esses papéis antes de escolher os atributos. Se a linha buscar o preço atual do catálogo toda vez que o subtotal for calculado, um reajuste reescreve o total de uma compra antiga. Da mesma forma, a existência de uma referência em Python, por si só, não determina quem é dono de um registro: o modelo e suas operações precisam expressar essa regra.',
        'Reaproveitar atributos também não basta para justificar herança. Uma linha tem dados sobre um produto, mas não funciona como um item do catálogo: tem quantidade comprada e preço histórico. O pedido soma subtotais de linhas, enquanto o catálogo pode viver e mudar independentemente.',
      ],
      example: {
        prompt: 'Um pedido registra dois cadernos a R$ 12,00 cada e uma caneta a R$ 4,50. No dia seguinte, o caderno passa a custar R$ 15,00. Calcule o total antigo em centavos.',
        steps: [
          'Crie duas linhas para o pedido. A do caderno guarda quantidade 2 e preço unitário 1.200; a da caneta guarda quantidade 1 e preço unitário 450.',
          'Multiplique quantidade por preço unitário em cada linha. Os subtotais são 2.400 e 450 centavos.',
          'O pedido soma 2.400 + 450 e retorna 2.850 centavos, ou R$ 28,50.',
          'O reajuste muda o cadastro do caderno para 1.500 centavos. Se o pedido usasse esse preço ao recalcular o total, retornaria 3.450 centavos, um valor que não corresponde à compra.',
        ],
      },
      visual: {
        title: 'Como o preço do catálogo vira um registro de compra',
        steps: [
          { label: 'Consultar o produto', detail: 'O sistema usa o código do caderno para encontrar o preço em vigor no momento da compra.' },
          { label: 'Criar a linha', detail: 'O pedido recebe uma linha que guarda o código, a quantidade e o preço unitário cobrado.' },
          { label: 'Calcular o total', detail: 'Cada linha fornece seu subtotal a partir dos dados guardados. O pedido soma os subtotais.' },
          { label: 'Reajustar o catálogo', detail: 'O preço atualizado fica disponível para novas compras. O cálculo do pedido antigo segue usando a própria linha.' },
        ],
      },
      diagnostic: {
        prompt: 'Dois pedidos da papelaria incluem a mesma caneta, com quantidades diferentes. O que deve ser identificado pelo mesmo código nos dois?',
        options: [
          { label: 'A linha do pedido e sua quantidade.', feedback: 'As quantidades fazem parte de compras distintas. Cada pedido precisa da própria linha.', misconception: 'linha-compartilhada-entre-pedidos' },
          { label: 'O próprio pedido, pois foi comprado o mesmo item.', feedback: 'Cada compra é um pedido distinto, mesmo quando vários pedidos incluem um mesmo produto.', misconception: 'produto-identifica-pedido' },
          { label: 'O produto do catálogo, com uma linha própria em cada pedido.', feedback: 'O código identifica a caneta no catálogo. Cada linha registra os dados da sua compra.' },
        ],
        correct: 2,
        hint: 'Compare os dados comuns do catálogo com a quantidade específica de cada compra.',
      },
      practice: [
        {
          prompt: 'O pedido P17 tem três pastas a 600 centavos cada e dois clipes a 50 centavos cada. Depois, a pasta sobe para 700 centavos no catálogo. Qual total P17 deve exibir?',
          options: [
            { label: '1.900 centavos.', feedback: 'As linhas registram 3 × 600 e 2 × 50. A soma histórica é 1.900 centavos.' },
            { label: '2.200 centavos.', feedback: 'Esse é o resultado ao usar 700 centavos por pasta. Para P17, vale o preço de 600 registrado na compra.', misconception: 'consulta-preco-ao-exibir' },
            { label: '650 centavos.', feedback: 'Esse valor soma os dois preços unitários. Cada linha precisa multiplicar seu preço pela quantidade.', misconception: 'subtotal-ignora-quantidade' },
          ],
          correct: 0,
          hint: 'Use quantidade × preço da linha antes de somar.',
        },
        {
          prompt: 'Enquanto o pedido P18 está em rascunho, a atendente remove uma linha inserida por engano. Um pedido anterior inclui o mesmo produto. Qual efeito é coerente com o modelo?',
          options: [
            { label: 'Remover também a linha do pedido anterior.', feedback: 'A linha anterior pertence a outro pedido. O código de produto em comum não une as duas linhas.', misconception: 'remocao-propaga-por-produto' },
            { label: 'Remover a linha apenas de P18 e recalcular o total dele.', feedback: 'A operação altera a composição de P18. O produto e a outra compra continuam disponíveis.' },
            { label: 'Excluir o cadastro do produto para acompanhar a remoção da linha.', feedback: 'O cadastro tem uso próprio e pode aparecer em outras compras. Remover uma linha do rascunho não é excluir um produto.', misconception: 'composicao-inclui-catalogo' },
          ],
          correct: 1,
          hint: 'Descubra qual registro pertence exclusivamente ao rascunho.',
        },
      ],
      transfer: {
        prompt: 'Uma biblioteca grava recibos de empréstimo. Cada recibo lista os exemplares retirados e a data de devolução combinada para cada um. A biblioteca pode alterar o prazo padrão sem mudar os recibos emitidos. Que modelo atende à regra?',
        options: [
          { label: 'Cada recibo calcula as datas consultando sempre o prazo padrão atual.', feedback: 'Se o padrão mudar, esse cálculo pode produzir uma data diferente para um recibo já emitido.', misconception: 'prazo-historico-recalculado' },
          { label: 'Cada exemplar guarda uma única data de devolução consultada por todos os recibos.', feedback: 'O mesmo exemplar pode participar de empréstimos sucessivos. Uma nova data no exemplar substituiria a informação que o recibo anterior precisa preservar.', misconception: 'prazo-como-atributo-do-exemplar' },
          { label: 'Cada recibo tem linhas próprias com o identificador do exemplar e a data combinada.', feedback: 'A linha registra a regra aplicada naquele empréstimo. O identificador continua ligando o recibo ao exemplar do acervo.' },
        ],
        correct: 2,
        hint: 'Pense em onde guardar um dado que muda a cada empréstimo, mesmo para o mesmo exemplar.',
      },
      recheck: {
        prompt: 'Em um festival, Joana opera o som em um espetáculo e coordena a montagem em outro. A produção troca a função dela apenas no primeiro espetáculo. Se esse espetáculo for cancelado, sua escala deve ser descartada e Joana deve continuar disponível para outros espetáculos. Como organizar os registros?',
        options: [
          { label: 'Guardar a função no cadastro de Joana e fazer os dois espetáculos consultarem esse campo.', feedback: 'Um campo no cadastro de Joana seria comum aos dois espetáculos. Ao atualizar o primeiro, o segundo passaria a mostrar a mesma função.', misconception: 'funcao-especifica-em-cadastro-compartilhado' },
          { label: 'Dar a cada espetáculo uma escala própria, com o código de Joana e a função dela naquele espetáculo.', feedback: 'A escala pertence ao espetáculo e guarda a função local. O código aponta para o cadastro de Joana, que tem uso independente.' },
          { label: 'Dar a cada espetáculo uma escala própria e incluir o cadastro de Joana entre os registros excluídos ao cancelar.', feedback: 'O cancelamento encerra a escala daquele espetáculo. Excluir o cadastro deixaria a escala do outro espetáculo sem a referência a Joana.', misconception: 'cadastro-compartilhado-como-parte-da-escala' },
        ],
        correct: 1,
        hint: 'Identifique qual registro pertence a um espetáculo e qual tem uso em vários.',
      },
      card: {
        prompt: 'Por que a linha pertence ao pedido, enquanto o produto pertence ao catálogo?',
        answer: 'A linha registra quantidade e preço de uma compra específica. O produto tem cadastro independente e pode ser referenciado por muitas linhas.',
      },
      project: {
        prompt: 'Modele um orçamento de manutenção com linhas de peças e um catálogo de preços. Mostre o comportamento de dois orçamentos que usam a mesma peça antes e depois de um reajuste.',
        criteria: [
          { title: 'Relações identificadas', evidence: 'Mostre duas linhas pertencentes a orçamentos diferentes e vinculadas ao mesmo código de peça.' },
          { title: 'Valor registrado', evidence: 'Apresente a conta em centavos para cada orçamento e demonstre que um orçamento já emitido conserva seu total após o reajuste.' },
          { title: 'Remoção localizada', evidence: 'Remova uma linha de um orçamento em rascunho e mostre que o catálogo e o orçamento emitido preservam seus registros.' },
        ],
      },
    },
    {
      id: 'recursao-em-arvores',
      title: 'Recursão em árvores',
      outcome: 'Some os tamanhos de arquivos em uma árvore de pastas e justifique por que cada chamada recursiva termina.',
      prerequisites: ['relacionamentos-e-composicao'],
      references: ['dicionario-nist', 'tutorial-python-classes'],
      explanation: [
        'Para estimar o tamanho de uma cópia de documentos, considere uma árvore de nós. Cada arquivo tem um tamanho em bytes. Cada pasta tem uma coleção de filhos, que podem ser arquivos ou outras pastas. Conte apenas os tamanhos dos arquivos e suponha que a árvore é finita e que cada filho tem um único pai.',
        'Na função tamanho(no), um arquivo devolve seu tamanho na hora. Uma pasta devolve a soma de tamanho(filho) para cada filho. Em Python, sum devolve zero para uma sequência vazia, então a pasta vazia também termina imediatamente. Cada chamada percorre uma subárvore própria do nó anterior.',
        'Uma chamada em uma pasta fica pendente enquanto espera os resultados dos filhos. Quando um filho retorna, seu valor entra na soma da pasta. Se a função chamar tamanho(no) com o mesmo nó ao processar uma pasta, a entrada não diminui e os casos que encerram o cálculo ficam fora de alcance.',
        'Um atalho que aponta para uma pasta ancestral muda a situação. Segui-lo como filho fecha um ciclo e pode causar recursão sem término lógico. Para esta estimativa, exclua atalhos da travessia. Mesmo uma árvore sem ciclos pode exceder o limite de recursão do Python se for profunda demais; nesse caso, uma pilha explícita permite percorrê-la sem empilhar chamadas da função.',
      ],
      example: {
        prompt: 'A pasta Relatórios contém notas.txt (120 bytes), a pasta Fotos (com capa.png, de 480 bytes) e uma pasta vazia chamada Rascunhos. Quanto o modelo conta?',
        steps: [
          'tamanho(Relatórios) pede o tamanho de cada filho. notas.txt devolve 120.',
          'tamanho(Fotos) pede o tamanho de capa.png. O arquivo devolve 480; Fotos devolve a soma 480 ao chamador.',
          'tamanho(Rascunhos) soma zero parcelas e devolve 0.',
          'Relatórios soma os três retornos: 120 + 480 + 0 = 600 bytes.',
        ],
      },
      visual: {
        title: 'O caminho das chamadas e a volta dos resultados',
        steps: [
          { label: 'Abrir Relatórios', detail: 'A chamada fica pendente até obter os valores dos três filhos.' },
          { label: 'Descer até capa.png', detail: 'Para resolver Fotos, tamanho chama a mesma função com um dos filhos de Fotos.' },
          { label: 'Voltar para Fotos', detail: 'capa.png devolve 480. Como Fotos tem um único filho, ela devolve 480 a Relatórios.' },
          { label: 'Fechar a raiz', detail: 'Relatórios combina o retorno de Fotos com 120 de notas.txt e 0 de Rascunhos. O resultado final é 600.' },
        ],
      },
      diagnostic: {
        prompt: 'A pasta Documentos tem um arquivo direto e uma subpasta com mais arquivos. Quais itens devem contribuir para o tamanho de Documentos neste modelo?',
        options: [
          { label: 'Só o arquivo que aparece diretamente em Documentos.', feedback: 'Os arquivos da subpasta também fazem parte da cópia de Documentos.', misconception: 'soma-apenas-filhos-diretos' },
          { label: 'O arquivo direto e cada arquivo descendente, uma vez.', feedback: 'A soma inclui tanto os arquivos diretos quanto os encontrados ao abrir as subpastas.' },
          { label: 'Cada arquivo descendente e uma segunda parcela de tamanho para cada pasta.', feedback: 'A soma de uma pasta já representa os arquivos que ela contém. Neste modelo, a pasta não acrescenta um tamanho próprio.', misconception: 'soma-duplicada-por-pasta' },
        ],
        correct: 1,
        hint: 'Uma pasta representa o total da parte da árvore abaixo dela.',
      },
      practice: [
        {
          prompt: 'No cálculo do tamanho, qual deve ser o resultado para uma pasta que não tem filhos?',
          options: [
            { label: '1 byte, porque a pasta é um nó.', feedback: 'A função soma tamanhos de arquivos. Uma pasta vazia tem zero arquivos para contribuir.', misconception: 'confunde-tamanho-com-contagem' },
            { label: 'O tamanho da pasta que contém a pasta vazia.', feedback: 'Subir de volta ao pai para calcular um filho repetiria trabalho e poderia criar um ciclo de chamadas.', misconception: 'recursao-sobe-ao-pai' },
            { label: '0 bytes, pois a soma não tem parcelas.', feedback: 'O resultado de uma soma vazia é zero. A pasta vazia devolve esse valor sem precisar chamar a função de novo.' },
          ],
          correct: 2,
          hint: 'Liste os tamanhos de arquivo que entrariam na soma.',
        },
        {
          prompt: 'Uma pasta A contém apenas B, e B contém um arquivo de 90 bytes. No caso de pasta, o código chama tamanho(no) em vez de tamanho(filho). O que ocorre ao começar em A?',
          options: [
            { label: 'A função volta a chamar a si mesma com A e não chega ao arquivo.', feedback: 'O argumento nunca avança para B. Em Python, as chamadas crescem até atingir o limite de recursão.' },
            { label: 'A função chega a B, pois a próxima chamada usa o filho automaticamente.', feedback: 'O argumento passado é no, a pasta A. É preciso passar explicitamente o filho para descer na árvore.', misconception: 'argumento-avanca-automaticamente' },
            { label: 'A função devolve 0, pois A não tem arquivos diretos.', feedback: 'A tem um filho. A execução tenta calcular a parcela e fica repetindo a chamada com A.', misconception: 'pasta-sem-arquivo-e-vazia' },
          ],
          correct: 0,
          hint: 'Escreva o valor do argumento nas duas primeiras chamadas.',
        },
      ],
      transfer: {
        prompt: 'Em um fórum, cada comentário tem zero ou mais respostas diretas, formando uma árvore finita. Cada mensagem tem um campo oculto. Como contar todos os comentários ocultos abaixo da publicação, inclusive quando um comentário visível tem respostas ocultas?',
        options: [
          { label: 'Devolver zero ao encontrar um comentário visível e deixar suas respostas de fora.', feedback: 'Uma resposta oculta pode estar abaixo de um comentário visível. Encerrar ali perde parte da contagem.', misconception: 'visibilidade-interrompe-travessia' },
          { label: 'Somar 1 para cada comentário oculto visitado e percorrer as respostas de todos os comentários.', feedback: 'Cada chamada soma a contribuição do comentário atual: 1 se oculto, 0 se visível. Os retornos das respostas são sempre incluídos.' },
          { label: 'Contar 1 por comentário com respostas e 0 por comentário sem respostas.', feedback: 'A presença de respostas determina o caminho da travessia. A contribuição depende do campo oculto.', misconception: 'ramificacao-determina-contribuicao' },
        ],
        correct: 1,
        hint: 'Separe a decisão de somar 1 da decisão de visitar os filhos.',
      },
      recheck: {
        prompt: 'Em um jogo, as salas formam uma árvore finita. Cada passagem liga uma sala a uma filha. O mapa precisa indicar o maior número de passagens em uma rota que sai da sala atual e segue só para filhas até chegar a uma sala sem filhas. Qual regra recursiva calcula esse número?',
        options: [
          { label: 'Retornar 0 em uma sala sem filhas. Nas demais, somar os valores de 1 + retorno de cada filha.', feedback: 'A soma reúne passagens de rotas diferentes. Uma rota que segue para uma filha não percorre também as passagens das irmãs.', misconception: 'soma-ramos-para-rota-mais-longa' },
          { label: 'Retornar 0 em uma sala sem filhas. Nas demais, retornar apenas o maior resultado entre as filhas.', feedback: 'O retorno de uma filha mede a rota a partir dela. Ainda falta a passagem que sai da sala atual e chega a essa filha.', misconception: 'ignora-passo-ate-a-filha' },
          { label: 'Retornar 0 em uma sala sem filhas. Nas demais, retornar 1 mais o maior resultado entre as filhas.', feedback: 'O maior retorno escolhe a rota mais longa a partir de uma filha. O 1 conta a passagem da sala atual até ela.' },
        ],
        correct: 2,
        hint: 'Em cada sala, uma rota segue por uma única passagem. Conte também essa passagem.',
      },
      card: {
        prompt: 'O que faz tamanho(no) encerrar numa árvore finita de pastas e arquivos?',
        answer: 'Arquivos retornam diretamente e pastas vazias somam zero. As outras chamadas avançam para filhos, cujas subárvores têm menos nós.',
      },
      project: {
        prompt: 'Modele uma árvore de um acervo digital e escreva em Python ou pseudocódigo uma função recursiva que some os bytes dos arquivos arquivados. Cada arquivo tem tamanho e um indicador de arquivamento. As pastas só organizam os arquivos.',
        criteria: [
          { title: 'Dois casos que encerram a chamada', evidence: 'Mostre o retorno de uma pasta vazia e o retorno de dois arquivos, um arquivado e outro ativo.' },
          { title: 'Soma em profundidade', evidence: 'Apresente uma árvore com pelo menos dois níveis de pastas e compare a soma manual com os retornos da função.' },
          { title: 'Progresso da recursão', evidence: 'Identifique o argumento da chamada em cada nível e aponte como chamar a função com a pasta atual faria o cálculo falhar.' },
        ],
      },
    },
    {
      id: 'estruturas-de-dados',
      title: 'Estruturas de dados em uma fila de atendimento',
      outcome: 'Use fila, conjunto e dicionário para combinar ordem de chegada, prevenção de duplicatas e consulta por código.',
      prerequisites: ['objetos-e-classes', 'relacionamentos-e-composicao', 'recursao-em-arvores'],
      references: ['tutorial-python-colecoes', 'biblioteca-python-colecoes'],
      explanation: [
        'Uma central de consertos recebe chamados e atende primeiro quem chegou primeiro. Uma fila FIFO conserva essa regra. Em Python, collections.deque permite acrescentar no fim com append e retirar do início com popleft. As duas operações nas pontas têm custo aproximadamente constante; remover o primeiro item de uma lista com pop(0) desloca os itens restantes.',
        'Um conjunto é adequado para perguntar se um código está presente, quando não é necessário guardar o registro que ele identifica. Um dicionário liga cada chave ao seu registro. Se o dicionário contém apenas chamados pendentes, a expressão codigo in pendentes já detecta duplicatas; um conjunto separado repetiria essa informação.',
        'Nesse modelo, a fila guarda os códigos e o dicionário guarda os detalhes. Ao admitir um chamado novo, acrescente o código ao fim da fila e guarde seu registro no dicionário. Ao atender, retire o primeiro código e remova o registro correspondente. Ao fim de cada operação, todo código pendente deve aparecer exatamente uma vez na fila e ter um registro no dicionário.',
        'Uma pilha retira primeiro o último item inserido. É a ordem que vimos nas chamadas recursivas: o filho termina e devolve seu resultado antes da pasta que o chamou. Usar uma pilha para os chamados atenderia o mais recente primeiro. Com a fila, teste se há itens antes de chamar popleft, que lança IndexError quando a deque está vazia.',
      ],
      example: {
        prompt: 'A central recebe A com um relato de freio, B com um relato de pneu e A novamente antes de atender alguém. O que sai no primeiro atendimento?',
        steps: [
          'Registre A no dicionário de pendentes e acrescente A ao fim da fila, que passa a conter [A].',
          'Faça o mesmo com B. A fila fica [A, B], e cada código no dicionário aponta para seu relato.',
          'Ao receber A de novo, a consulta ao dicionário indica que A já está pendente. Conserve o registro e a fila como estavam.',
          'Retire A do início e remova seu registro do dicionário para atender o relato de freio. B fica na fila e no dicionário.',
        ],
      },
      visual: {
        title: 'Como uma solicitação entra e sai dos pendentes',
        steps: [
          { label: 'Consultar o código', detail: 'A entrada passa pelo dicionário. Se o código existe, a chegada repetida termina aqui.' },
          { label: 'Registrar e enfileirar', detail: 'Um código novo entra no dicionário com seus dados e no fim da fila para manter a ordem.' },
          { label: 'Escolher pela fila', detail: 'O código retirado do início indica o registro mais antigo ainda pendente.' },
          { label: 'Retirar o registro', detail: 'A remoção no dicionário conclui a saída. A fila e o dicionário voltam a representar os mesmos pendentes.' },
        ],
      },
      diagnostic: {
        prompt: 'Os chamados C7, C2 e C5 chegaram nessa ordem. Sem urgências, qual deve sair primeiro?',
        options: [
          { label: 'C7, que chegou primeiro.', feedback: 'Em uma fila por ordem de chegada, a retirada acontece no início, onde está C7.' },
          { label: 'C2, que tem o menor código.', feedback: 'A ordem de códigos seria outra política. Aqui, a posição depende da hora da chegada.', misconception: 'fila-ordena-pelo-codigo' },
          { label: 'C5, que entrou por último.', feedback: 'Retirar o último a entrar caracteriza uma pilha. A regra da central é atender o mais antigo.', misconception: 'fila-como-pilha' },
        ],
        correct: 0,
        hint: 'Identifique o chamado que está esperando há mais tempo.',
      },
      practice: [
        {
          prompt: 'A central precisa consultar por código o relato e o telefone de cada chamado pendente. Que estrutura atende diretamente a essa consulta?',
          options: [
            { label: 'Um conjunto que guarda apenas os códigos.', feedback: 'O conjunto responde se o código existe, mas não relaciona o código ao relato e ao telefone.', misconception: 'conjunto-guarda-pares-por-chave' },
            { label: 'Uma fila que guarda apenas os códigos em ordem de chegada.', feedback: 'A fila preserva a ordem. Se ela guarda apenas códigos, os dados pedidos não estão nela.', misconception: 'ordem-resolve-consulta-por-chave' },
            { label: 'Um dicionário que usa o código como chave e o registro como valor.', feedback: 'Cada chave permite acessar seu registro, com relato e telefone, e verificar se o chamado está pendente.' },
          ],
          correct: 2,
          hint: 'Associe uma chave conhecida a um valor com vários campos.',
        },
        {
          prompt: 'O atendimento tirou D4 da fila, mas esqueceu de remover D4 do dicionário de pendentes. Se um novo chamado com esse código puder ser aberto após o atendimento, o que pode dar errado?',
          options: [
            { label: 'D4 voltará automaticamente ao início da fila.', feedback: 'Uma alteração na fila não é sincronizada pelo dicionário. O código pode ficar em uma única estrutura.', misconception: 'sincronizacao-automatica-de-colecoes' },
            { label: 'A próxima chegada de D4 poderá ser rejeitada como duplicata.', feedback: 'O teste de presença ainda encontra D4 no dicionário, embora o chamado anterior já tenha saído da fila.' },
            { label: 'O código D4 poderá ser atendido duas vezes pela fila.', feedback: 'A falha descrita deixa D4 no dicionário. Como D4 já saiu da fila, a operação normal de retirada não o encontra de novo.', misconception: 'dicionario-provoca-segunda-retirada' },
          ],
          correct: 1,
          hint: 'Trace o teste codigo in pendentes depois da retirada da fila.',
        },
      ],
      transfer: {
        prompt: 'Um posto de coleta abre uma fila nova a cada dia e atende senhas pela chegada. Uma pessoa pode cancelar enquanto aguarda, e nenhuma senha é emitida duas vezes no mesmo dia. Ao cancelar, o posto apaga o registro do dicionário, mas deixa o código antigo na fila. Como selecionar a próxima senha ativa?',
        options: [
          { label: 'Retirar o primeiro código e atender mesmo que o registro tenha sido apagado.', feedback: 'Um código sem registro ativo representa um cancelamento. Atendê-lo contrariaria a regra do posto.', misconception: 'codigo-na-fila-garante-atividade' },
          { label: 'Atender o último código da fila que ainda estiver no dicionário.', feedback: 'O filtro ignora cancelamentos, mas começar pelo fim dá preferência a quem chegou por último.', misconception: 'cancelamento-inverte-prioridade' },
          { label: 'Retirar do início até achar um código no dicionário ou até a fila acabar.', feedback: 'A fila mantém a ordem de chegada, e o dicionário identifica quem continua aguardando. A regra de não reutilizar a senha no mesmo dia evita confundir a entrada cancelada com uma nova.' },
        ],
        correct: 2,
        hint: 'Qual estrutura indica a ordem e qual indica se a pessoa ainda aguarda?',
      },
      recheck: {
        prompt: 'Uma central de entregas guarda os códigos pendentes na fila [E6, E2], do mais antigo ao mais recente, e os endereços em um dicionário por código. E6 envia uma correção de endereço. A central exige que a correção mantenha o lugar de E6 e que cada entrega apareça uma única vez na fila. O que o sistema deve fazer?',
        options: [
          { label: 'Atualizar o endereço de E6 no dicionário e deixar a fila como está.', feedback: 'O atendimento ainda retira E6 primeiro. Ao consultar o dicionário, encontra o endereço corrigido.' },
          { label: 'Atualizar o endereço no dicionário e mover E6 para o fim da fila.', feedback: 'A fila ainda teria um código por entrega, mas a correção faria E2 passar à frente de E6.', misconception: 'atualizacao-reinicia-espera' },
          { label: 'Atualizar o endereço no dicionário e acrescentar E6 ao fim, mantendo a entrada original.', feedback: 'A primeira posição seria preservada, mas E6 apareceria duas vezes. O endereço novo cabe no registro que já existe.', misconception: 'atualizacao-cria-segunda-entrada-na-fila' },
        ],
        correct: 0,
        hint: 'Separe a informação que determina a ordem da informação que precisa ser corrigida.',
      },
      card: {
        prompt: 'Em uma central FIFO, quando usar deque, conjunto ou dicionário?',
        answer: 'Use deque para a ordem de chegada, conjunto para presença sem dados associados e dicionário para buscar um registro pela chave.',
      },
      project: {
        prompt: 'Implemente em Python ou pseudocódigo uma fila de retirada de materiais. Use códigos para ordenar solicitações e guarde os dados dos pendentes para consulta. Um código atendido pode aparecer em uma nova solicitação.',
        criteria: [
          { title: 'Ordem de chegada', evidence: 'Insira códigos fora da ordem alfabética e demonstre que as retiradas seguem a ordem real de entrada.' },
          { title: 'Consistência dos registros', evidence: 'Teste uma chegada repetida durante a espera e outra após o atendimento, exibindo a fila e o dicionário após cada uma.' },
          { title: 'Fila esgotada', evidence: 'Atenda todas as solicitações e mostre que a próxima tentativa informa que a fila está vazia sem lançar erro.' },
        ],
      },
    },
  ],
};

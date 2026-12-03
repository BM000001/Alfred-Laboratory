# Alfred 1.0 · checkpoint de 3 de dezembro de 2026

Fase 0, issue #94. Base de produto para validação: Laboratory #93, 704d4db. Main do Laboratory 5002d26, Alfred principal 0edb7de, Server main a43a818 e candidata Server #8 2151ff9. #87 fornece a Central, #88 e #90 são experimentos, #92 registra o redesign. #86 e #89 permanecem abertas. Preservar o histórico dos protótipos. A implementação integrada tem precedência sobre as demonstrações.

CI da candidata: test-and-build 46389666409, WebKit 46389666392, pacote privado 46389657940. Server 46389665940 passou nos dois jobs. Pages studies-app/version.json retornou ebe13d4. O hostname privado respondeu 302 sem sessão. A revisão privada servida após login continua desconhecida.

| Área | Estado encontrado | Evidência e lacuna |
|---|---|---|
| Hoje | Parcialmente implementada | Overview e todaySuggestions usam tarefas, provas e retomada. Revisões pendentes e recomendações por desempenho precisam de aceite integrado. |
| Estudos | Implementada, mas não homologada no conjunto | Importação, IndexedDB, vínculo, trilha, simulado, tentativas e revisão na candidata. Campo exige 10 itens por nível. O padrão misto gera 10 no total. |
| Motor e IA | Parcialmente implementados | studyGenerationPlan, adaptador privado e checkpoint persistente. Profundidade, objetivo, alternativas e quantidades já existem. Inferência real nas quatro áreas pendente. |
| Tutor | Parcialmente implementado | Assistant e AlfredWorkspace oferecem conversa. Falta demonstrar escopo disciplinar, consentimento e correção guiada. |
| Agenda | Implementada, mas não homologada no conjunto | Agenda, AgendaEditor e convites externos. Exercitar prova, prazo e revisão no percurso completo. |
| Biblioteca e desempenho | Parcialmente implementados | Files, materiais por unidade, StudyPerformance e regras por tópico. Validar impressão, busca e evolução com a mesma disciplina. |
| Configurações | Parcialmente implementadas | BackupSettings e testes de restauração por versão. Uso compartilhado e consumo individual dependem de integração. |
| Projetos generalistas, memória pessoal e clima | Fora do escopo educacional | ProjectWorkspace, memória e TodayWeather ainda acessíveis. Preservar exportação e leitura dos registros legados antes de retirar seus pontos de entrada. |

## Backlog de lançamento

- P0. Demonstrar identidade verificada no servidor, isolamento de duas contas inclusive em troca de sessão no mesmo navegador, cotas efetivas e recuperação local. Access controla entrada; o IndexedDB da origem exige uma política explícita em dispositivos compartilhados. Responsáveis técnicos devem validar antes de convidar terceiros.
- P0. Validar a dupla cliente/Worker em sessão autorizada e os limites reais do plano gratuito. Usar perfil sintético e o roteiro interdisciplinar. Registrar custos e resultados individuais.
- P1. Implementar ou identificar transporte de sincronização de materiais, conflitos e tombstones por aluno. Medir tamanho de PDFs e limites gratuitos antes de escolher armazenamento. Aceite: edição concorrente em dois dispositivos, queda antes da confirmação e restauração sem perda de original.
- P1. Fechar as lacunas de Hoje, Tutor, práticas por área, agenda e biblioteca no cenário de doze passos do plano diretor. Arquivar os pontos de entrada generalistas com opção de recuperação.
- P1. Homologar Safari físico, PWA, Android, desktop, privacidade, feedback e beta autorizada. Usar o checkpoint de integração e HOMOLOGACAO_IPHONE existentes.
- P2. Revisão visual dos temas e diversidade das explicações após estabilização das rotas.
- P3. Manter experiências e componentes generalistas no histórico. Brain independente.

## Critérios de conclusão

| Estado | Critérios | Base do julgamento |
|---|---|---|
| Aprovado no escopo automatizado | Exercícios e simulados; flashcards e agendamento; backup e recuperação local | Suítes da candidata e CI test-and-build. |
| Pendente | Geração com qualidade consistente; trilhas completas; tutor contextualizado; agenda acadêmica; persistência e acesso offline nos dispositivos pretendidos; sincronização; isolamento; consumo da IA; interface responsiva em uso real; ausência de críticos; documentação final | Implementação parcial ou evidência restrita a componente, build ou WebKit. |
| Bloqueado para aceite final | Homologação física; beta realizada e avaliada | Requer aparelhos reais, autorização de participantes e evidência da sessão privada. |

## Handoff

Continuar em #94 sobre a candidata de #93. Executar docs/homologacao/avaliacao-interdisciplinar.md com uma conta convidada e material sintético. Promover somente após comprovar os critérios de privacidade, integridade, qualidade e homologação.

### Continuação funcional da issue #94

A candidata usa a sessão validada pelo Worker antes de abrir dados da prévia privada. O Worker reutiliza o JWT do Access e compara o subject com os convites configurados no servidor. O identificador de sessão devolvido ao aplicativo vincula novas chamadas ao mesmo estudante. O titular histórico só abre o banco e as preferências originais quando o servidor confirma o email do titular e o subject fixado em ACCESS_LEGACY_OWNER_SUB. Configurar esse vínculo antes do primeiro acesso do titular à candidata evita dividir seu trabalho entre dois bancos. Os subjects adicionais autorizados vêm de ACCESS_STUDENT_SUBJECTS. Uma política Access correspondente e testes com duas contas reais continuam necessários.

O isolamento está implementado nas rotas normais do aplicativo. IndexedDB e localStorage continuam no mesmo domínio e perfil de navegador. Um usuário com acesso às ferramentas locais consegue inspecionar os bancos. Para uso por terceiros no mesmo perfil ainda faltam proteção dos registros em repouso e desbloqueio offline individual. A candidata exige rede ao reabrir a prévia privada. Os caches de shell e OCR contêm recursos do aplicativo e são compartilhados.

Em Materiais, a complementação do Campo de Alvos conta as questões de todas as fontes da unidade por dificuldade. Cada ação autorizada pede até duas questões do nível escolhido e usa o mesmo fluxo de cota, deduplicação e checkpoint. Ao alcançar dez, a opção daquele nível desaparece. O plano inicial continua em 6/10/10.

Reproduzir a regressão local em Chromium com o build privado de raiz e `python scripts/student-session-smoke.py`. O teste utiliza respostas de sessão sintéticas. A homologação da IA requer a prévia autenticada, os quatro materiais do corpus e consumo medido no serviço.

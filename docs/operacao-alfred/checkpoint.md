# Checkpoint da Operação Alfred · 08/12/2026 UTC

- Estado em revisão. Repositório `BM000001/Alfred-Laboratory`. Branch `codex/operacao-alfred`. Base e destino `codex/contas-e-progressao` no commit `c1a30b8bd79f731e019ff96e3d300fe69920b7c7`. [Issue #97](https://github.com/BM000001/Alfred-Laboratory/issues/97) · [PR em rascunho #98](https://github.com/BM000001/Alfred-Laboratory/pull/98)
- Reserva Codex. Fluxo autoral e contrato de Estudos, integração à navegação existente, cache e persistência. Dependências anteriores #93, #95 e #96 continuam empilhadas. A publicação desta branch atualiza somente o rascunho. [#93](https://github.com/BM000001/Alfred-Laboratory/pull/93) · [#95](https://github.com/BM000001/Alfred-Laboratory/pull/95) · [#96](https://github.com/BM000001/Alfred-Laboratory/pull/96)
- Commits recuperáveis `4184a07` para consentimento e cópias cifradas, `4ee135e` para quatro currículos e persistência, `951a95e` para cache das fontes e regressão WebKit. A branch contém os refinamentos visuais e os documentos de entrega posteriores.

## Antes e depois

| Antes em `c1a30b8` | Candidata |
| --- | --- |
| Experiência por disciplina já implementada. Quatro textos de homologação aguardando geração autenticada | Quatro trilhas autorais executáveis e 16 unidades completas, somando 80 questões com feedback, 16 exercícios de recuperação e 16 aplicações por rubrica |
| Parte da experiência visual restrita à prática de ordenação e às POCs | Gráfico de tarifa manipulável, visualizações em etapas, análise de fontes históricas e quatro diálogos MP3 locais com transcrição |
| Resultado concentrado em acertos de exercício e marcações de conclusão | Resultado de primeira transferência, tentativa em situação inédita após revisão, autoavaliação e datas de recuperação registradas separadamente |
| Um checkpoint comum podia impedir backup e aulas da IA ficavam fora da cópia cifrada | Checkpoint portável mantém fontes, aulas consolidadas, cobertura e metas. O histórico das trilhas guiadas é preservado na restauração de cópias antigas |
| Consentimento reutilizável na tela e revisão da nuvem lida depois de criar o arquivo | Autorização vinculada ao material ou lote e consumida por ação. Revisão remota capturada antes de começar a cópia. Exportação possível da cópia que contém edições feitas no leitor cifrado |

## Evidências e testes

| Verificação | Resultado observado |
| --- | --- |
| `taskset -c 0,1 npm test` | 478 testes Vitest passaram. O teste vivo opcional foi ignorado. Apps Script, proteção de ETags, worker, recuperação de interface e contraste passaram. |
| `npm run build` e `npm run build:pages` | TypeScript e ambos os builds passaram. Mantêm-se avisos do Vite para chunks existentes de mais de 500 kB, entre eles Blockly e PDF. |
| `scripts/curriculum-browser-smoke.py` | WebKit 26.5 Linux e Chromium 156.0.8078.79, em 320×568, 390×844 e 1280×800. Cada combinação abriu as quatro trilhas depois de interromper a origem HTTP, conferiu fontes locais, áudio, gráfico por teclado, exemplos, avaliação, retomada em nova aba e importação/exportação do pacote. Nenhuma chamada de IA foi observada. |
| Cofre offline e sessão privada | Leitor cifrado reabriu com rede desligada, recusou senha errada e preservou uma edição após recarga. Teste separado usou o build com origem privada e duas identidades de fixture em Chromium para verificar separação, logout entre abas e recuperação. Dados de teste demonstram mecânica de armazenamento, sem comprovar proteção do serviço real. |
| Persistência e conflitos | Suíte cobre histórico concorrente, primeira resposta, arquivo cifrado com senha incorreta e restore, conflito pelo mesmo ID, backup legado e revisão de snapshot. Os testes de transporte privado usam respostas controladas. |
| Auditoria npm de produção | Consulta ao registro em 08/12/2026 sobre dependências resolvidas retornou zero vulnerabilidades conhecidas. Nenhuma dependência adicional de runtime foi instalada. |
| Comparação de consumo | Chunk principal do app era aproximadamente 605 kB e passou a 616 kB minificados. A trilha fica num chunk próprio de aproximadamente 216 kB minificados e 95 kB gzip, com conteúdo e 48 kB de áudio original. As fontes existentes passaram a integrar a instalação PWA. Não há medidas de bateria ou memória no iPhone. |

A validação inicial WebKit detectou falha de recarga quando o Playwright emulava a queda de rede, mesmo com HTML em cache. Interromper a origem HTTP permitiu verificar o worker sem esse erro do emulador, e revelou a falta das fontes no cache inicial. A nova regressão confirma carregamento offline dos três pesos e famílias de fontes declarados, além do fluxo de aula. [Primeira execução de CI](https://github.com/BM000001/Alfred-Laboratory/actions/runs/48170176714) · [Execução após correção](https://github.com/BM000001/Alfred-Laboratory/actions/runs/48171186301)

## Pendências de homologação

- A origem privada consultada sem sessão retornou HTTP 302. Para testar IA real, faça a homologação com uma sessão autorizada nessa origem e nas revisões corretas do frontend e do Worker. A arquitetura híbrida e o piloto Ollama foram preservados. O piloto necessita runtime e modelo locais e não foi executado nesta revisão. Qualidade, custo efetivo e latência da inferência permanecem sem medição.
- Safari em iPhone físico, PWA instalada e VoiceOver, contas Access reais, sincronização entre dois dispositivos físicos, consumo de bateria e memória ainda precisam de execução. A suíte WebKit foi executada em Linux.
- A validação da rubrica por professor e a avaliação de retenção em outro dia exigem estudantes e avaliadores. A candidata diferencia autoavaliação, primeiro resultado e transferência posterior, sem inferir domínio. Não há avaliação acústica nem correção discursiva automatizada.
- A Biblioteca cifrada exporta suas edições; a reconciliação automática com o banco operacional e a criptografia operacional integral seguem abertas. A distribuição preserva os mecanismos e os dados existentes.
- Produção e Server preservados. Nenhum merge, deploy ou serviço pago. [Roteiro de homologação](homologacao.md) · [Auditoria](auditoria.md) · [Pesquisa](pesquisa.md) · [Contrato](contrato.md)

## Retomar o trabalho

`git fetch origin` e `git switch --track origin/codex/operacao-alfred` em um checkout novo do Laboratory. Execute as verificações deste documento antes de alterar o destino do PR. Mantenha a ordem #93 → #95 → #96 → #98 até decisão do proprietário. Para o teste privado, confirme o hash servido em `version.json` e a origem antes de solicitar geração ou sincronização. Revisões na candidata devem seguir no mesmo draft.

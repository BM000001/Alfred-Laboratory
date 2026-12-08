# Intercâmbio entre Alfred, Central e Brain

## Formato v1

Central, Brain e editores independentes podem produzir um documento JSON UTF-8 `alfred.curriculum` v1 e entregar o arquivo ao estudante. Alfred valida e consome o pacote localmente sem sessão em outros aplicativos. A fronteira atual é um arquivo e não exige uma API. Progresso, senha, dados pessoais, autorização de IA e identidade não integram o pacote.

O produtor deve fixar `id` estável e incrementar `revision` quando o conteúdo ou um gabarito mudar. O Alfred identifica o conteúdo pelo SHA-256 do JSON com propriedades ordenadas. A mesma revisão com bytes semanticamente diferentes abre um percurso distinto. O hash dá identidade ao conteúdo, sem atestar a autoria. Para retomar um pacote aberto por arquivo, preserve o original ou baixe a cópia. Não existe migração automática de resultados entre versões.

| Entidade | Campo v1 | Semântica |
| --- | --- | --- |
| Conteúdo e trilha | `units[].explanation`, `example`, ordem de `units` | Parágrafos de texto e solução comentada. A ordem é topológica. |
| Competências | `units[].id`, `outcome` | ID da competência no pacote e resultado esperado observável. Use `id/revision/unitId` ao referenciar externamente. |
| Pré-requisitos | `units[].prerequisites` | IDs de unidades declaradas anteriormente. |
| Questões | `diagnostic`, `practice[]`, `transfer`, `recheck` opcional | Enunciado, alternativas distintas, índice correto, feedback, erro conceitual opcional e dica. Os índices da prática são estáveis dentro de uma revisão. |
| Flashcards | `card` | Frente e verso. Estado, data e intervalo são locais. |
| Aplicação prática | `project` | Enunciado e critérios de autoavaliação com evidência explícita. |
| Multimídia | `visual`, `graph` opcional, `audio` opcional | Etapas com rótulo, amostras discretas com entrada implícita começando em 0 e clipes nativos do catálogo com transcrição idêntica. |
| Referências | `references[]`, `units[].references` | URLs HTTPS para consulta deliberada, título e licença da referência quando conhecida. |
| Licenças | `license`, `references[].license` | Licença SPDX do pacote ou conteúdo original, com direitos da fonte descritos separadamente. |

O limite de 256 KiB inclui o documento completo. O [JSON Schema](alfred.curriculum.v1.schema.json) cobre a estrutura. O [validador de aplicação](../../src/modules/studies/curriculum/contract.ts) acrescenta unicidade de IDs, referências cruzadas, ordem de pré-requisitos, alternativas textualmente distintas, índice correto dentro das opções e catálogo de áudio. Valores com HTML são texto; scripts, imagens incorporadas, fontes ativas, chamadas de rede automáticas e mídia remota arbitrária estão fora do contrato.

## Referência para produtor

1. Baixe um dos quatro pacotes em **Aprender → Trilhas guiadas → Baixar pacote da trilha**.
2. Ao derivar um currículo, use um novo identificador ou uma nova revisão e mantenha atribuição CC BY 4.0. Referências externas continuam com suas condições próprias.
3. Abra o arquivo em **Abrir pacote de outra biblioteca**. Confira diagnóstico, aula, dica, agenda de revisão, rubrica e avaliação antes de distribuir.

O pacote não altera registros importados da biblioteca pessoal. Progresso entra no backup v2 em `studyLearningProgress` com prefixo reservado `curriculum:`. Registros ficam vinculados ao hash, à unidade e à atividade. Quando um backup antigo ou de outro aparelho é restaurado, os eventos locais permanecem. Eventos idênticos são deduplicados pelo ID. O mesmo ID com conteúdo divergente interrompe a restauração antes de qualquer escrita. Sincronização remota segue via cópias cifradas do Laboratory e exige autorização da sessão.

## Evolução

Um produtor pode emitir texto estático hoje. Antes de adicionar mídias próprias, animações, vídeo, notebooks ou simulações, versionar um catálogo de tipos com limites de tamanho, licença e hash por recurso. Recursos de execução precisariam de um renderizador isolado e validação própria. Brain pode propor um pacote. Central pode registrar autor, fonte e distribuição. Alfred conserva a autoridade sobre o que executa, envia e registra.

# Guia técnico

Para quem instala, configura ou desenvolve o Qualentis. A visão geral está no [README](../README.md).

**Atalhos:** [Como funciona](#como-funciona) · [Instalação](#instalação) · [Configuração](#configuração) · [Publicação](#publicação) · [Recuperação](#recuperar-uma-publicação) · [Limites](#limites) · [Desenvolvimento](#desenvolvimento)

## Como funciona

![O QA usa o chat, que aciona o Qualentis, que se conecta ao Jira e ao Xray](diagramas/visao-geral.png)

O Qualentis é um servidor MCP local em Node.js. Ele **não inclui um modelo de IA**: quem interpreta a história é o agente do editor.

| Ferramenta | O que faz |
| --- | --- |
| `build_test_context` | Reúne a história, os vínculos e as instruções de geração |
| `get_issue` / `search_issues` | Consulta uma issue ou busca por JQL |
| `get_xray_test` | Lê um teste existente para avaliar reaproveitamento |
| `prepare_xray_draft` | Valida e salva o rascunho, sem publicar |
| `get_xray_publication` | Mostra o rascunho e o andamento |
| `publish_xray_draft` | Pede a confirmação e publica |

## Instalação

**Recomendada, no Windows:** abra `Instalar Qualentis.cmd`. Ele instala em `%LOCALAPPDATA%\AssistenteDeQA` e baixa o Node.js 22 se for preciso.

**Manual, para desenvolvimento:** exige Node.js 22 ou superior.

```powershell
npm.cmd ci --ignore-scripts
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
node scripts/configure-cursor.js   # ou configure-vscode.js
```

Preencha o `.env` e habilite o servidor `Qualentis` no editor.

**Contexto extra da Atlassian (opcional):** execute `node scripts/configure-atlassian.js` e faça login pelo editor.

## Configuração

Reinicie o servidor MCP depois de alterar o `.env`.

| Variável | Quando preencher | Valor |
| --- | --- | --- |
| `JIRA_BASE_URL` | Sempre | `https://seu-site.atlassian.net` |
| `JIRA_EMAIL` | Sempre | E-mail da conta Atlassian |
| `JIRA_API_TOKEN` | Sempre | Token de API, não a senha |
| `XRAY_WRITE_ENABLED` | Para publicar | `true` libera a publicação; a confirmação continua obrigatória |
| `XRAY_CLIENT_ID` / `XRAY_CLIENT_SECRET` | Para publicar | Credenciais da API do Xray |
| `XRAY_LINK_TYPE_ID` | Para publicar | ID do vínculo de cobertura |
| `XRAY_TEST_RELATION` | Para publicar | `outward` ou `inward`, visto do teste |
| `XRAY_TEST_RELATION_LABEL` | Para publicar | Texto dessa relação, como `tests` |
| `JIRA_SITE_URLS` | Se houver outros sites | Endereços separados por vírgula |
| `JIRA_ACCEPTANCE_FIELD` | Se os critérios têm campo próprio | `customfield_...` |
| `JIRA_CLOUD_ID` | Se o token exigir o gateway Atlassian | Cloud ID; deixe vazio com vários sites |
| `XRAY_BASE_URL` | Se usar uma região específica | Endereço da região |
| `XRAY_EXTRA_FIELDS_JSON` | Se o Jira exigir outros campos | Objeto JSON |

Para descobrir o ID do vínculo:

```powershell
node scripts/xray-review.js links
```

## Publicação

Cada caso do rascunho tem um destino:

| Destino | Resultado |
| --- | --- |
| `create` | Cria um teste novo |
| `reuse` | Só vincula um teste existente, sem alterar o conteúdo |
| `existing` | Acrescenta passos a um teste existente, mantendo os atuais |

- Mudou o conteúdo ou o destino? É preciso aprovar de novo.
- Um dataset diferente que já exista no teste nunca é sobrescrito.
- Veja um [rascunho com dataset](../examples/xray-dataset.json).

## Recuperar uma publicação

Peça ao agente para **retomar o mesmo rascunho**. Criar outro pode duplicar testes.

| Estado | O que fazer |
| --- | --- |
| `pending` | Ainda não foi enviado. Publique normalmente |
| `created` | O teste existe, mas falta o vínculo ou o dataset. Retome |
| `linked` | Concluído |
| `creating` / `uncertain` | Criação incerta. Procure o teste no Jira e reconcilie |
| `updating` / `update_uncertain` | Adição de passos incerta. Confira no Xray e reconcilie |

```powershell
node scripts/xray-review.js show ID_DO_RASCUNHO
node scripts/xray-review.js reconcile ID_DO_RASCUNHO CT-01 PROJ-456
```

Os rascunhos ficam em `outputs/xray-drafts/`. Não os edite à mão.

## Limites

| Item | Limite |
| --- | --- |
| Issues relacionadas por história | 12 por padrão, até 30 |
| Casos por rascunho | 30 |
| Passos por caso | 100 |
| Dataset por teste | 30 parâmetros e 200 iterações |

- Atende somente Jira Cloud e Xray Cloud.
- Não lê comentários nem anexos sem a conexão extra da Atlassian.
- Dataset e reaproveitamento foram validados com APIs simuladas. Confira o resultado no Xray no primeiro uso.

## Desenvolvimento

```powershell
npm.cmd test
```

Os testes usam serviços simulados e não acessam o Jira nem o Xray.

| Pasta | Conteúdo |
| --- | --- |
| `src/` | Servidor, integrações e publicação |
| `prompts/` | Instruções enviadas ao agente |
| `scripts/` | Instalação, configuração e recuperação |
| `test/` | Testes automatizados |
| `examples/` | Exemplos fictícios |
| `docs/diagramas/` | Imagens e seus arquivos de origem (`.mmd`) |

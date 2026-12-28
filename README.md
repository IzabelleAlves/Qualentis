# Qualentis

**Um assistente de QA que lê a história no Jira, ajuda a escrever os testes e publica no Xray somente o que você aprovar.**

Você conversa com ele em português, no chat do Cursor ou do VS Code:

> Gere os testes da PROJ-123.

## Por que ele existe

Escrever testes manuais a partir de uma história costuma envolver muito trabalho repetitivo: abrir o Jira, copiar critérios, procurar histórias e bugs relacionados, montar os passos e cadastrar tudo no Xray, caso por caso. Nesse caminho, é fácil deixar passar uma regra mal explicada ou recriar um teste que já existia.

O Qualentis cuida da parte repetitiva. **As decisões continuam com o QA.**

| Sem o Qualentis | Com o Qualentis |
| --- | --- |
| Copiar a história e os critérios do Jira | Você informa a chave e ele busca o conteúdo |
| Procurar histórias e bugs relacionados um a um | Ele apresenta um levantamento do que pode ser afetado |
| Descobrir uma regra ambígua durante a execução | Ele lista as dúvidas para o PO antes de escrever os testes |
| Recriar testes parecidos | Ele procura testes existentes e propõe reaproveitá-los |
| Cadastrar cada teste e vínculo manualmente | Ele publica os casos aprovados e confere os vínculos |

## Como as peças se conectam

![QA, chat, Qualentis, Jira e Xray conectados](docs/diagramas/visao-geral.png)

- **O chat** é onde você conversa. A inteligência artificial que interpreta a história e escreve os cenários é a do seu editor.
- **O Qualentis** é a ponte: roda no seu computador, busca as informações no Jira e no Xray e controla a publicação.
- **O Jira e o Xray** continuam sendo o lugar oficial das histórias e dos testes.

## Da história aos cenários

![Fluxo do pedido do QA aos testes propostos](docs/diagramas/historia-aos-cenarios.png)

As etapas em amarelo são suas. O Qualentis não fala com o PO nem altera a história.

## Da aprovação à publicação

![Fluxo do rascunho aos testes publicados](docs/diagramas/aprovacao-e-publicacao.png)

Se ele sugerir cinco casos e você quiser apenas dois, basta dizer quais. Os outros não são publicados.

## O que você recebe

Cada teste vem com objetivo, pré-condições, fontes e uma tabela de passos. Um exemplo fictício:

**Validar filtro por loja no Relatório de Vendas**

| Step | Action | Data | Expected Result |
| --- | --- | --- | --- |
| 1 | O usuário abre o Relatório de Vendas. | | O relatório exibe as vendas de todas as lojas. |
| 2 | O usuário filtra por uma loja. | Loja Centro | Somente as vendas da Loja Centro são exibidas. |
| 3 | O usuário remove o filtro. | | As vendas de todas as lojas voltam a ser exibidas. |

Quando o mesmo teste precisa ser repetido com dados diferentes, ele sugere **um único teste com uma lista de dados** (o *dataset* do Xray), em vez de várias cópias quase iguais.

## Por que dá para confiar

Vale separar o que o sistema impede do que depende da inteligência artificial e, por isso, precisa do seu olhar.

**Travas do sistema**

- Nenhum teste é publicado sem confirmação de uma pessoa.
- A aprovação vale só para a versão revisada. Se o conteúdo mudar, é preciso aprovar de novo.
- Só histórias são aceitas para criar testes. Bugs, tarefas e épicos são recusados.
- Um teste reaproveitado mantém chave, título, passos e vínculos anteriores.
- O vínculo só é dado como concluído depois de conferido no Jira.
- Se uma criação ficar sem resposta, ela não é repetida automaticamente.

**O que depende da sua revisão**

- A interpretação da história, as dúvidas levantadas e a qualidade dos cenários.
- A busca por itens relacionados, que tem limites e pode não encontrar tudo.
- A cobertura apresentada, que é um planejamento: o Qualentis **não executa** os testes.

**Seus dados**

- As credenciais ficam em um arquivo no seu computador, fora do repositório. Nunca as envie pelo chat.
- O conteúdo das histórias é lido pela inteligência artificial do seu editor. Confira se as regras da sua empresa permitem esse uso.

## Como começar

**Você vai precisar de:**

- um computador com Windows, para usar o instalador;
- Cursor, ou VS Code com GitHub Copilot, com o chat em modo Agent;
- Jira Cloud e, para publicar, Xray Cloud (as versões em servidor próprio não são atendidas);
- o endereço do seu Jira, seu e-mail e um [token de API da Atlassian](https://id.atlassian.com/manage-profile/security/api-tokens);
- o Client ID e o Client Secret do Xray, somente se for publicar testes.

**Instalação:**

1. Baixe a pasta do projeto e dê dois cliques em **`Instalar Qualentis.cmd`**.
2. Preencha os dados pedidos. O acesso é conferido antes de a instalação terminar.
3. Abra o editor, habilite o servidor **Qualentis** nas configurações de MCP e abra o chat em modo Agent.
4. Faça um primeiro teste, trocando a chave por uma história sua:

> Consulte a PROJ-123 e apresente os critérios de aceitação.

Para atualizar, use **`Atualizar Qualentis.cmd`**: suas credenciais são mantidas. Para remover, use **`Desinstalar Qualentis.cmd`**: ele apaga também as credenciais e os rascunhos salvos na pasta instalada.

## O que pedir no dia a dia

| Quando você quer... | Diga algo como |
| --- | --- |
| Criar testes | "Gere os testes da PROJ-123." |
| Responder a uma dúvida | "Sobre a DU-01, o PO confirmou que o mínimo é 8 caracteres." |
| Ajustar um cenário | "No CT-02, separe o passo 3 em dois." |
| Publicar só uma parte | "Publique somente o CT-02 como um novo teste." |
| Reaproveitar um teste | "Reaproveite o teste PROJ-456 na história PROJ-123." |
| Continuar após uma falha | "Retome o mesmo rascunho." |

## Se algo der errado

| O que aconteceu | O que fazer |
| --- | --- |
| O Qualentis não aparece no editor | Reinicie o editor e veja se o servidor está habilitado nas configurações de MCP. |
| O Jira recusou o acesso | Confira o e-mail, se o token expirou e se sua conta enxerga a história. |
| A história não foi encontrada | Confira a chave e se ela está no site do Jira que você configurou. |
| A publicação parou no meio | Peça para retomar o mesmo rascunho. Não crie outro, para evitar testes duplicados. Se ele avisar que uma criação ficou incerta, confira no Jira e siga o [guia técnico](docs/guia-tecnico.md#recuperar-uma-publicação). |

## Para quem vai configurar ou desenvolver

O **[guia técnico](docs/guia-tecnico.md)** traz instalação manual, configuração, recuperação de falhas e limites.

# Regras de análise comercial

## Unidade e conciliação

O universo de unidades vem do Estoque. O PEP identifica a unidade; SAP identifica o produto. Auxiliares fornece tipologia por PEP. Vendas fornece tabela histórica, proposta, datas, Empresa Venda, gordura e comissão/prêmios.

Uma venda ativa precisa estar efetivada/vendida e não estar cancelada ou distratada. Como o `MATCH` do Resultado Comercial, a primeira ocorrência de venda ativa é usada para o PEP; duplicidades no universo atual são explicitadas na auditoria. Vendas de produtos fora do Estoque enviado são informativas e não compõem a carteira importada.

PEP duplicado no Estoque é erro bloqueante. Unidade vendida sem venda ativa, divergência de status ou ausência de valor/área ficam pendentes e fora dos indicadores realizados até conciliação. VPL ausente permanece pendente; não é substituído pelo VPL nominal nem por uma tabela histórica diferente.

## BP e resultado

Valores monetários são inteiros em centavos. Taxas internas são inteiras em partes por milhão. A referência segue as fórmulas da Base Unificada do Resultado Comercial:

```text
BP nominal da venda = tabela nominal histórica × (1 − gordura histórica + comissão total histórica − comissão-base)
BP VPL da venda = BP nominal da venda × tabela VPL histórica / tabela nominal histórica
Resultado nominal = proposta nominal − BP nominal
Resultado VPL real = proposta VPL − BP VPL
Resultado % = resultado / BP correspondente
```

A comissão total histórica usa a soma dos percentuais de comissão direta, faturada e prêmios, de acordo com a planilha. Valores efetivos de comissão/prêmio são exibidos como informação, sem descontá-los novamente do resultado.

Na simulação, comissão total = comissão informada + prêmio / proposta nominal. O BP é refeito com essa comissão. Comissão-base, futura e de formação do estoque vêm de Premissas; os padrões são 4%, 5% e 5%.

O VPL VWeb é proposta VPL / tabela VPL − 1, sem gordura ou ajuste de comissão. Esse indicador é diferente do VPL real ajustado pelo BP.

## Potencial do produto e nova proposta

O potencial reúne as propostas das vendas realizadas e o estoque ao BP ajustado. Estoque ao BP não cria ganho ou perda de preço por si só. A referência total inclui o BP das vendas e do estoque.

A nova proposta sai do estoque e entra nas vendas. Seu resultado substitui a contribuição anterior da unidade e sua referência também é substituída. A variação do resultado percentual do produto é mostrada em pontos percentuais. Percentuais agregados são sempre razões entre somas; nunca média dos percentuais das unidades.

## Similares e implantação

- Unidade tipo: mesma coluna do mesmo bloco; depois mesmo bloco e tipologia. Ordenação decrescente por data em cada prioridade, até dez vendas.
- Garden e cobertura: mesma tipologia e área aproximada (±20%), mais recentes primeiro. A ausência de similares é exibida.
- Estoque branco e vendidas azuis. A seleção em análise recebe destaque. VPL real em reais ou percentual aparece apenas para vendas efetivas; registros pendentes não recebem um resultado inventado.
- Colunas mostram andar e valor, sem repetir o número completo da unidade. A identificação da coluna fica na base. Colunas, coberturas e nomes têm posição e tamanho independentes.

## Persistência e segurança

As carteiras são privadas por RLS. Os papéis são consulta, edição e administração. Convites alteram membros da carteira, nunca permissões globais. Uma atualização só é aceita se `updated_at` ainda corresponde ao documento carregado. Não há publicação de imagens ou dados comerciais em mapas públicos nesta versão.


## Implantação e acesso

- Configuração mostra andar e final do PEP, com PEP completo no tooltip. A chave canônica da linha é o PEP, restrito ao produto; o vínculo legado é migrado sem inferir pela numeração da unidade.
- PEP ausente na nova importação permanece no quadro, sinalizado. Nunca reatribuir automaticamente. Um PEP não pode ocupar dois quadros; desfaça o vínculo anterior para mover.
- Permutante é cinza, integra a legenda e não recebe valores, não participa do estoque comercial nem de propostas. Pode ser criado manualmente sem PEP.
- Consulta da implantação exibe apenas inteiros (R$, R$/m² e %), com arredondamento visual. A precisão dos cálculos e dos valores persistidos não muda. O detalhe usa R$/m² BP (BP nominal histórico na venda; BP ajustado no estoque).
- Colunas, coberturas e nomes possuem oito alças de redimensionamento. Geometria usa uma composição de referência de 1000 unidades, escalada proporcionalmente em cada tela.
- Enquadramento do JPEG é salvo por produto: zoom, deslocamento X/Y, proporção da janela e cor das molduras. Mover o JPEG não muda o vínculo ou a posição dos quadros.
- Sem cadastro público ou exemplo na aplicação. O banco exige ID habilitado em app_private.authorized_users e sessão autenticada por senha nas carteiras com commercialApp. As políticas e os dados legados são preservados. A lista inicial mantém os três IDs existentes.
- Novos acessos: o administrador provisiona o usuário no Supabase, autoriza seu ID na tabela privada e compartilha a carteira. Um cadastro Auth isolado não autoriza acesso aos dados comerciais. Não há autorização por user_metadata.


## Recuperação de senha

O envio usa Supabase Auth com redirect_to fixo no domínio de produção. O retorno recovery é tratado antes da sessão normal; tokens são retirados da URL e mantidos somente em memória para atualizar a senha do próprio usuário. Não abre carteira nem concede autorização. Depois da troca, exige login por senha e continua validando o ID autorizado. Erros, link incompleto, expirado ou já utilizado oferecem nova solicitação. A mensagem de envio não confirma a existência do e-mail.

Em Supabase Auth → URL Configuration, Site URL deve ser https://acompanhamento-projetos-nu.vercel.app/ e o mesmo endereço deve estar autorizado nos Redirect URLs. Links antigos para localhost não são corrigidos retroativamente; solicitar novo link após atualizar.

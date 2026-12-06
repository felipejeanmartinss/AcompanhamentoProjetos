# Acompanhamento de Projetos

Aplicação interna de análise comercial de empreendimentos e simulação de propostas.

- Preserve a estrutura e a leitura do mockup aprovado.
- Valores monetários persistidos e calculados em centavos inteiros. Use as funções de `src/domain.js`.
- BP segue o Resultado Comercial: tabela × (1 − gordura + comissão total − comissão-base); BP VPL mantém a relação entre tabela VPL e nominal. Não desconte comissão novamente do resultado.
- Alterações em regras de negócio exigem testes e atualização de `docs/business-rules.md`.
- UI não acessa o banco diretamente: utilize `src/services/cloud.js`.
- Preserve RLS e dados existentes. Nunca inclua chaves secretas, planilhas reais ou dados de clientes no repositório.
- Rode `npm run check`, `npm test` e `npm run build` antes de publicar.
- `develop` e `main` contêm exclusivamente este aplicativo.

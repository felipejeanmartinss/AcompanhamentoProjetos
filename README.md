# Acompanhamento de Projetos

Aplicação interna de análise dos resultados comerciais de empreendimentos e simulação de novas propostas. A interface segue o mockup aprovado: Carteira, Resumo, Disponibilidade, Histórico, Simulação, Bases e Configurações.

## Executar e validar

Requer Node.js 22 ou superior, Chrome ou Edge atualizado. Não há dependências npm de execução nem leitura de Excel por CDN.

```sh
npm run dev
npm run check
npm test
npm run build
```

O servidor local usa `http://localhost:4173`. O build gera `dist/`.

## Começar

1. Entre com o e-mail e a senha de um ID autorizado no Supabase do Acompanhamento. Não há cadastro público nem modo de demonstração.
2. Em **Bases**, selecione o Resultado Comercial em `.xlsx` ou `.xlsm`, com as abas **Vendas**, **Estoque**, **Auxiliares** e **Premissas**.
3. Confira as pendências e confirme a substituição da carteira. Duplicidade de PEP no Estoque bloqueia a atualização; registros sem venda ativa conciliada são identificados e excluídos dos totais realizados.
4. Em **Configurações**, escolha o produto, importe o JPEG e ajuste posições e tamanhos de colunas, coberturas e nomes dos blocos. Cada coluna é independente.
5. Em **Simulação**, preencha os dados, confira proposta/tabela/BP e impacto no produto. Salve a defesa para reabri-la no Histórico.

Na construção, o quadro exibe o final do PEP e o tooltip mostra o código completo. Selecione Permutante para quadros sem base financeira. Arraste os elementos e suas alças para ajustar posições e tamanhos. O JPEG tem zoom, deslocamento, proporção e cor das molduras, salvos por produto.

## Dados e permissões

- O banco utilizado é exclusivamente o Supabase do Acompanhamento (`wzdfiofvnfxuohhsypqg`).
- Usuários e projetos anteriores são preservados. A nova aplicação utiliza `projects.config.commercialApp`; não apaga nem altera os dados anteriores fora dessa chave.
- Uma nova carteira cria um registro próprio e utiliza os membros e as políticas RLS já existentes. Administradores podem compartilhar a carteira com pessoas que já possuem acesso cadastrado.
- Somente a chave **publishable** está no cliente. Não há chave secreta ou `service_role` no código.
- Tokens ficam na sessão do navegador. A senha não é persistida. Atualizações usam controle de concorrência por `updated_at`; uma alteração simultânea exige recarregar antes de sobrescrever.
- Um checkpoint local em IndexedDB é feito antes da sincronização. Falhas de sincronização são informadas; a interface não afirma que a nuvem foi atualizada quando a gravação falha.
- A versão inicial armazena imagens e composição no documento privado da carteira. Use JPEGs moderados; o envio redimensiona para até 1920 pixels de largura.

## Vercel

`vercel.json` define uma aplicação estática, com `framework: null`, build `npm run build` e saída `dist`. Isso evita a configuração de um framework herdado. A publicação deve usar a raiz deste repositório.

O repositório não contém dados reais, planilhas, credenciais secretas ou arquivos do aplicativo financeiro anterior. As branches `main` e `develop` contêm a mesma aplicação.

## Regras e limites

Consulte [docs/business-rules.md](docs/business-rules.md). Valores são calculados em centavos inteiros e percentuais internos em partes por milhão. O resultado é uma análise comercial; a aplicação não emite aprovação automática.

O leitor nativo aceita XLSX/XLSM sem senha, até 30 MB, e não executa macros nem fórmulas. São usadas as abas brutas; Base Unificada, Painel e Resumo são calculados pela aplicação. Não é necessário enviar essas abas separadamente. Arquivos XLS antigos devem ser salvos como XLSX.

Pendências de VPL permanecem explícitas. O arredondamento por unidade pode produzir alguns centavos de diferença em relação à soma de fórmulas do Excel com mais casas decimais.

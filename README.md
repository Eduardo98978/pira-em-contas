# Pira em Contas

Relógio fiscal independente de Piracicaba (SP). O painel compara as despesas pagas pelo município com a arrecadação de impostos. Inclui gráficos, filtros de período e exportação em CSV.

## Fontes e estimativas

Os valores oficiais vêm dos [relatórios de execução orçamentária de Piracicaba](https://piracicaba.sp.gov.br/servicos/relatorio-resumido-de-execucao-orcamentaria-rreo/). A base desta versão cobre janeiro a junho de 2026. O modelo usa o perfil de cada bimestre do segundo semestre de 2025, ajustado pela variação do primeiro semestre de 2026. O relógio distribui os valores pelo tempo de cada bimestre no horário de Brasília. Fora de 2026, repete o perfil anual como simulação.

A atualização da base é manual. O movimento dos contadores representa uma estimativa. A diferença entre os dois totais não indica déficit, pois o município recebe outras receitas, como transferências e taxas.

## Execução local

Na raiz do repositório, execute `python -m http.server 8000 --directory dist` e acesse http://localhost:8000. O site usa HTML, CSS e JavaScript sem dependências externas.

## Publicação

A Vercel acompanha a branch **main** e publica o conteúdo de **dist**. O arquivo **model.js** contém os dados e as fórmulas. Ao incorporar um relatório novo, revise também as datas, os gráficos e a exportação em **app.js** e **index.html**.

As fontes Inter são distribuídas sob a licença [SIL OFL](dist/OFL.txt).

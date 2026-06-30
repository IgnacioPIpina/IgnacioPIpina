---
name: analise-balances-resultados
description: Use ao analisar balanços patrimoniais e demonstrações de resultados (DRE) de empresas — cálculo de indicadores financeiros (liquidez, endividamento, rentabilidade, margens), análise horizontal/vertical, e geração de relatórios de saúde financeira a partir de dados contábeis (planilhas, CSV, PDFs de balanço).
---

# Análise de Balanços e Resultados

Skill para analisar Balanço Patrimonial (BP) e Demonstração de Resultado do
Exercício (DRE) de uma empresa, calcular indicadores financeiros e produzir
um relatório de leitura rápida sobre a saúde financeira do negócio.

## Quando usar

- O usuário fornece um balanço patrimonial e/ou DRE (planilha, CSV, PDF ou
  texto) e pede análise, indicadores ou comparação entre períodos.
- O usuário pede para calcular índices como liquidez, endividamento,
  margens, ROE, ROA, etc.
- O usuário pede uma análise horizontal (evolução entre períodos) ou
  vertical (proporção sobre o total/receita).

## Fluxo de trabalho

1. **Coletar os dados**: identifique a fonte (planilha/CSV/PDF/texto colado).
   Extraia os valores das contas do Balanço Patrimonial (Ativo Circulante,
   Ativo Não Circulante, Passivo Circulante, Passivo Não Circulante,
   Patrimônio Líquido) e da DRE (Receita Líquida, CMV/CPV, Lucro Bruto,
   Despesas Operacionais, EBIT, Resultado Financeiro, Lucro Líquido).
   Se faltar alguma conta essencial, pergunte ao usuário antes de assumir
   valores.

2. **Organizar os dados** em uma estrutura tabular por período (ex.: colunas
   por ano/trimestre), preferencialmente em uma planilha/CSV de apoio dentro
   do projeto, para permitir comparação entre períodos.

3. **Calcular os indicadores** (ver `references/indicadores.md` para
   fórmulas e interpretação):
   - **Liquidez**: corrente, seca, geral, imediata.
   - **Endividamento/Estrutura de capital**: endividamento geral,
     composição do endividamento, imobilização do PL.
   - **Rentabilidade**: margem bruta, margem operacional, margem líquida,
     ROE, ROA.
   - **Análise vertical**: cada conta como % do Ativo Total (BP) ou da
     Receita Líquida (DRE).
   - **Análise horizontal**: variação % de cada conta entre períodos.

4. **Interpretar os resultados**: não apenas reportar números — explicar o
   que cada indicador sugere sobre liquidez, alavancagem e rentabilidade,
   destacando tendências e pontos de atenção (ex.: queda de margem,
   aumento de endividamento, liquidez corrente abaixo de 1).

5. **Apresentar o relatório**: resumo executivo (3-5 bullets), tabela de
   indicadores por período, e observações/riscos identificados. Use o
   `scripts/indicadores.py` como ponto de partida para os cálculos quando
   os dados estiverem em CSV.

## Recursos

- `references/indicadores.md` — fórmulas e faixas de referência dos
  principais indicadores financeiros.
- `scripts/indicadores.py` — script Python que lê um BP/DRE em CSV e
  calcula os indicadores automaticamente.

## Boas práticas

- Sempre declare as fórmulas usadas e a origem dos números (cite a conta
  do balanço/DRE), para que o usuário possa auditar o cálculo.
- Não invente contas ou valores ausentes; pergunte ou marque como "não
  informado".
- Ao comparar empresas/setores diferentes, avise sobre limitações da
  comparação (porte, setor, regime contábil).

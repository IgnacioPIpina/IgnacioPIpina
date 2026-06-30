/* ==========================================================================
   GRUPO MS HOLDING — DADOS DO DASHBOARD
   ==========================================================================
   Este arquivo concentra TODOS os dados financeiros usados pelo dashboard.
   Foi separado de app.js de propósito: para adicionar novos PDFs/exercícios
   no futuro, basta editar este arquivo (não é necessário mexer em app.js).

   COMO ADICIONAR NOVOS DADOS
   ---------------------------------------------------------------------
   1) Nova empresa do grupo:
      - Copie um bloco inteiro dentro de GROUP_DATA.companies (ex.: o bloco
        "treliacos") e ajuste id, nome, cor e os números.
      - Adicione o id da empresa em GROUP_DATA.overviewOrder (ordem em que
        aparece no gráfico geral do grupo).

   2) Novo ano de DRE/EBITDA de uma empresa já existente:
      - Adicione um novo objeto no array `historico` da empresa, seguindo o
        mesmo formato dos anos existentes (campos em branco podem ficar
        null quando o dado não estiver disponível no PDF).

   3) Novo Balanço Patrimonial:
      - Preencha (ou crie) o objeto `balanco` da empresa com saldoInicial e
        saldoFinal. Hoje só a Trelicamp tem balanço carregado.

   4) Notas/observações:
      - Cada empresa tem um array `notas`. Notas gerais do grupo (societário,
        patrimonial, sucessório) ficam em GROUP_DATA.notasGerais.

   Todos os valores monetários são em REAIS (R$), exceto onde o campo tiver
   sufixo "_MM" (milhões) — usado apenas no histórico mais antigo da
   Trelicamp, que veio de uma fonte já compilada em R$ milhões.
   ========================================================================== */

const GROUP_DATA = {
  meta: {
    grupo: "Grupo MS Holding",
    atualizadoEm: "30/06/2026",
    marcas: ["Trelicamp", "Aços Campinas", "Trelitubos", "Treliaços", "TGS Metais", "Plant & Properties"],
    fornecedoresMateriaPrima: ["ArcelorMittal", "CSN", "Gerdau", "AVB – Aço Verde do Brasil", "Grupo Simec"],
  },

  // Ordem de exibição no gráfico geral do grupo (do maior para o menor porte)
  overviewOrder: ["trelicamp", "acosCampinas", "trelitubos", "treliacos", "tgsMetais"],

  companies: {
    // ======================================================================
    // TRELICAMP
    // ======================================================================
    trelicamp: {
      id: "trelicamp",
      nome: "Trelicamp Indústria e Comércio Ltda",
      cnpj: "05.430.618/0001-05",
      cor: "#e31e24",
      fundada: 2003,
      sede: "Engenheiro Coelho/SP",
      descricao: "Fabricação de telas soldadas de aço, treliças, CA60 e tubos industriais. Foco em construção civil, com ampla linha pronta-entrega.",
      info: {
        empregados: 150,
        capacidadeTonAno: 60000,
        clientesAtivos: 2193,
        areaCobertaM2: 22061,
        areaTotalM2: 55000,
      },
      // Histórico de Receita/EBITDA em R$ milhões (fonte: EBITDA_Trelicamp.pdf)
      historico: [
        { ano: 2018, receitaBruta_MM: 51.80, receitaLiquida_MM: 41.36, cpv_MM: -34.12, lucroBruto_MM: 7.24, despVendas_MM: -3.12, despGA_MM: -1.51, ebit_MM: 2.61, da_MM: 0.86, ebitda_MM: 3.46, margemEbitda: 6.7 },
        { ano: 2019, receitaBruta_MM: 65.11, receitaLiquida_MM: 53.14, cpv_MM: -36.96, lucroBruto_MM: 16.18, despVendas_MM: -4.21, despGA_MM: -2.46, ebit_MM: 9.51, da_MM: 0.86, ebitda_MM: 10.36, margemEbitda: 15.9 },
        { ano: 2020, receitaBruta_MM: 155.58, receitaLiquida_MM: 126.75, cpv_MM: -76.77, lucroBruto_MM: 49.99, despVendas_MM: -5.90, despGA_MM: -3.47, ebit_MM: 40.61, da_MM: 0.86, ebitda_MM: 41.47, margemEbitda: 26.7 },
        { ano: 2021, receitaBruta_MM: 282.42, receitaLiquida_MM: 212.05, cpv_MM: -156.40, lucroBruto_MM: 55.65, despVendas_MM: -13.34, despGA_MM: -13.56, ebit_MM: 28.75, da_MM: 0.86, ebitda_MM: 29.61, margemEbitda: 10.5 },
        { ano: 2022, receitaBruta_MM: 268.64, receitaLiquida_MM: 201.57, cpv_MM: -156.02, lucroBruto_MM: 45.56, despVendas_MM: -14.72, despGA_MM: -6.98, ebit_MM: 23.86, da_MM: 0.78, ebitda_MM: 24.65, margemEbitda: 9.2 },
        { ano: 2023, receitaBruta_MM: 196.46, receitaLiquida_MM: 150.23, cpv_MM: -117.86, lucroBruto_MM: 32.37, despVendas_MM: -12.05, despGA_MM: -9.52, ebit_MM: 10.80, da_MM: 0.86, ebitda_MM: 11.66, margemEbitda: 5.9 },
        { ano: 2024, receitaBruta_MM: 226.63, receitaLiquida_MM: 175.69, cpv_MM: -131.69, lucroBruto_MM: 44.01, despVendas_MM: -13.63, despGA_MM: -13.63, ebit_MM: 16.75, da_MM: 0.84, ebitda_MM: 17.59, margemEbitda: 7.8 },
      ],
      // Receita líquida consolidada (Trelicamp + 1 empresa, conforme nota do
      // balanço "Empresas consolidaddas: 02") e volume de vendas — fonte:
      // apresentação institucional MS Holding, slide "Resultados".
      receitaConsolidada: [
        { ano: 2018, receitaLiquidaConsolidada_MM: 41.36, volumeVendasMilTon: 17.1 },
        { ano: 2019, receitaLiquidaConsolidada_MM: 53.14, volumeVendasMilTon: 18.9 },
        { ano: 2020, receitaLiquidaConsolidada_MM: 126.76, volumeVendasMilTon: 26.0 },
        { ano: 2021, receitaLiquidaConsolidada_MM: 212.83, volumeVendasMilTon: 21.9 },
        { ano: 2022, receitaLiquidaConsolidada_MM: 201.71, volumeVendasMilTon: 25.0 },
        { ano: 2023, receitaLiquidaConsolidada_MM: 180.92, volumeVendasMilTon: 26.1 },
        { ano: 2024, receitaLiquidaConsolidada_MM: 190.05, volumeVendasMilTon: 35.1 },
      ],
      // Balanço Patrimonial Sintético — Exercício 2025 (R$)
      balanco: {
        ano: 2025,
        saldoInicial: {
          ativoTotal: 112861288.85,
          ativoCirculante: 65252150.36,
          disponibilidades: 7175092.81,
          clientes: 32760424.07,
          estoques: 25299706.13,
          outrosAtivoCirc: 17033.35 + 13570.39, // adiantamentos + tributos a compensar (residual)
          ativoNaoCirculante: 47609138.49,
          passivoCirculante: 51291841.54,
          fornecedores: 40418632.64,
          obrigacoesTrabalhistas: 652126.50,
          obrigacoesTributarias: 3221082.40,
          outrasObrigacoesCirc: 7000000.00,
          passivoNaoCirculante: 3255233.05,
          patrimonioLiquido: 58314214.26,
          capitalSocial: 4400000.00,
          reservas: 47823703.35,
          resultadoExercicio: 6090510.91,
        },
        saldoFinal: {
          ativoTotal: 124347442.48,
          ativoCirculante: 73584361.92,
          disponibilidades: 20292959.62,
          clientes: 20352271.29,
          estoques: 24004457.41,
          outrosAtivoCirc: 1729448.42 + 1841430.77 + 5363794.41, // outras contas a receber + adiantamentos + tributos a compensar
          ativoNaoCirculante: 50763080.56,
          passivoCirculante: 66141823.18,
          fornecedores: 49000535.98,
          obrigacoesTrabalhistas: 2174286.35,
          obrigacoesTributarias: 7946665.72,
          outrasObrigacoesCirc: 7020335.13,
          passivoNaoCirculante: 2081205.29,
          patrimonioLiquido: 56124414.01,
          capitalSocial: 4400000.00,
          reservas: 47823703.35,
          resultadoExercicio: 3900710.66,
        },
        indicadores: {
          liquidezCorrenteInicial: 1.27,
          liquidezCorrenteFinal: 1.11,
          liquidezSecaFinal: 0.75,
          liquidezImediataFinal: 0.31,
          endividamentoGeralInicial: 48.3,
          endividamentoGeralFinal: 54.9,
          composicaoEndividamentoFinal: 96.95,
          plSobreAtivoFinal: 45.13,
        },
      },
      notas: [
        "Liquidez corrente caiu de 1,27 (início de 2025) para 1,11 (final) — o Passivo Circulante cresceu 29% (Fornecedores +21%, Obrigações Tributárias +147%), bem acima do crescimento do Ativo Circulante (+13%).",
        "O Patrimônio Líquido caiu R$ 2,19 milhões mesmo com lucro líquido de R$ 3,90 milhões no exercício — a conta \"Resultados Acumulados\" indica que o lucro de 2024 (R$ 6,09 milhões) saiu do PL, sugerindo distribuição de lucros aos sócios superior ao lucro gerado em 2025. Vale confirmar a contrapartida no passivo.",
        "Disponibilidades quase triplicaram (R$ 7,18 MM → R$ 20,29 MM), mas isso não evitou a queda da liquidez corrente porque o passivo circulante cresceu ainda mais.",
        "Margem EBITDA em tendência de queda desde o pico de 2020 (26,7%) — caiu para 5,9% em 2023, com recuperação parcial para 7,8% em 2024, ainda bem abaixo da média 2019-2021.",
        "Receita líquida 'consolidada' (institucional) diverge da Receita Líquida isolada da Trelicamp em 2023/2024 (diferença de R$ 15–30 MM) — provável soma com outra empresa do grupo (possivelmente Treliaços, que passou a operar de fato em 2024). A reconciliar.",
      ],
    },

    // ======================================================================
    // AÇOS CAMPINAS
    // ======================================================================
    acosCampinas: {
      id: "acosCampinas",
      nome: "Aços Campinas Comércio de Produtos Siderúrgicos Ltda",
      cor: "#1f8a4c",
      fundada: 1991,
      sede: "Campinas/SP",
      descricao: "Distribuição de aço com corte e dobra automatizados. Produtos: ferros CA50/CA60, cantoneiras, vigas, tubos e chapas. Foco em construção civil.",
      historico: [
        {
          ano: 2021, receitaBruta: 181035048.79, deducoes: -27838076.82, receitaLiquida: 153196971.97,
          cpv: -124341977.92, lucroBruto: 28854994.05,
          despVendas: -4218153.84, despGA: -5605015.79, despFinanceiras: -695827.49, despOperacionais: -10518997.12,
          lucroOperacional: 18335996.93, outrasReceitas: 10349.50, lair: 18346346.43,
          impostoRenda: -6244848.44, lucroLiquido: 12101497.99,
          ebit: 19031824.42, da: 79482.60, ebitda: 19111307.02, margemEbitda: 10.6,
        },
        {
          ano: 2022, receitaBruta: 140699599.47, deducoes: -25025418.13, receitaLiquida: 115674181.34,
          cpv: -97867217.60, lucroBruto: 17806963.74,
          despVendas: -4703939.36, despGA: -3965215.78, despFinanceiras: -528473.14, despOperacionais: -9197628.28,
          lucroOperacional: 8609335.46, outrasReceitas: 2285183.98, lair: 10894519.44,
          impostoRenda: -3680136.61, lucroLiquido: 7214382.83,
          ebit: 9137808.60, da: 100707.60, ebitda: 9238516.20, margemEbitda: 6.6,
        },
        {
          ano: 2023, receitaBruta: 105712612.90, deducoes: -18081648.26, receitaLiquida: 87630964.64,
          cpv: -71692655.71, lucroBruto: 15938308.93,
          despVendas: -5257684.95, despGA: -4034572.89, despFinanceiras: -540085.73, despOperacionais: -9832343.57,
          lucroOperacional: 6105965.36, outrasReceitas: 3313566.80, lair: 9419532.16,
          impostoRenda: -3178640.94, lucroLiquido: 6240891.22,
          ebit: 6646051.09, da: 100707.60, ebitda: 6746758.69, margemEbitda: 6.4,
        },
        {
          ano: 2024, receitaBruta: 127110404.31, deducoes: -23797525.13, receitaLiquida: 103312879.18,
          cpv: -83193710.50, lucroBruto: 20119168.68,
          despVendas: -6964155.67, despGA: -8152862.59, despFinanceiras: -83059.33, despOperacionais: -15200077.59,
          lucroOperacional: 4919091.09, outrasReceitas: 1718838.90, lair: 6637929.99,
          impostoRenda: -2238757.56, lucroLiquido: 4399172.43,
          ebit: 5002150.42, da: 83923.00, ebitda: 5086073.42, margemEbitda: 4.0,
        },
      ],
      notas: [
        "Pior trajetória de margem do grupo: receita bruta caiu 30% entre 2021 e 2024, EBITDA caiu 73% e a margem EBITDA foi de 10,6% para 4,0% — compressão de mais de 6 p.p. em 3 anos.",
        "Despesas Gerais e Administrativas mais que dobraram entre 2021 (R$ 5,6 MM) e 2024 (R$ 8,2 MM), mesmo com a receita caindo — pressão adicional sobre a margem.",
        "Um dos imóveis ligados a esta empresa (sítio em Sumaré/SP) aparece no diagnóstico patrimonial com penhora total registrada — ver notas societárias/patrimoniais do grupo.",
      ],
    },

    // ======================================================================
    // TRELITUBOS
    // ======================================================================
    trelitubos: {
      id: "trelitubos",
      nome: "Trelitubos Indústria e Comércio Ltda",
      cnpj: "40.144.349/0001-11",
      cor: "#c81e2c",
      fundada: 2020,
      sede: "Jacutinga/MG",
      descricao: "Metalúrgica especializada em conformação de tubos, corte de chapas, vergalhões CA50, telhas galvalume e chapas em blanck. Primeira planta industrial do município.",
      historico: [
        {
          ano: 2021, receitaBruta: 21599, deducoes: -10342, receitaLiquida: 11257,
          cpv: -12568, lucroBruto: -1312, despGA: -291636, despFinanceiras: -837,
          ebit: -292947, da: 5870, ebitda: -287078, outrasReceitas: 1205,
          lair: -292579, impostoRenda: -691, lucroLiquido: -293270,
          margemBruta: -11.7, margemEbitda: -2550.3, margemLiquida: -2605.3,
        },
        {
          ano: 2022, receitaBruta: 2051468, deducoes: -457503, receitaLiquida: 1593965,
          cpv: -1266965, lucroBruto: 327000, despGA: -464345, despFinanceiras: 0,
          ebit: -137345, da: 19000, ebitda: -118345, outrasReceitas: 0,
          lair: -137345, impostoRenda: 0, lucroLiquido: -137345,
          margemBruta: 20.5, margemEbitda: -7.4, margemLiquida: -8.6,
        },
        {
          ano: 2023, receitaBruta: 4940314, deducoes: -1042089, receitaLiquida: 3898225,
          cpv: -3323868, lucroBruto: 574357, despGA: -1157296, despFinanceiras: 0,
          ebit: -582939, da: 69207, ebitda: -513731, outrasReceitas: 0,
          lair: -582939, impostoRenda: 0, lucroLiquido: -582939,
          margemBruta: 14.7, margemEbitda: -13.2, margemLiquida: -15.0,
        },
        {
          ano: 2024, receitaBruta: 40983997, deducoes: -9684714, receitaLiquida: 31299283,
          cpv: -31061709, lucroBruto: 237574, despGA: -4594643, despFinanceiras: -2644583,
          ebit: -4357069, da: 151341, ebitda: -4205728, outrasReceitas: 3982007,
          lair: -3019645, impostoRenda: 0, lucroLiquido: -3019645,
          margemBruta: 0.8, margemEbitda: -13.4, margemLiquida: -9.6,
        },
        {
          // DRE 2025 (exercício fechado) — fonte: DRE_2025_Trelitubos.pdf
          ano: 2025, receitaBruta: 77360652.22, deducoes: -18573895.89, receitaLiquida: 58786756.33,
          cpv: -53628581.24, lucroBruto: 5158175.09,
          despOperacionais: -8806077.94, ebit: -3647902.85, da: 230386.90,
          creditoPresumidoICMS: 6921241.06, receitasFinanceiras: 463791.12,
          despFinanceiras: -2068412.84, despTributarias: -212582.14, despNaoDedutiveis: -8220.00,
          provisoesIRCSLL: -592239.23,
          lucroLiquido: 855675.12,
          ebitda: -3417515.95, // EBIT + D&A, sem considerar o crédito de ICMS
          margemBruta: 8.8, margemEbitda: -5.8, margemLiquida: 1.46,
          destaque: true,
        },
      ],
      notas: [
        "Em crescimento acelerado: receita bruta praticamente dobrou a cada ano desde 2022 (R$ 2,05 MM → R$ 4,94 MM → R$ 40,98 MM → R$ 77,36 MM em 2025).",
        "Ponto crítico de 2025: o EBIT operacional (sem créditos fiscais) foi NEGATIVO em R$ 3,65 milhões. A empresa só fechou o ano com lucro líquido positivo (R$ 855,7 mil) graças ao Crédito Presumido de ICMS de R$ 6,92 milhões — um benefício fiscal, não receita de venda recorrente garantida.",
        "Sem o crédito de ICMS, o resultado de 2025 teria sido fortemente negativo — mesmo padrão de dependência de incentivo fiscal observado em 2021-2024 (margens EBITDA sempre negativas).",
        "Existe um arquivo de 'prévia' rotulado como exercício 01/01/2026 a 31/12/2026 com números bem menores (receita bruta R$ 34,1 MM) — inconsistente com a data atual e com este DRE 2025 fechado. Provavelmente um rótulo de sistema equivocado ou uma prévia parcial; não foi incluído nos gráficos para evitar confusão. A confirmar com a contabilidade.",
      ],
    },

    // ======================================================================
    // TRELIAÇOS
    // ======================================================================
    treliacos: {
      id: "treliacos",
      nome: "Treliaços Indústria e Comércio Ltda",
      cor: "#2e7d4f",
      descricao: "Empresa do grupo em fase de consolidação operacional — salto expressivo de receita e rentabilidade entre 2023 e 2024.",
      historico: [
        {
          ano: 2023, parcial: true, receitaBruta: 1642366.08, deducoes: -359169.95, receitaLiquida: 1283196.13,
          cpv: -1239055.67, lucroBruto: 44140.46, despGA: -53082.34,
          ebit: -8941.88, outrasReceitas: 0, lair: -8941.88, impostoRenda: 0, lucroLiquido: -8941.88,
          da: 56.70, ebitda: -8885.18,
          margemBruta: 2.7, margemEbitda: -0.5, margemLiquida: -0.5,
        },
        {
          ano: 2024, receitaBruta: 19027532.89, deducoes: -4109674.29, receitaLiquida: 14917858.60,
          cpv: -12751070.85, lucroBruto: 2166787.75, despGA: -1048994.13,
          ebit: 1117793.62, outrasReceitas: 1461521.55, lair: 2579315.17, impostoRenda: -858967.17, lucroLiquido: 1720348.00,
          da: 2423.53, ebitda: 1120217.15,
          margemBruta: 11.4, margemEbitda: 5.9, margemLiquida: 9.0,
        },
      ],
      notas: [
        "2023 corresponde a um período parcial (empresa em ramp-up/início de operação) — receita de apenas R$ 1,64 MM e resultado praticamente zero.",
        "Em 2024 a empresa decola: receita multiplicada por ~11,6x, virando lucrativa com margem líquida de 9,0% — a melhor evolução entre as empresas novas do grupo, sem depender de créditos fiscais extraordinários relevantes.",
      ],
    },

    // ======================================================================
    // TGS METAIS
    // ======================================================================
    tgsMetais: {
      id: "tgsMetais",
      nome: "TGS Metais Indústria e Comércio Ltda",
      cnpj: "46.971.019/0001-86",
      cor: "#6b6b6b",
      sede: "Volta Redonda/RJ",
      descricao: "Novo investimento do grupo: planta em Volta Redonda/RJ (11.000 m² de terreno, 4.000 m² de construção, capacidade de 48.000 ton/ano), com start-up em 05/05/2025. Em 2025 a empresa ainda está pré-operacional.",
      info: {
        terrenoM2: 11000,
        construcaoM2: 4000,
        capacidadeTonAno: 48000,
        startUp: "05/05/2025",
        previsaoEmpregos2023: 30,
      },
      historico: [
        {
          ano: 2025, preOperacional: true,
          receitas: 31.98, despesas: -269769.47, lucroLiquido: -269737.49,
          despesasDetalhe: {
            "Despesas Mensais (água/energia)": 35977.54,
            "Material de expediente": 9873.99,
            "Manutenção predial": 2325.00,
            "Depreciação/Amortização": 23172.38,
            "Serviços de Terceiros - PJ": 45214.08,
            "Serviços Contábeis": 18125.29,
            "Auditoria e Consultoria": 31240.94,
            "Vigilância e Segurança": 39460.48,
            "Material de Uso e Consumo": 10073.32,
            "Apoio Administrativo": 35625.38,
            "Despesas Financeiras/Tarifas": 1139.00,
            "Impostos e Taxas": 17542.07,
          },
        },
      ],
      notas: [
        "Empresa pré-operacional em 2025 — sem receita de vendas, apenas despesas administrativas/societárias (contábeis, auditoria, segurança) enquanto aguarda o start-up da planta de Volta Redonda (05/05/2025).",
        "Prejuízo de R$ 269,7 mil em 2025 é esperado nesta fase pré-operacional e deve ser monitorado contra o orçamento de implantação.",
      ],
    },
  },

  // Estrutura societária simplificada (fonte: Diagnóstico Patrimonial, set/2025)
  // Percentuais a confirmar via certidões/contratos sociais (apontado como
  // pendência no próprio diagnóstico).
  estruturaSocietaria: {
    socios: [
      { id: "moyses", nome: "Moyses Antônio dos Santos" },
      { id: "sonia", nome: "Sônia (cônjuge, comunhão total de bens)" },
      { id: "tulio", nome: "Túlio (filho, separação total de bens)" },
      { id: "elias", nome: "Elias" },
    ],
    holding: { id: "msHolding", nome: "MS Holding Participações e Administração LTDA.", participacoes: [
      { socio: "moyses", pct: 84.48 },
      { socio: "sonia", pct: 15.02 },
    ]},
    participacoesHolding: [
      { empresa: "trelicamp", pct: 3.54 },
      { empresa: "grupoTGS_Plant_Trelitubos", pct: 96.46, nota: "TGS Metais, Plant & Properties e Trelitubos (estrutura compartilhada com Wealth Partners Steel, de Túlio)" },
    ],
    participacoesDiretasMoyses: [
      { empresa: "mauricioLattaro", pct: 50, nota: "Quotas bloqueadas judicialmente (divórcio litigioso de sócio)" },
      { empresa: "parqueOrquideas", pct: 0.5, nota: "Quotas bloqueadas judicialmente (divórcio litigioso de sócio)" },
      { empresa: "treliacosAcosCampinas", pct: 99, nota: "Restante (1%) com Elias" },
    ],
    participacaoTulio: [
      { empresa: "wealthPartnersSteel", pct: 100, nota: "Holding paralela com participação cruzada em TGS Metais/Plant & Properties/Trelitubos" },
    ],
  },

  notasGerais: [
    {
      categoria: "Financeiro (Grupo)",
      itens: [
        "Compressão de margens generalizada nas empresas maduras (Trelicamp e Aços Campinas) desde o pico de 2020-2021, típico do fim do ciclo de alta de preços do aço.",
        "O grupo está em expansão agressiva (Treliaços, Trelitubos e TGS Metais simultaneamente em rampa de crescimento ou pré-operação) justamente quando a geração de caixa das operações legadas está mais fraca — atenção à necessidade de aporte cruzado entre empresas.",
        "Mais de uma empresa do grupo (Trelitubos) depende de créditos fiscais (Crédito Presumido de ICMS) para reportar lucro líquido positivo — o resultado operacional puro ainda é negativo.",
      ],
    },
    {
      categoria: "Societário",
      itens: [
        "Necessário identificar quais empresas são operacionais e quais são imobiliárias.",
        "Confirmar a existência (ou não) de Acordo de Sócios para cada empresa do grupo.",
        "Necessário verificar empréstimos, AFACs e eventuais concessões de crédito entre as empresas do grupo antes de qualquer doação/reorganização societária.",
        "Quotas do Sr. Maurício em 'Mauricio Lattaro Empreendimentos Imobiliários' e 'Parque das Orquídeas SPE' estão bloqueadas judicialmente por divórcio litigioso.",
      ],
    },
    {
      categoria: "Patrimonial / Sucessório",
      itens: [
        "Crédito de aproximadamente R$ 7 milhões no IR de Moyses, advindo de empréstimo a uma sociedade não identificada.",
        "Trelicamp não está lançada no Imposto de Renda de Moyses, apesar de ele ter entrado na sociedade em 2019.",
        "Diversos imóveis (cerca de 20 matrículas) com restrições: hipotecas, alienação fiduciária e penhoras — inclusive um imóvel ligado à própria 'Aços Campinas' (sítio em Sumaré/SP) com penhora total registrada.",
        "Diversos ativos de propriedade da Sra. Sônia aparecem lançados no IR do Sr. Moyses — motivo a esclarecer.",
        "Necessário retificar a declaração de Imposto de Renda do Sr. Moyses e iniciar formalmente o planejamento patrimonial e sucessório.",
      ],
    },
  ],
};

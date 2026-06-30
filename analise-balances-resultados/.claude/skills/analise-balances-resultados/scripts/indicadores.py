#!/usr/bin/env python3
"""Calcula indicadores financeiros a partir de um CSV de Balanco/DRE.

Formato esperado do CSV (uma conta por linha, um periodo por coluna):

    conta,2024,2025
    ativo_circulante,100000,120000
    estoques,20000,25000
    disponibilidades,15000,18000
    realizavel_longo_prazo,5000,6000
    ativo_nao_circulante,200000,210000
    passivo_circulante,60000,70000
    passivo_nao_circulante,80000,75000
    patrimonio_liquido,165000,191000
    receita_liquida,300000,330000
    lucro_bruto,120000,135000
    ebit,60000,70000
    lucro_liquido,40000,48000

Linhas ausentes sao ignoradas; indicadores que dependem delas nao sao
calculados para esse periodo.

Uso:
    python indicadores.py balanco.csv
"""
import csv
import sys


def carregar(caminho):
    with open(caminho, newline="", encoding="utf-8") as f:
        leitor = csv.reader(f)
        linhas = list(leitor)

    cabecalho = linhas[0]
    periodos = cabecalho[1:]
    dados = {}
    for linha in linhas[1:]:
        if not linha or not linha[0].strip():
            continue
        conta = linha[0].strip()
        valores = {}
        for periodo, valor in zip(periodos, linha[1:]):
            try:
                valores[periodo] = float(valor)
            except ValueError:
                valores[periodo] = None
        dados[conta] = valores
    return periodos, dados


def get(dados, conta, periodo):
    return dados.get(conta, {}).get(periodo)


def div(a, b):
    if a is None or b in (None, 0):
        return None
    return a / b


def calcular(periodos, dados):
    resultado = {}
    for p in periodos:
        ativo_circulante = get(dados, "ativo_circulante", p)
        estoques = get(dados, "estoques", p)
        disponibilidades = get(dados, "disponibilidades", p)
        realizavel_lp = get(dados, "realizavel_longo_prazo", p)
        ativo_nao_circulante = get(dados, "ativo_nao_circulante", p)
        passivo_circulante = get(dados, "passivo_circulante", p)
        passivo_nao_circulante = get(dados, "passivo_nao_circulante", p)
        patrimonio_liquido = get(dados, "patrimonio_liquido", p)
        receita_liquida = get(dados, "receita_liquida", p)
        lucro_bruto = get(dados, "lucro_bruto", p)
        ebit = get(dados, "ebit", p)
        lucro_liquido = get(dados, "lucro_liquido", p)

        ativo_total = None
        if ativo_circulante is not None and ativo_nao_circulante is not None:
            ativo_total = ativo_circulante + ativo_nao_circulante

        passivo_total = None
        if passivo_circulante is not None and passivo_nao_circulante is not None:
            passivo_total = passivo_circulante + passivo_nao_circulante

        indicadores = {
            "liquidez_corrente": div(ativo_circulante, passivo_circulante),
            "liquidez_seca": div(
                None
                if ativo_circulante is None or estoques is None
                else ativo_circulante - estoques,
                passivo_circulante,
            ),
            "liquidez_geral": div(
                None
                if ativo_circulante is None or realizavel_lp is None
                else ativo_circulante + realizavel_lp,
                passivo_total,
            ),
            "liquidez_imediata": div(disponibilidades, passivo_circulante),
            "endividamento_geral": div(passivo_total, ativo_total),
            "composicao_endividamento": div(passivo_circulante, passivo_total),
            "margem_bruta": div(lucro_bruto, receita_liquida),
            "margem_operacional": div(ebit, receita_liquida),
            "margem_liquida": div(lucro_liquido, receita_liquida),
            "roe": div(lucro_liquido, patrimonio_liquido),
            "roa": div(lucro_liquido, ativo_total),
        }
        resultado[p] = indicadores
    return resultado


def imprimir(periodos, resultado):
    nomes = list(next(iter(resultado.values())).keys()) if resultado else []
    largura = max(len(n) for n in nomes) if nomes else 0
    cabecalho = "indicador".ljust(largura) + "".join(p.rjust(14) for p in periodos)
    print(cabecalho)
    print("-" * len(cabecalho))
    for nome in nomes:
        linha = nome.ljust(largura)
        for p in periodos:
            valor = resultado[p][nome]
            texto = f"{valor:.2%}" if valor is not None and nome != "liquidez_corrente" and "liquidez" not in nome else (
                f"{valor:.2f}" if valor is not None else "n/d"
            )
            linha += texto.rjust(14)
        print(linha)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Uso: python indicadores.py <arquivo.csv>")
        sys.exit(1)

    periodos, dados = carregar(sys.argv[1])
    resultado = calcular(periodos, dados)
    imprimir(periodos, resultado)

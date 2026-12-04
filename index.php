<?php
require_once __DIR__ . '/Api/autenticacao.php';

if (!estaLogado()) {
    header('Location: login.php');
    exit;
}

header('Cache-Control: no-store');
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#202938">
    <title>NOVA OS | Painel de Estoque</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="app-shell">
        <header class="topbar">
            <a class="brand" href="#" aria-label="NOVA OS - Painel">
                <span class="brand-mark">N</span>
                <span>NOVA OS</span>
            </a>

            <nav class="main-nav" aria-label="Navegação principal">
                <button class="nav-link active" type="button" data-view="dashboard">Painel</button>
                <button class="nav-link" type="button" data-view="cadastro">Cadastrar produto</button>
                <button class="nav-link" type="button" data-view="estoque">Estoque completo</button>
                <button class="nav-link" type="button" data-view="retirada">Retirar produto</button>
                <button class="nav-link" type="button" data-view="reposicao">Repor estoque</button>
                <button class="nav-link" type="button" data-view="historico">Histórico</button>
            </nav>

            <div class="topbar-status">
                <span class="status-dot"></span>
                Sistema local
            </div>
        </header>

        <main class="main-content">
            <section class="view active" id="view-dashboard">
                <div class="page-heading">
                    <div>
                        <p class="eyebrow">VISÃO GERAL</p>
                        <h1>Painel do Estoque de Emergência</h1>
                        <p class="page-subtitle">Acompanhe os níveis de estoque e identifique rapidamente o que precisa de reposição.</p>
                    </div>
                    <button class="button button-secondary" id="btnAtualizar" type="button">
                        <span aria-hidden="true">↻</span> Atualizar dados
                    </button>
                </div>

                <div class="alert-banner" id="alertaEstoque" hidden>
                    <span class="alert-icon" aria-hidden="true">!</span>
                    <div>
                        <strong id="textoAlerta">Atenção: existem produtos abaixo do estoque mínimo.</strong>
                        <span>Confira os itens sinalizados e programe a reposição.</span>
                    </div>
                </div>

                <div class="stats-grid">
                    <article class="stat-card">
                        <span class="stat-label">Produtos cadastrados</span>
                        <strong class="stat-value" id="totalProdutos">—</strong>
                        <span class="stat-foot">Itens diferentes no sistema</span>
                    </article>
                    <article class="stat-card">
                        <span class="stat-label">Estoque normal</span>
                        <strong class="stat-value green-text" id="totalNormais">—</strong>
                        <span class="stat-foot">Acima do mínimo</span>
                    </article>
                    <article class="stat-card">
                        <span class="stat-label">Estoque baixo</span>
                        <strong class="stat-value red-text" id="totalBaixos">—</strong>
                        <span class="stat-foot">No mínimo ou abaixo dele</span>
                    </article>
                    <article class="stat-card">
                        <span class="stat-label">Unidades disponíveis</span>
                        <strong class="stat-value" id="totalUnidades">—</strong>
                        <span class="stat-foot">Soma das quantidades cadastradas</span>
                    </article>
                </div>

                <section class="section-block">
                    <div class="section-heading">
                        <div>
                            <h2>Situação por produto</h2>
                            <p>Os cartões vermelhos indicam itens que precisam de atenção.</p>
                        </div>
                        <button class="text-button" type="button" data-view="estoque">Ver todos os produtos →</button>
                    </div>
                    <div class="product-grid" id="painelProdutos">
                        <div class="loading-state">Carregando produtos...</div>
                    </div>
                </section>

                <section class="section-block orders-preview">
                    <div class="section-heading">
                        <div>
                            <h2>Pedidos de reposição</h2>
                            <p>Área reservada para acompanhar solicitações e seus status.</p>
                        </div>
                    </div>
                    <div class="integration-note">
                        <span class="note-icon" aria-hidden="true">i</span>
                        <p>O painel de pedidos será conectado na próxima etapa, usando a API de pedidos. Os dados de estoque acima já são carregados do seu banco de dados.</p>
                    </div>
                </section>
            </section>

            <section class="view" id="view-cadastro">
                <div class="page-heading">
                    <div>
                        <p class="eyebrow">CADASTRO</p>
                        <h1>Cadastrar produto</h1>
                        <p class="page-subtitle">Adicione um item ao estoque de emergência.</p>
                    </div>
                </div>

                <div class="form-card">
                    <form id="productForm">
                        <div class="form-grid">
                            <div class="field">
                                <label for="codigo">Código do produto</label>
                                <input type="text" id="codigo" placeholder="Ex.: PROD-001" required>
                            </div>
                            <div class="field">
                                <label for="nome">Nome do produto</label>
                                <input type="text" id="nome" placeholder="Nome do produto" required>
                            </div>
                            <div class="field">
                                <label for="quantidade">Quantidade atual</label>
                                <input type="number" id="quantidade" min="0" step="1" placeholder="0" required>
                            </div>
                            <div class="field">
                                <label for="estoque_minimo">Estoque mínimo</label>
                                <input type="number" id="estoque_minimo" min="0" step="1" placeholder="0" required>
                            </div>
                        </div>
                        <p id="mensagem" class="form-message" role="status" aria-live="polite"></p>
                        <div class="form-actions">
                            <button class="button button-primary" type="submit" id="btnSalvar">Salvar produto</button>
                            <button class="button button-secondary" type="button" data-view="dashboard">Cancelar</button>
                        </div>
                    </form>
                </div>
            </section>

            <section class="view" id="view-estoque">
                <div class="page-heading">
                    <div>
                        <p class="eyebrow">INVENTÁRIO</p>
                        <h1>Estoque completo</h1>
                        <p class="page-subtitle">Consulte todos os produtos cadastrados e suas quantidades.</p>
                    </div>
                    <button class="button button-primary" type="button" data-view="cadastro">+ Cadastrar produto</button>
                </div>

                <div class="table-card">
                    <div class="table-toolbar">
                        <label class="search-box" for="filtroProdutos">
                            <span aria-hidden="true">⌕</span>
                            <input type="search" id="filtroProdutos" placeholder="Buscar por nome ou código...">
                        </label>
                        <span class="result-count" id="quantidadeResultados"></span>
                    </div>
                    <div class="table-scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th>Código</th>
                                    <th>Produto</th>
                                    <th>Quantidade</th>
                                    <th>Estoque mínimo</th>
                                    <th>Situação</th>
                                </tr>
                            </thead>
                            <tbody id="tabelaProdutos">
                                <tr><td colspan="5" class="empty-cell">Carregando produtos...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
        
<section class="view" id="view-retirada">

    <div class="page-heading">
        <div>
            <p class="eyebrow">MOVIMENTAÇÃO DE ESTOQUE</p>
            <h1>Retirar produto</h1>
            <p class="page-subtitle">
                Registre a saída de unidades do estoque.
            </p>
        </div>
    </div>

    <div class="form-card">
        <form id="retiradaForm">

            <div class="form-grid">

                <div class="field">
                    <label for="produtoRetirada">Produto</label>
                    <select id="produtoRetirada" required>
                        <option value="">Selecione um produto</option>
                    </select>
                </div>

                <div class="field">
                    <label>Estoque disponível</label>
                    <input type="text" id="estoqueDisponivel" readonly>
                </div>

                <div class="field">
                    <label for="quantidadeRetirada">Quantidade a retirar</label>
                    <input type="number" id="quantidadeRetirada" min="1" step="1" required>
                </div>

                <div class="field">
                    <label for="estoqueRestante">Estoque após retirada</label>
                    <input type="text" id="estoqueRestante" readonly>
                </div>

                <div class="field">
                    <label for="responsavelRetirada">Responsável pela retirada</label>
                    <input type="text" id="responsavelRetirada" maxlength="150" required>
                </div>

            </div>

            <p id="mensagemRetirada" class="form-message"></p>

            <div class="form-actions">
                <button class="button button-primary" type="submit" id="btnRetirar">
                    Confirmar retirada
                </button>

                <button class="button button-secondary" type="button" data-view="dashboard">
                    Cancelar
                </button>
            </div>

        </form>
    </div>

</section>

<section class="view" id="view-historico">

    <div class="page-heading">
        <div>
            <p class="eyebrow">MOVIMENTAÇÕES DE ESTOQUE</p>
            <h1>Histórico de movimentações</h1>
            <p class="page-subtitle">
                Acompanhe todas as entradas e saídas de produtos do estoque.
            </p>
        </div>

        <button class="button button-secondary"
                id="btnAtualizarHistorico" type="button">
            Atualizar histórico
        </button>
    </div>

    <div class="table-card">

        <div class="table-toolbar">
            <label class="search-box">
                <input type="search"
                       id="filtroHistorico"
                       placeholder="Buscar produto ou responsável...">
            </label>
            <select id="tipoMovimentacao">
                <option value="todos">Todas as movimentações</option>
                <option value="entrada">Entradas</option>
                <option value="saida">Saídas</option>
            </select>
            <span id="totalRetiradas" class="result-count"></span>
        </div>

        <div class="table-scroll">
            <table>
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Produto</th>
                        <th>Tipo</th>
<th>Quantidade</th>
                        <th>Responsável</th>
                        <th>Data e hora</th>
                    </tr>
                </thead>

                <tbody id="tabelaHistorico">
                    <tr>
                        <td colspan="6" class="empty-cell">
                            Carregando histórico...
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

    </div>

</section>

<section class="view" id="view-reposicao">

    <div class="page-heading">
        <div>
            <p class="eyebrow">MOVIMENTAÇÃO DE ESTOQUE</p>
            <h1>Repor estoque</h1>
            <p class="page-subtitle">
                Registre a entrada de novas unidades no estoque.
            </p>
        </div>
    </div>

    <div class="form-card">
        <form id="reposicaoForm">

            <div class="form-grid">

                <div class="field">
                    <label for="produtoReposicao">Produto</label>
                    <select id="produtoReposicao" required>
                        <option value="">Selecione um produto</option>
                    </select>
                </div>

                <div class="field">
                    <label>Estoque atual</label>
                    <input type="text" id="estoqueAtualReposicao" readonly>
                </div>

                <div class="field">
                    <label for="quantidadeReposicao">Quantidade a adicionar</label>
                    <input type="number" id="quantidadeReposicao" min="1" step="1" required>
                </div>

                <div class="field">
                    <label>Estoque após reposição</label>
                    <input type="text" id="estoqueFinalReposicao" readonly>
                </div>

                <div class="field">
                    <label for="responsavelReposicao">Responsável pela reposição</label>
                    <input type="text" id="responsavelReposicao" maxlength="150" required>
                </div>

            </div>

            <p id="mensagemReposicao" class="form-message"></p>

            <div class="form-actions">

                <button class="button button-primary" type="submit" id="btnRepor">
                    Confirmar reposição
                </button>

                <button class="button button-secondary" type="button" data-view="dashboard">
                    Cancelar
                </button>

            </div>

        </form>
    </div>

</section>
        
    </main>

        <footer class="taskbar">
            <button id="startButton" type="button">NOVA</button>
            <div class="clock">
                <span id="clock">00:00:00</span>
                <span id="date">00/00/0000</span>
            </div>
        </footer>

        <aside class="start-menu" id="startMenu" hidden>
            <h2>Aplicativos</h2>
            <button type="button" data-view="dashboard">Painel de estoque</button>
            <button type="button" data-view="cadastro">Cadastrar produto</button>
            <button type="button" data-view="estoque">Estoque completo</button>
        </aside>
    </div>

    <script src="script.js"></script>
</body>
</html>

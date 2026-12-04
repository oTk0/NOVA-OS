// NOVA OS - Painel de estoque
// A API existente continua sendo utilizada: Api/produtos.php

const API_PRODUTOS = "Api/produtos.php";
let produtosCarregados = [];

function atualizarRelogio() {
    const agora = new Date();
    document.getElementById("clock").textContent = agora.toLocaleTimeString("pt-BR");
    document.getElementById("date").textContent = agora.toLocaleDateString("pt-BR");
}
atualizarRelogio();
setInterval(atualizarRelogio, 1000);

// Navegação entre as telas
function abrirTela(nomeTela) {
    document.querySelectorAll(".view").forEach((tela) => tela.classList.remove("active"));
    document.querySelectorAll(".nav-link").forEach((botao) => {
        botao.classList.toggle("active", botao.dataset.view === nomeTela);
    });

    const telaSelecionada = document.getElementById(`view-${nomeTela}`);
    if (telaSelecionada) telaSelecionada.classList.add("active");

    document.getElementById("startMenu").hidden = true;

    if (nomeTela === "estoque") renderizarTabela(produtosCarregados);
}

document.querySelectorAll("[data-view]").forEach((botao) => {
    botao.addEventListener("click", () => abrirTela(botao.dataset.view));
});

// Menu NOVA
const botaoIniciar = document.getElementById("startButton");
const menuIniciar = document.getElementById("startMenu");

botaoIniciar.addEventListener("click", () => {
    menuIniciar.hidden = !menuIniciar.hidden;
});

// Elementos do painel
const painelProdutos = document.getElementById("painelProdutos");
const tabelaProdutos = document.getElementById("tabelaProdutos");

function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

function estaComEstoqueBaixo(produto) {
    return Number(produto.quantidade) <= Number(produto.estoque_minimo);
}

function renderizarResumo(produtos) {
    const baixos = produtos.filter(estaComEstoqueBaixo).length;
    const normais = produtos.length - baixos;
    const unidades = produtos.reduce((total, produto) => total + Number(produto.quantidade || 0), 0);

    document.getElementById("totalProdutos").textContent = produtos.length;
    document.getElementById("totalNormais").textContent = normais;
    document.getElementById("totalBaixos").textContent = baixos;
    document.getElementById("totalUnidades").textContent = unidades.toLocaleString("pt-BR");

    const alerta = document.getElementById("alertaEstoque");
    alerta.hidden = baixos === 0;
    document.getElementById("textoAlerta").textContent =
        baixos === 1
            ? "Atenção: 1 produto está no estoque mínimo ou abaixo dele."
            : `Atenção: ${baixos} produtos estão no estoque mínimo ou abaixo dele.`;
}

function renderizarCartoes(produtos) {
    painelProdutos.replaceChildren();

    if (produtos.length === 0) {
        painelProdutos.appendChild(criarElemento("div", "empty-state", "Nenhum produto cadastrado ainda."));
        return;
    }

    produtos.forEach((produto) => {
        const quantidade = Number(produto.quantidade || 0);
        const minimo = Number(produto.estoque_minimo || 0);
        const baixo = estaComEstoqueBaixo(produto);
        const percentual = minimo > 0 ? Math.min((quantidade / minimo) * 100, 100) : (quantidade > 0 ? 100 : 0);

        const cartao = criarElemento("article", `product-card ${baixo ? "is-low" : "is-ok"}`);
        const topo = criarElemento("div", "product-card-top");
        topo.appendChild(criarElemento("span", "product-code", produto.codigo || "Sem código"));
        topo.appendChild(criarElemento("span", `status-pill ${baixo ? "status-low" : "status-ok"}`, baixo ? "Repor" : "OK"));

        const nome = criarElemento("h3", "product-name", produto.nome || "Produto sem nome");
        const numero = criarElemento("strong", `product-quantity ${baixo ? "red-text" : "green-text"}`, quantidade.toLocaleString("pt-BR"));
        const minimoTexto = criarElemento("p", "minimum-text", `Estoque mínimo: ${minimo.toLocaleString("pt-BR")}`);

        const barra = criarElemento("div", "progress-track");
        const preenchimento = criarElemento("div", `progress-fill ${baixo ? "fill-low" : "fill-ok"}`);
        preenchimento.style.width = `${percentual}%`;
        barra.appendChild(preenchimento);

        cartao.append(topo, nome, numero, minimoTexto, barra);
        painelProdutos.appendChild(cartao);
    });
}

function renderizarTabela(produtos) {
    const filtro = document.getElementById("filtroProdutos").value.trim().toLocaleLowerCase("pt-BR");
    const filtrados = produtos.filter((produto) =>
        `${produto.nome || ""} ${produto.codigo || ""}`.toLocaleLowerCase("pt-BR").includes(filtro)
    );

    tabelaProdutos.replaceChildren();
    document.getElementById("quantidadeResultados").textContent =
        `${filtrados.length} ${filtrados.length === 1 ? "produto" : "produtos"}`;

    if (filtrados.length === 0) {
        const linha = document.createElement("tr");
        const celula = criarElemento("td", "empty-cell", produtos.length ? "Nenhum produto encontrado." : "Nenhum produto cadastrado.");
        celula.colSpan = 5;
        linha.appendChild(celula);
        tabelaProdutos.appendChild(linha);
        return;
    }

    filtrados.forEach((produto) => {
        const baixo = estaComEstoqueBaixo(produto);
        const linha = document.createElement("tr");
        linha.append(
            criarElemento("td", "table-code", produto.codigo || "—"),
            criarElemento("td", "table-product-name", produto.nome || "—"),
            criarElemento("td", "", Number(produto.quantidade || 0).toLocaleString("pt-BR")),
            criarElemento("td", "", Number(produto.estoque_minimo || 0).toLocaleString("pt-BR"))
        );

        const situacao = document.createElement("td");
        situacao.appendChild(criarElemento("span", `status-pill ${baixo ? "status-low" : "status-ok"}`, baixo ? "Estoque baixo" : "Normal"));
        linha.appendChild(situacao);
        tabelaProdutos.appendChild(linha);
    });
}

async function carregarProdutos() {
    painelProdutos.replaceChildren(criarElemento("div", "loading-state", "Carregando produtos..."));
    tabelaProdutos.replaceChildren();
    const linhaCarregando = document.createElement("tr");
    const celulaCarregando = criarElemento("td", "empty-cell", "Carregando produtos...");
    celulaCarregando.colSpan = 5;
    linhaCarregando.appendChild(celulaCarregando);
    tabelaProdutos.appendChild(linhaCarregando);

    try {
        const resposta = await fetch(API_PRODUTOS, { cache: "no-store" });
        if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status}`);

        const resultado = await resposta.json();
        if (!resultado.sucesso || !Array.isArray(resultado.produtos)) {
            throw new Error("A API não retornou a lista de produtos esperada.");
        }

        produtosCarregados = resultado.produtos;
        renderizarResumo(produtosCarregados);
        renderizarCartoes(produtosCarregados);
        renderizarTabela(produtosCarregados);
    } catch (erro) {
        console.error("Erro ao carregar produtos:", erro);
        painelProdutos.replaceChildren(criarElemento("div", "error-state", "Não foi possível carregar o estoque. Confira se o servidor local está ligado e se a API de produtos está funcionando."));
        tabelaProdutos.replaceChildren();
        const linha = document.createElement("tr");
        const celula = criarElemento("td", "empty-cell", "Erro ao consultar a API de produtos.");
        celula.colSpan = 5;
        linha.appendChild(celula);
        tabelaProdutos.appendChild(linha);
        document.getElementById("totalProdutos").textContent = "—";
        document.getElementById("totalNormais").textContent = "—";
        document.getElementById("totalBaixos").textContent = "—";
        document.getElementById("totalUnidades").textContent = "—";
    }
}

document.getElementById("btnAtualizar").addEventListener("click", carregarProdutos);
document.getElementById("filtroProdutos").addEventListener("input", () => renderizarTabela(produtosCarregados));

// Cadastro de produtos
const formulario = document.getElementById("productForm");
const mensagem = document.getElementById("mensagem");
const botaoSalvar = document.getElementById("btnSalvar");

formulario.addEventListener("submit", async (event) => {
    event.preventDefault();
    mensagem.textContent = "";

    const produto = {
        codigo: document.getElementById("codigo").value.trim(),
        nome: document.getElementById("nome").value.trim(),
        quantidade: Number(document.getElementById("quantidade").value),
        estoque_minimo: Number(document.getElementById("estoque_minimo").value)
    };

    botaoSalvar.disabled = true;
    botaoSalvar.textContent = "Salvando...";

    try {
        const resposta = await fetch(API_PRODUTOS, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(produto)
        });

        const resultado = await resposta.json();
        mensagem.textContent = resultado.mensagem || (resultado.sucesso ? "Produto cadastrado com sucesso!" : "Não foi possível cadastrar o produto.");
        mensagem.className = `form-message ${resultado.sucesso ? "success-message" : "error-message"}`;

        if (resultado.sucesso) {
            formulario.reset();
            await carregarProdutos();
            abrirTela("dashboard");
        }
    } catch (erro) {
        console.error("Erro ao cadastrar produto:", erro);
        mensagem.textContent = "Erro ao conectar com o servidor. Verifique o XAMPP e tente novamente.";
        mensagem.className = "form-message error-message";
    } finally {
        botaoSalvar.disabled = false;
        botaoSalvar.textContent = "Salvar produto";
    }
});

// Carrega os dados assim que o painel abre
carregarProdutos();


 // SISTEMA DE RETIRADA DE ESTOQUE

 const API_RETIRADAS = "Api/retiradas.php";

 const formularioRetirada = document.getElementById("retiradaForm");
 const produtoRetirada = document.getElementById("produtoRetirada");
 const quantidadeRetirada = document.getElementById("quantidadeRetirada");
 const mensagemRetirada = document.getElementById("mensagemRetirada");
 const btnRetirar = document.getElementById("btnRetirar");
 
 // Carregar produtos disponíveis
 async function carregarProdutosRetirada() {
 
     await carregarProdutos();
 
     produtoRetirada.innerHTML =
         '<option value="">Selecione um produto</option>';
 
     produtosCarregados.forEach(produto => {
 
         const opcao = document.createElement("option");
 
         opcao.value = produto.id;
         opcao.textContent = `${produto.codigo} - ${produto.nome}`;
 
         produtoRetirada.appendChild(opcao);
 
     });
 
     atualizarEstoqueRetirada();
 }
 
 // Calcular estoque restante
 function atualizarEstoqueRetirada() {
 
     const produto = produtosCarregados.find(
         p => String(p.id) === produtoRetirada.value
     );
 
     const disponivel = produto ? Number(produto.quantidade) : 0;
     const retirada = Number(quantidadeRetirada.value) || 0;
 
     document.getElementById("estoqueDisponivel").value = disponivel;
 
     document.getElementById("estoqueRestante").value =
         disponivel - retirada;
 
     quantidadeRetirada.max = disponivel;
 
     btnRetirar.disabled =
         !produto || retirada < 1 ||
         retirada > disponivel || !Number.isInteger(retirada);
 }
 
 produtoRetirada.addEventListener("change", atualizarEstoqueRetirada);
 
 quantidadeRetirada.addEventListener("input", atualizarEstoqueRetirada);
 
 // Carregar produtos ao abrir a tela
 document.querySelectorAll('[data-view="retirada"]').forEach(botao => {
 
     botao.addEventListener("click", carregarProdutosRetirada);
 
 });
 
 // Confirmar retirada
 formularioRetirada.addEventListener("submit", async event => {
 
     event.preventDefault();
 
     const dados = {
         produto_id: Number(produtoRetirada.value),
         quantidade: Number(quantidadeRetirada.value),
         responsavel: document.getElementById("responsavelRetirada").value.trim()
     };
 
     btnRetirar.disabled = true;
     btnRetirar.textContent = "Processando...";
     mensagemRetirada.textContent = "";
 
     try {
 
         const resposta = await fetch(API_RETIRADAS, {
             method: "POST",
             headers: {
                 "Content-Type": "application/json"
             },
             body: JSON.stringify(dados)
         });
 
         const resultado = await resposta.json();
 
         mensagemRetirada.textContent = resultado.mensagem;
 
         mensagemRetirada.className = resultado.sucesso
             ? "form-message success-message"
             : "form-message error-message";
 
         if (resultado.sucesso) {
 
             formularioRetirada.reset();
 
             await carregarProdutosRetirada();
 
         }
 
     } catch (erro) {
 
         mensagemRetirada.textContent =
             "Erro ao conectar com o servidor.";
 
         mensagemRetirada.className =
             "form-message error-message";
 
     } finally {
 
         btnRetirar.textContent = "Confirmar retirada";
 
         atualizarEstoqueRetirada();
 
     }
 
 });
 
 atualizarEstoqueRetirada();
 

// HISTÓRICO DE MOVIMENTAÇÕES

let historicoMovimentacoes = [];

const tabelaHistorico = document.getElementById("tabelaHistorico");
const filtroHistorico = document.getElementById("filtroHistorico");
const tipoMovimentacao = document.getElementById("tipoMovimentacao");

// Consultar entradas e saídas
async function carregarHistorico() {

    try {

        const [respostaSaidas, respostaEntradas] = await Promise.all([

            fetch(API_RETIRADAS, { cache: "no-store" }),

            fetch(API_REPOSICOES, { cache: "no-store" })

        ]);

        const saidas = await respostaSaidas.json();
        const entradas = await respostaEntradas.json();

        if (
            !respostaSaidas.ok ||
            !respostaEntradas.ok ||
            !saidas.sucesso ||
            !entradas.sucesso
        ) {
            throw new Error("Erro ao consultar movimentações.");
        }

        const retiradas = saidas.retiradas.map(item => ({
            ...item,
            tipo: "saida",
            data: item.data_retirada
        }));

        const reposicoes = entradas.reposicoes.map(item => ({
            ...item,
            tipo: "entrada",
            data: item.data_reposicao
        }));

        historicoMovimentacoes = [
            ...retiradas,
            ...reposicoes
        ];

        // Organizar do mais recente ao mais antigo
        historicoMovimentacoes.sort((a, b) =>
            b.data.localeCompare(a.data)
        );

        renderizarHistorico();

    } catch (erro) {

        console.error(erro);

        historicoMovimentacoes = [];

        document.getElementById("totalRetiradas").textContent = "";

        tabelaHistorico.innerHTML = `
            <tr>
                <td colspan="6" class="empty-cell">
                    Erro ao carregar histórico.
                </td>
            </tr>
        `;
    }
}

// Exibir movimentações
function renderizarHistorico() {

    const filtro = filtroHistorico.value.toLowerCase().trim();

    const tipo = tipoMovimentacao.value;

    const registros = historicoMovimentacoes.filter(item => {

        const texto =
            `${item.codigo} ${item.nome} ${item.responsavel}`
                .toLowerCase();

        const correspondeTexto = texto.includes(filtro);

        const correspondeTipo =
            tipo === "todos" || item.tipo === tipo;

        return correspondeTexto && correspondeTipo;

    });

    tabelaHistorico.replaceChildren();

    document.getElementById("totalRetiradas").textContent =
        `${registros.length} movimentação(ões)`;

    if (registros.length === 0) {

        tabelaHistorico.innerHTML = `
            <tr>
                <td colspan="6" class="empty-cell">
                    Nenhuma movimentação encontrada.
                </td>
            </tr>
        `;

        return;
    }

    registros.forEach(item => {

        const linha = document.createElement("tr");

        const entrada = item.tipo === "entrada";

        const classe = entrada ? "green-text" : "red-text";

        const sinal = entrada ? "+" : "-";

        const data = new Date(
            item.data.replace(" ", "T")
        ).toLocaleString("pt-BR");

        linha.append(

            criarElemento("td", "table-code", item.codigo),

            criarElemento("td", "", item.nome),

            criarElemento("td", classe, entrada ? "Entrada" : "Saída"),

            criarElemento("td", classe, `${sinal}${item.quantidade} un.`),

            criarElemento("td", "", item.responsavel),

            criarElemento("td", "", data)

        );

        tabelaHistorico.appendChild(linha);

    });
}

// Carregar histórico ao abrir a tela
document.querySelectorAll('[data-view="historico"]').forEach(botao => {

    botao.addEventListener("click", carregarHistorico);

});

// Atualizar histórico
document.getElementById("btnAtualizarHistorico")
    .addEventListener("click", carregarHistorico);

// Filtro de pesquisa
filtroHistorico.addEventListener("input", renderizarHistorico);

// Filtro de entradas e saídas
tipoMovimentacao.addEventListener("change", renderizarHistorico);


// SISTEMA DE REPOSIÇÃO DE ESTOQUE

const API_REPOSICOES = "Api/reposicoes.php";

const formularioReposicao = document.getElementById("reposicaoForm");
const produtoReposicao = document.getElementById("produtoReposicao");
const quantidadeReposicao = document.getElementById("quantidadeReposicao");
const mensagemReposicao = document.getElementById("mensagemReposicao");
const btnRepor = document.getElementById("btnRepor");

// Carregar produtos disponíveis
async function carregarProdutosReposicao() {

    await carregarProdutos();

    produtoReposicao.innerHTML =
        '<option value="">Selecione um produto</option>';

    produtosCarregados.forEach(produto => {

        const opcao = document.createElement("option");

        opcao.value = produto.id;
        opcao.textContent = `${produto.codigo} - ${produto.nome}`;

        produtoReposicao.appendChild(opcao);

    });

    atualizarEstoqueReposicao();
}

// Calcular estoque após reposição
function atualizarEstoqueReposicao() {

    const produto = produtosCarregados.find(
        p => String(p.id) === produtoReposicao.value
    );

    const estoqueAtual = document.getElementById("estoqueAtualReposicao");
    const estoqueFinal = document.getElementById("estoqueFinalReposicao");

    if (!produto) {

        estoqueAtual.value = "";
        estoqueFinal.value = "";

        return;
    }

    const atual = Number(produto.quantidade);
    const adicionar = Number(quantidadeReposicao.value) || 0;

    estoqueAtual.value = atual;
    estoqueFinal.value = atual + Math.max(0, adicionar);
}

// Atualizar valores automaticamente
produtoReposicao.addEventListener(
    "change", atualizarEstoqueReposicao
);

quantidadeReposicao.addEventListener(
    "input", atualizarEstoqueReposicao
);

// Carregar produtos ao abrir a tela
document.querySelectorAll('[data-view="reposicao"]').forEach(botao => {

    botao.addEventListener("click", carregarProdutosReposicao);

});

// Confirmar reposição
formularioReposicao.addEventListener("submit", async evento => {

    evento.preventDefault();

    btnRepor.disabled = true;
    mensagemReposicao.textContent = "Processando reposição...";

    const dados = {

        produto_id: Number(produtoReposicao.value),

        quantidade: Number(quantidadeReposicao.value),

        responsavel: document
            .getElementById("responsavelReposicao")
            .value.trim()

    };

    try {

        const resposta = await fetch(API_REPOSICOES, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(dados)

        });

        const resultado = await resposta.json();

        if (!resposta.ok || !resultado.sucesso) {

            throw new Error(resultado.mensagem || "Erro na reposição.");

        }

        mensagemReposicao.style.color = "green";
        mensagemReposicao.textContent = resultado.mensagem;

        formularioReposicao.reset();

        await carregarProdutosReposicao();

    } catch (erro) {

        mensagemReposicao.style.color = "red";
        mensagemReposicao.textContent = erro.message;

    } finally {

        btnRepor.disabled = false;

    }

});

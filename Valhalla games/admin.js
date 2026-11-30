let produtos = JSON.parse(localStorage.getItem("valhallaProdutos")) || [

    {
        nome: "Grand Theft Auto VI",
        categoria: "jogos",
        plataformas: ["xbox", "playstation"],
        preco: 349.90,
        estoque: 10,
        selo: "Destaque",
        imagem: "gta6.jpg"
    },

    {
        nome: "Red Dead Redemption 2",
        categoria: "jogos",
        plataformas: ["xbox", "playstation"],
        preco: 99.90,
        estoque: 10,
        selo: "Destaque",
        imagem: "rdr2.jpg"
    },

    {
        nome: "Batman Arkham Trilogy",
        categoria: "jogos",
        plataformas: ["playstation", "nintendo"],
        preco: 59.90,
        estoque: 10,
        selo: "Destaque",
        imagem: "batman.jpg"
    },

    {
        nome: "Gift Card Xbox R$ 100",
        categoria: "giftcards",
        plataformas: ["xbox"],
        preco: 100,
        estoque: 20,
        selo: "Gift Card",
        imagem: "gifts.jpg"
    },

    {
        nome: "Gift Card PlayStation R$ 100",
        categoria: "giftcards",
        plataformas: ["playstation"],
        preco: 100,
        estoque: 20,
        selo: "Gift Card",
        imagem: "gifts.jpg"
    },

    {
        nome: "Gift Card Nintendo R$ 100",
        categoria: "giftcards",
        plataformas: ["nintendo"],
        preco: 100,
        estoque: 20,
        selo: "Gift Card",
        imagem: "gifts.jpg"
    }

];


function salvarProdutos() {

    localStorage.setItem("valhallaProdutos", JSON.stringify(produtos));

}


const formLogin = document.getElementById("formLogin");

const telaLogin = document.getElementById("tela-login");

const painelAdmin = document.getElementById("painel-admin");

const formProduto = document.getElementById("formProduto");

const tbodyEstoque = document.getElementById("tbody-estoque");

const tbodyLista = document.getElementById("tbody-lista");


formLogin.addEventListener("submit", function(event) {

    event.preventDefault();

    let usuario = document.getElementById("nick").value;

    let senha = document.getElementById("senha").value;

    if (usuario === "valhalla" && senha === "admin") {

        telaLogin.hidden = true;

        painelAdmin.hidden = false;

        document.getElementById("erro-login").style.display = "none";

        atualizarTela();

    } else {

        document.getElementById("erro-login").style.display = "block";

    }

});


document.getElementById("btnSair").addEventListener("click", function() {

    painelAdmin.hidden = true;

    telaLogin.hidden = false;

    formLogin.reset();

});


function atualizarTela() {

    tbodyEstoque.innerHTML = "";

    tbodyLista.innerHTML = "";

    produtos.forEach(function(produto, index) {


        let linha = document.createElement("tr");

        let nome = document.createElement("td");
        nome.textContent = produto.nome;

        let categoria = document.createElement("td");
        categoria.textContent = produto.categoria;

        let preco = document.createElement("td");
        preco.textContent = "R$ " + produto.preco.toFixed(2);

        let estoque = document.createElement("td");
        estoque.textContent = produto.estoque;

        let novoEstoque = document.createElement("td");

        let campo = document.createElement("input");

        campo.type = "number";
        campo.min = "0";
        campo.value = produto.estoque;

        campo.dataset.index = index;

        novoEstoque.appendChild(campo);

        linha.appendChild(nome);
        linha.appendChild(categoria);
        linha.appendChild(preco);
        linha.appendChild(estoque);
        linha.appendChild(novoEstoque);

        tbodyEstoque.appendChild(linha);


        let linhaProduto = document.createElement("tr");

        let colunaNome = document.createElement("td");
        colunaNome.textContent = produto.nome;

        let colunaCategoria = document.createElement("td");
        colunaCategoria.textContent = produto.categoria;

        let colunaPlataforma = document.createElement("td");
        colunaPlataforma.textContent = produto.plataformas.join(", ");

        let colunaPreco = document.createElement("td");
        colunaPreco.textContent = "R$ " + produto.preco.toFixed(2);

        let colunaEstoque = document.createElement("td");
        colunaEstoque.textContent = produto.estoque;

        let colunaAcoes = document.createElement("td");

        let botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";

        botaoExcluir.classList.add("acoes");

        botaoExcluir.dataset.index = index;

        colunaAcoes.appendChild(botaoExcluir);

        linhaProduto.appendChild(colunaNome);
        linhaProduto.appendChild(colunaCategoria);
        linhaProduto.appendChild(colunaPlataforma);
        linhaProduto.appendChild(colunaPreco);
        linhaProduto.appendChild(colunaEstoque);
        linhaProduto.appendChild(colunaAcoes);

        tbodyLista.appendChild(linhaProduto);

    });


    tbodyLista.querySelectorAll("button").forEach(function(botao) {

        botao.addEventListener("click", function() {

            let index = Number(this.dataset.index);

            excluirProduto(index);

        });

    });

}


formProduto.addEventListener("submit", function(event) {

    event.preventDefault();

    let nome = document.getElementById("produto").value;

    let categoria = document.getElementById("categoria").value;

    let preco = Number(document.getElementById("preco").value);

    let estoque = Number(document.getElementById("estoque-inicial").value);

    let selo = document.getElementById("selo").value;

    let imagem = document.getElementById("imagem").value;


    let plataformas = [];

    document.querySelectorAll('input[name="plataforma"]:checked')
    .forEach(function(opcao) {

        plataformas.push(opcao.value);

    });


    if (nome.trim() === "" || preco < 0 || estoque < 0 ||
        !Number.isFinite(preco) || !Number.isInteger(estoque)) {

        alert("Preencha os campos corretamente!");

        return;

    }

    if (plataformas.length === 0) {

        alert("Selecione uma plataforma!");

        return;

    }


    let novoProduto = {

        nome: nome,

        categoria: categoria,

        plataformas: plataformas,

        preco: preco,

        estoque: estoque,

        selo: selo,

        imagem: imagem

    };


    produtos.push(novoProduto);

    salvarProdutos();

    atualizarTela();


    formProduto.reset();

    document.getElementById("produto").focus();

    document.getElementById("msg-cadastro").textContent =
    "Produto cadastrado com sucesso!";

    document.getElementById("msg-cadastro").hidden = false;

});


document.getElementById("btnSalvarEstoque")
.addEventListener("click", function() {

    let campos = tbodyEstoque.querySelectorAll('input[type="number"]');

    let valoresValidos = true;


    campos.forEach(function(campo) {

        let quantidade = Number(campo.value);

        if (!Number.isInteger(quantidade) || quantidade < 0) {

            valoresValidos = false;

        }

    });


    if (!valoresValidos) {

        alert("Digite quantidades válidas!");

        return;

    }


    campos.forEach(function(campo) {

        let index = Number(campo.dataset.index);

        produtos[index].estoque = Number(campo.value);

    });


    salvarProdutos();

    atualizarTela();

    document.getElementById("msg-estoque").textContent =
    "Estoque atualizado com sucesso!";

    document.getElementById("msg-estoque").hidden = false;

});


function excluirProduto(index) {

    let confirmar = confirm("Deseja excluir este produto?");

    if (confirmar) {

        produtos.splice(index, 1);

        salvarProdutos();

        atualizarTela();

        alert("Produto excluído com sucesso!");

    }

}


salvarProdutos();

atualizarTela();
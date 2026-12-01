// VALHALLA GAMES - JavaScript do site
//
// 1. Produtos (lista padrão, salvar e ler)
// 2. Avisos na tela
// 3. Página inicial (destaques, busca e galeria)
// 4. Página de produtos (catálogo, carrinho e pedido)
// 5. Administração (login, estoque, cadastro e edição)

// ============================================================
// 1. PRODUTOS - usado em todas as páginas
// ============================================================

// LISTA PADRÃO DE PRODUTOS (usada só quando não há nada salvo no navegador)
const PRODUTOS_PADRAO = [
    {
        id: 'gta6',
        nome: 'Grand Theft Auto VI',
        categoria: 'jogos',
        plataformas: ['xbox', 'playstation'],
        preco: 349.9,
        estoque: 10,
        selo: 'Destaque',
        imagem: 'gta6.jpg',
    },

    {
        id: 'rdr2',
        nome: 'Red Dead Redemption 2',
        categoria: 'jogos',
        plataformas: ['xbox', 'playstation'],
        preco: 99.9,
        estoque: 10,
        selo: 'Destaque',
        imagem: 'rdr2.jpg',
    },

    {
        id: 'batman',
        nome: 'Batman Arkham Trilogy',
        categoria: 'jogos',
        plataformas: ['playstation', 'nintendo'],
        preco: 59.9,
        estoque: 10,
        selo: 'Destaque',
        imagem: 'batman.jpg',
    },

    {
        id: 'gift-xbox',
        nome: 'Gift Card Xbox R$ 100',
        categoria: 'giftcards',
        plataformas: ['xbox'],
        preco: 100,
        estoque: 20,
        selo: 'Gift Card',
        imagem: 'xbox.jpg',
    },

    {
        id: 'gift-ps',
        nome: 'Gift Card PlayStation R$ 100',
        categoria: 'giftcards',
        plataformas: ['playstation'],
        preco: 100,
        estoque: 20,
        selo: 'Gift Card',
        imagem: 'plays.jpg',
    },

    {
        id: 'gift-nintendo',
        nome: 'Gift Card Nintendo R$ 100',
        categoria: 'giftcards',
        plataformas: ['nintendo'],
        preco: 100,
        estoque: 20,
        selo: 'Gift Card',
        imagem: 'nintendo.jpg',
    },
];

// ===== SALVAR E LER OS PRODUTOS =====
// Cada informação fica em uma chave própria no localStorage, por exemplo: nome_gta6 e preco_gta6.
// A chave "listaProdutos" guarda os ids separados por vírgula.

const CAMPOS = ['imagem', 'nome', 'categoria', 'plataformas', 'preco', 'estoque', 'selo'];

function lerIds() {
    const texto = localStorage.getItem('listaProdutos');

    if (texto === null || texto === '') {
        return [];
    }

    return texto.split(',');
}

function lerProdutos() {
    return lerIds().map(function (id) {
        return {
            id: id,
            nome: localStorage.getItem('nome_' + id),
            categoria: localStorage.getItem('categoria_' + id),
            plataformas: localStorage.getItem('plataformas_' + id).split(','),
            preco: Number(localStorage.getItem('preco_' + id)),
            estoque: Number(localStorage.getItem('estoque_' + id)),
            selo: localStorage.getItem('selo_' + id),
            imagem: localStorage.getItem('imagem_' + id),
        };
    });
}

function gravarProdutos(produtos) {
    const idsAntigos = lerIds();
    const idsNovos = produtos.map((p) => p.id);

    // a imagem é gravada primeiro: se faltar espaço, nada mais é alterado
    CAMPOS.forEach(function (campo) {
        produtos.forEach(function (produto) {
            // a lista de plataformas vira texto separado por vírgula
            localStorage.setItem(campo + '_' + produto.id, String(produto[campo]));
        });
    });

    localStorage.setItem('listaProdutos', idsNovos.join(','));

    // apaga as informações dos produtos excluídos
    idsAntigos.forEach(function (id) {
        if (!idsNovos.includes(id)) {
            CAMPOS.forEach((campo) => localStorage.removeItem(campo + '_' + id));
            localStorage.removeItem('carrinho_' + id);
        }
    });

    // avisa as outras abas que os produtos mudaram
    localStorage.setItem('atualizacao', Date.now());
}

// No primeiro acesso, salva a lista padrão
if (localStorage.getItem('listaProdutos') === null) {
    gravarProdutos(PRODUTOS_PADRAO);
}

// ============================================================
// 2. AVISOS NA TELA - loja e administração
// ============================================================

// AVISO QUE APARECE NO CANTO DA TELA
let tempoAviso;

function avisar(texto) {
    let caixa = document.getElementById('avisoFlutuante');

    if (!caixa) {
        caixa = document.createElement('div');
        caixa.id = 'avisoFlutuante';
        caixa.setAttribute('role', 'status');
        document.body.appendChild(caixa);
    }

    caixa.textContent = texto;
    caixa.offsetWidth; // faz a animação acontecer também na primeira vez
    caixa.classList.add('mostrar');

    clearTimeout(tempoAviso);
    tempoAviso = setTimeout(() => caixa.classList.remove('mostrar'), 3000);
}

// ============================================================
// 3. PÁGINA INICIAL
// ============================================================

if (document.getElementById('vitrine')) {
    // 1. Efeito de digitação no hero
    const titulo = document.querySelector('.hero h2');
    if (titulo) {
        titulo.innerHTML = 'Jogos e Gift Cards para <span>Xbox, PlayStation</span> e Nintendo';
    }

    // 2. Adiciona preço e desconto nos cards automaticamente
    const dados = [
        { id: 'gta6', nome: 'Grand Theft Auto VI', antigo: 499.9 },
        { id: 'rdr2', nome: 'Red Dead Redemption 2', antigo: 199.9 },
        { id: 'batman', nome: 'Batman Arkham Trilogy', antigo: 149.9 },
        { id: 'gift-xbox', nome: 'Gift Card Xbox R$ 100', antigo: 100 },
    ];
    const salvos = lerProdutos();
    const dinheiro = (v) => 'R$ ' + Number(v).toFixed(2).replace('.', ',');

    document.querySelectorAll('.cards li').forEach((card, i) => {
        if (!dados[i]) return;
        // o preço atual vem do mesmo cadastro usado no catálogo
        const produto = salvos.find((p) => p.id === dados[i].id);
        const temDesconto = produto && dados[i].antigo > produto.preco;
        if (temDesconto) {
            const porcento = Math.round((1 - produto.preco / dados[i].antigo) * 100);
            card.innerHTML += `<span class="desconto">-${porcento}%</span>`;
        }
        const div = document.createElement('div');
        div.className = 'info';
        if (produto) {
            const antigo = temDesconto
                ? `<span class="preco-antigo">${dinheiro(dados[i].antigo)}</span>`
                : '';
            div.innerHTML = `<div class="preco">${antigo}<span class="preco-novo">${dinheiro(produto.preco)}</span></div>`;
        }
        // move o <p> pra dentro da info
        const p = card.querySelector('p');
        div.prepend(p);
        card.appendChild(div);
        // jogos em destaque mostram a imagem e o nome editados no admin (o card de gift cards é geral)
        if (produto && dados[i].id !== 'gift-xbox') {
            const img = card.querySelector('img');
            img.src = produto.imagem;
            img.alt = produto.nome;
            if (produto.nome !== dados[i].nome) p.textContent = produto.nome;
        }
        card.addEventListener('click', () => (window.location.href = 'produtos.html'));
    });

    // 3. Busca ao vivo no header - filtra os cards sem trocar de página
    const busca = document.getElementById('busca');
    if (busca) {
        busca.addEventListener('input', () => {
            const termo = busca.value.toLowerCase();
            document.querySelectorAll('.cards li').forEach((card) => {
                const texto = card.textContent.toLowerCase();
                card.style.display = texto.includes(termo) ? '' : 'none';
            });
        });
    }

    // CARROSSEL: passa pelas imagens dos produtos cadastrados
    const secao = document.getElementById('vitrine');
    const imagem = document.getElementById('carrosselImg');
    const legenda = document.getElementById('carrosselLegenda');
    const pontos = document.getElementById('carrosselPontos');
    const produtos = lerProdutos();

    // uma foto por imagem diferente (os gift cards usam a mesma)
    const unicos = produtos.filter(
        (p, i) => produtos.findIndex((x) => x.imagem === p.imagem) === i,
    );

    // só entram as imagens que realmente abrem
    const testes = unicos.map(
        (produto) =>
            new Promise((resolve) => {
                const teste = new Image();
                teste.onload = () => resolve(produto);
                teste.onerror = () => resolve(null);
                teste.src = produto.imagem;
            }),
    );

    Promise.all(testes).then((resultado) => {
        const fotos = resultado.filter(Boolean);
        if (!fotos.length) return;

        let atual = 0;
        let relogio;

        function mostrar(indice) {
            atual = (indice + fotos.length) % fotos.length;
            const produto = fotos[atual];

            imagem.src = produto.imagem;
            imagem.alt = produto.nome;
            legenda.textContent = produto.categoria === 'giftcards' ? 'Gift Cards' : produto.nome;

            imagem.animate([{ opacity: 0.3 }, { opacity: 1 }], 400);

            Array.from(pontos.children).forEach((ponto, i) =>
                ponto.classList.toggle('ativo', i === atual),
            );
        }

        // troca sozinho a cada 4 segundos
        function iniciar() {
            clearInterval(relogio);
            relogio = setInterval(() => mostrar(atual + 1), 4000);
        }

        fotos.forEach((produto, i) => {
            const ponto = document.createElement('button');
            ponto.type = 'button';
            ponto.setAttribute('aria-label', 'Foto ' + (i + 1));
            ponto.onclick = () => {
                mostrar(i);
                iniciar();
            };
            pontos.appendChild(ponto);
        });

        document.getElementById('fotoAnterior').onclick = () => {
            mostrar(atual - 1);
            iniciar();
        };
        document.getElementById('fotoProxima').onclick = () => {
            mostrar(atual + 1);
            iniciar();
        };

        // pausa enquanto o mouse está em cima
        secao.onmouseenter = () => clearInterval(relogio);
        secao.onmouseleave = iniciar;

        secao.hidden = false;
        mostrar(0);
        iniciar();
    });

    // ANIMAÇÃO: os destaques e a galeria surgem quando aparecem na tela
    const observador = new IntersectionObserver(
        (entradas) => {
            entradas.forEach((entrada) => {
                if (!entrada.isIntersecting) return;

                entrada.target.animate(
                    [
                        { opacity: 0, transform: 'translateY(30px)' },
                        { opacity: 1, transform: 'translateY(0)' },
                    ],
                    { duration: 500, easing: 'ease' },
                );
                observador.unobserve(entrada.target);
            });
        },
        { threshold: 0.15 },
    );

    document.querySelectorAll('.cards li, #vitrine').forEach((el) => observador.observe(el));
}

// ============================================================
// 4. PÁGINA DE PRODUTOS
// ============================================================

if (document.getElementById('gradeProdutos')) {
    function fmt(v) {
        return 'R$ ' + Number(v).toFixed(2).replace('.', ',');
    }

    // PROTEGER ASPAS E OUTROS SÍMBOLOS NO HTML
    function escapar(texto) {
        return String(texto)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // CARRINHO: uma quantidade guardada para cada produto, ex: carrinho_gta6
    function quantidadeNoCarrinho(id) {
        return Number(localStorage.getItem('carrinho_' + id));
    }

    function salvarQuantidade(id, quantidade) {
        if (quantidade <= 0) {
            localStorage.removeItem('carrinho_' + id);
        } else {
            localStorage.setItem('carrinho_' + id, quantidade);
        }
    }

    function totalDeItens() {
        let itens = 0;

        lerProdutos().forEach((produto) => {
            itens += quantidadeNoCarrinho(produto.id);
        });

        return itens;
    }

    // NÃO DEIXAR O CARRINHO MAIOR QUE O ESTOQUE
    function sincronizarCarrinho() {
        lerProdutos().forEach((produto) => {
            if (quantidadeNoCarrinho(produto.id) > produto.estoque) {
                salvarQuantidade(produto.id, produto.estoque);
            }
        });
    }

    // MOSTRAR PRODUTOS NO CATÁLOGO
    function carregarProdutos() {
        const grade = document.getElementById('gradeProdutos');
        const produtos = lerProdutos();

        grade.innerHTML = '';

        produtos.forEach((produto) => {
            const plataformas = produto.plataformas.join(' ');
            const nomePlataformas = produto.plataformas.join(' / ');

            const rotulo =
                produto.categoria === 'giftcards' ? 'GIFT CARD' : produto.categoria.toUpperCase();

            const selo =
                produto.selo && produto.selo.toUpperCase() !== rotulo
                    ? `<span class="tag">${escapar(produto.selo)}</span>`
                    : '';

            const card = document.createElement('article');

            card.className = 'card-produto';
            card.dataset.cat = produto.categoria;
            card.dataset.plat = plataformas;
            card.dataset.busca = [produto.nome, nomePlataformas, rotulo, produto.selo || '']
                .join(' ')
                .toLowerCase();

            card.innerHTML = `
  <img src="${escapar(produto.imagem)}" alt="${escapar(produto.nome)}">

  <div class="card-body">

    <span class="tag">${rotulo}</span>
    ${selo}

    <h3>${escapar(produto.nome)}</h3>

    <small>${nomePlataformas}</small>

    <span class="situacao"></span>

    <div class="precos">
      <span class="novo">${fmt(produto.preco)}</span>
    </div>

    <button data-id="${produto.id}">
      + Adicionar
    </button>

  </div>
`;

            grade.appendChild(card);
        });

        atualizarDisponibilidade();
        aplicarFiltro();
    }

    // VERIFICAR ESTOQUE
    function atualizarDisponibilidade() {
        const produtos = lerProdutos();

        document.querySelectorAll('.card-produto').forEach((card) => {
            const btn = card.querySelector('button');
            const situacao = card.querySelector('.situacao');
            const produto = produtos.find((p) => p.id === btn.dataset.id);
            const estoque = produto ? produto.estoque : 0;
            const noCarrinho = quantidadeNoCarrinho(btn.dataset.id);

            card.classList.toggle('esgotado', estoque <= 0);
            situacao.className = 'situacao';

            if (estoque <= 0) {
                situacao.textContent = 'Sem estoque';
                situacao.classList.add('zerado');
                btn.textContent = 'Esgotado';
            } else if (noCarrinho >= estoque) {
                situacao.textContent = 'Todo o estoque está no carrinho';
                situacao.classList.add('baixo');
                btn.textContent = 'Máximo no carrinho';
            } else {
                if (estoque <= 3) {
                    situacao.textContent =
                        estoque === 1 ? 'Resta apenas 1' : 'Restam apenas ' + estoque;
                    situacao.classList.add('baixo');
                } else {
                    situacao.textContent = 'Em estoque';
                }
                btn.textContent = '+ Adicionar';
            }

            btn.disabled = estoque <= 0 || noCarrinho >= estoque;
        });
    }

    // ATUALIZAR CARRINHO
    function atualizar() {
        const lista = document.getElementById('drawerLista');

        let total = 0;
        let itens = 0;

        lista.innerHTML = '';

        lerProdutos().forEach((produto) => {
            const quantidade = quantidadeNoCarrinho(produto.id);

            if (quantidade <= 0) return;

            total += quantidade * produto.preco;
            itens += quantidade;

            const li = document.createElement('li');

            li.innerHTML = `
  <img src="${escapar(produto.imagem)}" alt="">
  <div class="info">
    <b>${escapar(produto.nome)}</b><br>
    <small>${fmt(produto.preco)} cada</small><br>
    <span style="color:#f5b301;font-weight:800">${fmt(produto.preco * quantidade)}</span>
    <div class="controle-qtd">
      <button type="button" class="menos" aria-label="Diminuir">−</button>
      <span>${quantidade}</span>
      <button type="button" class="mais" aria-label="Aumentar">+</button>
    </div>
  </div>
  <button type="button" class="remover" aria-label="Remover">✕</button>
`;

            li.querySelector('.mais').disabled = quantidade >= produto.estoque;

            li.querySelector('.menos').onclick = () => {
                salvarQuantidade(produto.id, quantidade - 1);
                atualizar();
            };

            li.querySelector('.mais').onclick = () => adicionarAoCarrinho(produto.id);

            li.querySelector('.remover').onclick = () => {
                salvarQuantidade(produto.id, 0);
                atualizar();
            };

            lista.appendChild(li);
        });

        document.getElementById('drawerTotal').textContent = fmt(total);
        document.getElementById('contadorTopo').textContent = itens;
        document.getElementById('drawerItens').textContent = itens;
        document.getElementById('drawerVazio').style.display = itens ? 'none' : 'block';
        document.getElementById('esvaziarCarrinho').hidden = itens === 0;

        atualizarDisponibilidade();
    }

    // ABRIR E FECHAR CARRINHO
    function abrir() {
        document.getElementById('drawerCarrinho').classList.add('aberto');
        document.getElementById('overlay').classList.add('mostrar');
    }

    function fechar() {
        document.getElementById('drawerCarrinho').classList.remove('aberto');
        document.getElementById('overlay').classList.remove('mostrar');
    }

    // ADICIONAR AO CARRINHO
    function adicionarAoCarrinho(id) {
        const produto = lerProdutos().find((p) => p.id === id);

        if (!produto || produto.estoque <= 0) {
            avisar('Produto esgotado!');
            atualizarDisponibilidade();
            return false;
        }

        if (quantidadeNoCarrinho(id) >= produto.estoque) {
            avisar('Você atingiu o limite do estoque disponível!');
            return false;
        }

        salvarQuantidade(id, quantidadeNoCarrinho(id) + 1);

        atualizar();

        return true;
    }

    document.getElementById('gradeProdutos').addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-id]');

        if (!btn) return;

        if (adicionarAoCarrinho(btn.dataset.id)) {
            avisar('Produto adicionado ao carrinho!');
            abrir();
        }
    });

    document.getElementById('abrirCarrinho').onclick = (e) => {
        e.preventDefault();
        abrir();
    };

    document.getElementById('fecharCarrinho').onclick = fechar;
    document.getElementById('overlay').onclick = fechar;
    document.getElementById('irParaPedido').onclick = fechar;

    function esvaziarCarrinho() {
        lerProdutos().forEach((produto) => salvarQuantidade(produto.id, 0));
        atualizar();
    }

    document.getElementById('esvaziarCarrinho').onclick = esvaziarCarrinho;

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') fechar();
    });

    // FILTROS
    let filtroAtual = new URLSearchParams(location.search).get('filtro') || 'todos';

    function aplicarFiltro() {
        document.querySelectorAll('.filtros button').forEach((b) => {
            b.classList.toggle('ativo', b.dataset.filtro === filtroAtual);
        });

        let visiveis = 0;

        document.querySelectorAll('.card-produto').forEach((card) => {
            const termo = document.getElementById('busca').value.trim().toLowerCase();

            const ok =
                (filtroAtual === 'todos' ||
                    card.dataset.cat === filtroAtual ||
                    card.dataset.plat.includes(filtroAtual)) &&
                card.dataset.busca.includes(termo);

            card.style.display = ok ? '' : 'none';

            if (ok) visiveis++;
        });

        document.getElementById('semResultado').hidden = visiveis > 0;
    }

    document.querySelectorAll('.filtros button').forEach((b) => {
        b.onclick = () => {
            filtroAtual = b.dataset.filtro;
            aplicarFiltro();
        };
    });

    // BUSCA (filtra enquanto a pessoa digita, junto com a categoria escolhida)
    document.getElementById('busca').addEventListener('input', aplicarFiltro);

    document.getElementById('formBusca').onsubmit = (e) => {
        e.preventDefault();

        aplicarFiltro();
    };

    // FINALIZAR PEDIDO
    document.getElementById('formPedido').onsubmit = (e) => {
        e.preventDefault();

        if (totalDeItens() === 0) {
            avisar('Carrinho vazio!');
            return;
        }

        const itensAntes = totalDeItens();

        sincronizarCarrinho();
        atualizar();

        if (totalDeItens() !== itensAntes) {
            avisar('O estoque mudou. Confira seu carrinho antes de enviar o pedido.');
            return;
        }

        const nome = document.getElementById('nome').value;
        const total = document.getElementById('drawerTotal').textContent;
        const quantidade = totalDeItens();

        document.getElementById('resultado').innerHTML = `
    <strong>Obrigado, ${escapar(nome)}!</strong>
    <p>Seu pedido de ${quantidade} item(s) - ${total} - foi recebido!</p>
  `;

        // BAIXAR O ESTOQUE
        const produtos = lerProdutos();

        produtos.forEach((produto) => {
            produto.estoque -= quantidadeNoCarrinho(produto.id);
        });

        gravarProdutos(produtos);

        esvaziarCarrinho();
        carregarProdutos();
        e.target.reset();
        avisar('Pedido enviado!');

        document.getElementById('resultado').scrollIntoView({
            behavior: 'smooth',
        });
    };

    // ATUALIZAR SE OUTRA ABA ALTERAR
    window.addEventListener('storage', (e) => {
        if (e.key === 'atualizacao') {
            carregarProdutos();
            sincronizarCarrinho();
            atualizar();
        }

        if (e.key && e.key.startsWith('carrinho_')) {
            atualizar();
        }
    });

    // INICIAR (a busca vinda da página inicial já entra no campo)
    document.getElementById('busca').value =
        new URLSearchParams(location.search).get('busca') || '';

    carregarProdutos();
    sincronizarCarrinho();
    atualizar();
}

// ============================================================
// 5. ADMINISTRAÇÃO
// ============================================================

if (document.getElementById('formLogin')) {
    let produtos = lerProdutos();

    function salvarProdutos() {
        try {
            gravarProdutos(produtos);

            return true;
        } catch (erro) {
            // o navegador tem um limite de espaço para os dados salvos
            produtos = lerProdutos();

            avisar(
                'Não foi possível salvar: o espaço do navegador está cheio. Use uma imagem menor ou exclua algum produto.',
            );

            return false;
        }
    }

    const formLogin = document.getElementById('formLogin');

    const telaLogin = document.getElementById('tela-login');

    const painelAdmin = document.getElementById('painel-admin');

    const formProduto = document.getElementById('formProduto');

    const tbodyEstoque = document.getElementById('tbody-estoque');

    const tbodyLista = document.getElementById('tbody-lista');

    formLogin.addEventListener('submit', function (event) {
        event.preventDefault();

        let usuario = document.getElementById('nick').value;

        let senha = document.getElementById('senha').value;

        if (usuario === 'valhalla' && senha === 'admin') {
            telaLogin.hidden = true;

            painelAdmin.hidden = false;

            document.getElementById('erro-login').style.display = 'none';

            atualizarTela();
        } else {
            document.getElementById('erro-login').style.display = 'block';
        }
    });

    document.getElementById('btnSair').addEventListener('click', function () {
        painelAdmin.hidden = true;

        telaLogin.hidden = false;

        formLogin.reset();

        limparFormulario();
    });

    // ATUALIZAR SE A LOJA ALTERAR O ESTOQUE EM OUTRA ABA
    window.addEventListener('storage', function (event) {
        if (event.key === 'atualizacao') {
            produtos = lerProdutos();

            // se o produto em edição foi excluído em outra aba, cancela a edição
            if (idEditando && !produtos.some((p) => p.id === idEditando)) {
                limparFormulario();
            }

            atualizarTela();
        }
    });

    function atualizarTela() {
        tbodyEstoque.innerHTML = '';

        tbodyLista.innerHTML = '';

        produtos.forEach(function (produto, index) {
            let linha = document.createElement('tr');

            let nome = document.createElement('td');
            nome.textContent = produto.nome;

            let categoria = document.createElement('td');
            categoria.textContent = produto.categoria;

            let preco = document.createElement('td');
            preco.textContent = 'R$ ' + produto.preco.toFixed(2);

            let estoque = document.createElement('td');
            estoque.textContent = produto.estoque;

            let situacao = document.createElement('td');

            if (produto.estoque <= 0) {
                situacao.textContent = 'Sem estoque';
                situacao.className = 'estoque-zerado';
            } else if (produto.estoque <= 3) {
                situacao.textContent = 'Poucas unidades';
                situacao.className = 'estoque-baixo';
            } else {
                situacao.textContent = 'Em estoque';
                situacao.className = 'estoque-ok';
            }

            let novoEstoque = document.createElement('td');

            let campo = document.createElement('input');

            campo.type = 'number';
            campo.min = '0';
            campo.value = produto.estoque;

            campo.dataset.index = index;

            novoEstoque.appendChild(campo);

            linha.appendChild(nome);
            linha.appendChild(categoria);
            linha.appendChild(preco);
            linha.appendChild(estoque);
            linha.appendChild(situacao);
            linha.appendChild(novoEstoque);

            tbodyEstoque.appendChild(linha);

            let linhaProduto = document.createElement('tr');

            let colunaNome = document.createElement('td');
            colunaNome.textContent = produto.nome;

            let colunaCategoria = document.createElement('td');
            colunaCategoria.textContent = produto.categoria;

            let colunaPlataforma = document.createElement('td');
            colunaPlataforma.textContent = produto.plataformas.join(', ');

            let colunaPreco = document.createElement('td');
            colunaPreco.textContent = 'R$ ' + produto.preco.toFixed(2);

            let colunaEstoque = document.createElement('td');
            colunaEstoque.textContent = produto.estoque;

            let colunaAcoes = document.createElement('td');

            let botaoExcluir = document.createElement('button');

            botaoExcluir.textContent = 'Excluir';

            botaoExcluir.classList.add('acoes');

            botaoExcluir.dataset.index = index;

            let botaoEditar = document.createElement('button');

            botaoEditar.type = 'button';

            botaoEditar.textContent = 'Editar';

            botaoEditar.classList.add('btn-editar');

            botaoEditar.addEventListener('click', function () {
                editarProduto(produto.id);
            });

            botaoExcluir.style.padding = '7px 12px';

            colunaAcoes.style.whiteSpace = 'nowrap';

            colunaAcoes.appendChild(botaoEditar);

            colunaAcoes.appendChild(botaoExcluir);

            linhaProduto.appendChild(colunaNome);
            linhaProduto.appendChild(colunaCategoria);
            linhaProduto.appendChild(colunaPlataforma);
            linhaProduto.appendChild(colunaPreco);
            linhaProduto.appendChild(colunaEstoque);
            linhaProduto.appendChild(colunaAcoes);

            tbodyLista.appendChild(linhaProduto);
        });

        document.getElementById('semEstoque').textContent = produtos.filter(
            (p) => p.estoque <= 0,
        ).length;

        tbodyLista.querySelectorAll('button.acoes').forEach(function (botao) {
            botao.addEventListener('click', function () {
                let index = Number(this.dataset.index);

                excluirProduto(index);
            });
        });
    }

    // ===== IMAGEM DO PRODUTO =====
    const campoArquivo = document.getElementById('arquivo-imagem');

    const campoImagem = document.getElementById('imagem');

    const previa = document.getElementById('previa-imagem');

    const erroImagem = document.getElementById('erro-imagem');

    const botaoProduto = document.getElementById('btnProduto');

    const botaoCancelar = document.getElementById('btnCancelar');

    const msgCadastro = document.getElementById('msg-cadastro');

    let imagemEnviada = ''; // imagem escolhida do computador

    let idEditando = null; // produto que está sendo editado

    let estoqueAoAbrir = ''; // estoque mostrado quando a edição começou

    function mostrarPrevia(endereco) {
        erroImagem.hidden = true;

        if (!endereco) {
            previa.hidden = true;

            previa.removeAttribute('src');

            return;
        }

        previa.hidden = false;

        previa.src = endereco;
    }

    previa.addEventListener('error', function () {
        previa.hidden = true;

        erroImagem.hidden = false;
    });

    // Diminui a imagem para caber no armazenamento do navegador
    function reduzirImagem(arquivo) {
        return new Promise(function (resolve, reject) {
            const endereco = URL.createObjectURL(arquivo);

            const foto = new Image();

            foto.onload = function () {
                const escala = Math.min(1, 600 / Math.max(foto.width, foto.height));

                const tela = document.createElement('canvas');

                tela.width = Math.max(1, Math.round(foto.width * escala));

                tela.height = Math.max(1, Math.round(foto.height * escala));

                const desenho = tela.getContext('2d');

                desenho.fillStyle = '#222';

                desenho.fillRect(0, 0, tela.width, tela.height);

                desenho.drawImage(foto, 0, 0, tela.width, tela.height);

                URL.revokeObjectURL(endereco);

                resolve(tela.toDataURL('image/jpeg', 0.85));
            };

            foto.onerror = function () {
                URL.revokeObjectURL(endereco);

                reject();
            };

            foto.src = endereco;
        });
    }

    campoArquivo.addEventListener('change', function () {
        const arquivo = campoArquivo.files[0];

        imagemEnviada = '';

        if (!arquivo) {
            mostrarPrevia(imagemAtual());

            return;
        }

        botaoProduto.disabled = true;

        reduzirImagem(arquivo)
            .then(function (resultado) {
                imagemEnviada = resultado;

                campoImagem.value = '';

                mostrarPrevia(resultado);
            })
            .catch(function () {
                campoArquivo.value = '';

                mostrarPrevia(imagemAtual());

                avisar('Não foi possível abrir essa imagem. Use um arquivo JPG ou PNG.');
            })
            .finally(function () {
                botaoProduto.disabled = false;
            });
    });

    campoImagem.addEventListener('change', function () {
        if (campoImagem.value.trim() !== '') {
            campoArquivo.value = '';

            imagemEnviada = '';
        }

        mostrarPrevia(imagemEnviada || campoImagem.value.trim() || imagemAtual());
    });

    function imagemAtual() {
        const produto = produtos.find((p) => p.id === idEditando);

        return produto ? produto.imagem : '';
    }

    // ===== EDITAR PRODUTO =====
    function editarProduto(id) {
        const produto = produtos.find((p) => p.id === id);

        if (!produto) return;

        limparFormulario();

        idEditando = id;

        estoqueAoAbrir = String(produto.estoque);

        document.getElementById('produto').value = produto.nome;

        document.getElementById('categoria').value = produto.categoria;

        document.getElementById('preco').value = produto.preco;

        document.getElementById('estoque-inicial').value = produto.estoque;

        document.getElementById('selo').value = produto.selo || '';

        // imagem enviada do computador é um texto enorme, então não vai para o campo
        campoImagem.value = produto.imagem.startsWith('data:') ? '' : produto.imagem;

        document.querySelectorAll('input[name="plataforma"]').forEach(function (opcao) {
            opcao.checked = produto.plataformas.includes(opcao.value);
        });

        mostrarPrevia(produto.imagem);

        document.getElementById('titulo-form').textContent = 'Editar produto: ' + produto.nome;

        botaoProduto.value = 'Salvar alterações';

        botaoCancelar.hidden = false;

        const secao = document.getElementById('cadastro');

        secao.style.scrollMarginTop = '90px'; // não esconde o título atrás do topo

        secao.scrollIntoView({ behavior: 'smooth', block: 'start' });

        document.getElementById('produto').focus({ preventScroll: true });
    }

    function limparFormulario() {
        idEditando = null;

        imagemEnviada = '';

        formProduto.reset();

        mostrarPrevia('');

        msgCadastro.hidden = true;

        document.getElementById('titulo-form').textContent = 'Cadastrar novo jogo ou gift card';

        botaoProduto.value = 'Cadastrar produto';

        botaoProduto.disabled = false;

        botaoCancelar.hidden = true;
    }

    botaoCancelar.addEventListener('click', limparFormulario);

    // ===== CADASTRAR OU SALVAR ALTERAÇÕES =====
    formProduto.addEventListener('submit', function (event) {
        event.preventDefault();

        let nome = document.getElementById('produto').value.trim();

        let categoria = document.getElementById('categoria').value;

        let preco = Number(document.getElementById('preco').value);

        let campoEstoque = document.getElementById('estoque-inicial').value;

        let estoque = Number(campoEstoque);

        let selo = document.getElementById('selo').value.trim();

        let imagem = imagemEnviada || campoImagem.value.trim() || imagemAtual();

        let plataformas = [];

        document.querySelectorAll('input[name="plataforma"]:checked').forEach(function (opcao) {
            plataformas.push(opcao.value);
        });

        if (
            nome === '' ||
            preco < 0 ||
            estoque < 0 ||
            !Number.isFinite(preco) ||
            !Number.isInteger(estoque)
        ) {
            avisar('Preencha os campos corretamente!');

            return;
        }

        if (plataformas.length === 0) {
            avisar('Selecione uma plataforma!');

            return;
        }

        if (imagem === '') {
            avisar('Informe a imagem do produto!');

            return;
        }

        if (
            produtos.some(
                (p) => p.id !== idEditando && p.nome.trim().toLowerCase() === nome.toLowerCase(),
            )
        ) {
            avisar('Já existe um produto com esse nome!');

            return;
        }

        let dadosProduto = {
            nome: nome,

            categoria: categoria,

            plataformas: plataformas,

            preco: preco,

            estoque: estoque,

            selo: selo,

            imagem: imagem,
        };

        const editando = idEditando !== null;

        if (editando) {
            const produto = produtos.find((p) => p.id === idEditando);

            if (!produto) return;

            // se o estoque não foi mexido, mantém o atual (pode ter havido uma venda)
            if (campoEstoque === estoqueAoAbrir) {
                dadosProduto.estoque = produto.estoque;
            }

            Object.assign(produto, dadosProduto);
        } else {
            dadosProduto.id = 'p' + Date.now();

            produtos.push(dadosProduto);
        }

        const salvou = salvarProdutos();

        atualizarTela();

        if (!salvou) return;

        limparFormulario();

        if (!editando) {
            document.getElementById('produto').focus();
        }

        msgCadastro.textContent = editando
            ? 'Produto atualizado com sucesso!'
            : 'Produto cadastrado com sucesso!';

        msgCadastro.hidden = false;
    });

    document.getElementById('btnSalvarEstoque').addEventListener('click', function () {
        let campos = tbodyEstoque.querySelectorAll('input[type="number"]');

        let valoresValidos = true;

        campos.forEach(function (campo) {
            let quantidade = Number(campo.value);

            if (campo.value.trim() === '' || !Number.isInteger(quantidade) || quantidade < 0) {
                valoresValidos = false;
            }
        });

        if (!valoresValidos) {
            avisar('Digite quantidades válidas!');

            return;
        }

        campos.forEach(function (campo) {
            let index = Number(campo.dataset.index);

            produtos[index].estoque = Number(campo.value);
        });

        salvarProdutos();

        atualizarTela();

        document.getElementById('msg-estoque').textContent = 'Estoque atualizado com sucesso!';

        document.getElementById('msg-estoque').hidden = false;
    });

    function excluirProduto(index) {
        let confirmar = confirm('Deseja excluir este produto?');

        if (confirmar) {
            if (produtos[index].id === idEditando) {
                limparFormulario();
            }

            produtos.splice(index, 1);

            salvarProdutos();

            atualizarTela();

            avisar('Produto excluído com sucesso!');
        }
    }
}

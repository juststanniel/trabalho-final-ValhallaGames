let carrinho = [];

function fmt(v) {
return 'R$ ' + Number(v).toFixed(2).replace('.', ',');
}

// BUSCAR PRODUTOS DO ADMINISTRADOR
function buscarEstoque() {
return JSON.parse(localStorage.getItem('valhallaProdutos')) || [];
}

// MOSTRAR PRODUTOS NO CATÁLOGO
function carregarProdutos() {

  const grade = document.getElementById('gradeProdutos');
  const produtos = buscarEstoque();

  // Imagens dos seis produtos originais
  const imagensPadrao = {
    "Grand Theft Auto VI": "gta6.jpg",
    "Red Dead Redemption 2": "rdr2.jpg",
    "Batman Arkham Trilogy": "batman.jpg",
    "Gift Card Xbox R$ 100": "gifts.jpg",
    "Gift Card PlayStation R$ 100": "gifts.jpg",
    "Gift Card Nintendo R$ 100": "gifts.jpg"
  };

  // Recuperar imagens que não foram salvas
  produtos.forEach(produto => {

    if (!produto.imagem && imagensPadrao[produto.nome]) {
      produto.imagem = imagensPadrao[produto.nome];
    }

  });

  // Salvar os caminhos recuperados
  localStorage.setItem('valhallaProdutos', JSON.stringify(produtos));

  grade.innerHTML = '';

  produtos.forEach((produto, index) => {

    const imagem = produto.imagem || 'gifts.jpg';
    const plataformas = produto.plataformas.join(' ');
    const nomePlataformas = produto.plataformas.join(' / ');

    const card = document.createElement('article');

    card.className = 'card-produto';
    card.dataset.cat = produto.categoria;
    card.dataset.plat = plataformas;

    card.innerHTML = `
      <img src="${imagem}" alt="${produto.nome}">

      <div class="card-body">

        <span class="tag">
          ${produto.selo || produto.categoria.toUpperCase()}
        </span>

        <h3>${produto.nome}</h3>

        <small>${nomePlataformas}</small>

        <div class="precos">
          <span class="novo">${fmt(produto.preco)}</span>
        </div>

        <button
          data-id="${index}"
          data-nome="${produto.nome}"
          data-preco="${produto.preco}"
          data-img="${imagem}">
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

const produtos = buscarEstoque();

document.querySelectorAll('.card-body button').forEach(btn => {

const produto = produtos.find(p => p.nome === btn.dataset.nome);

if (!produto || Number(produto.estoque) <= 0) {

  btn.disabled = true;
  btn.textContent = 'Esgotado';

} else {

  btn.disabled = false;
  btn.textContent = '+ Adicionar';

}

});

}

// ATUALIZAR CARRINHO
function atualizar() {

const lista = document.getElementById('drawerLista');

const total = carrinho.reduce((s, p) => s + p.preco, 0);

document.getElementById('drawerTotal').textContent = fmt(total);

document.getElementById('contadorTopo').textContent = carrinho.length;

document.getElementById('drawerVazio').style.display =
carrinho.length ? 'none' : 'block';

lista.innerHTML = '';

carrinho.forEach((p, i) => {

const li = document.createElement('li');

li.innerHTML = `
  <img src="${p.img}">
  <div class="info">
    <b>${p.nome}</b><br>
    <span style="color:#f5b301;font-weight:800">${fmt(p.preco)}</span>
  </div>
  <button>✕</button>
`;

li.querySelector('button').onclick = () => {
  carrinho.splice(i, 1);
  atualizar();
};

lista.appendChild(li);

});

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
document.getElementById('gradeProdutos').addEventListener('click', e => {

const btn = e.target.closest('button[data-nome]');

if (!btn) return;

const produtos = buscarEstoque();

const produto = produtos.find(p => p.nome === btn.dataset.nome);

if (!produto || Number(produto.estoque) <= 0) {
alert('Produto esgotado!');
atualizarDisponibilidade();
return;
}

const quantidade = carrinho.filter(
p => p.nome === produto.nome
).length;

if (quantidade >= Number(produto.estoque)) {
alert('Você atingiu o limite do estoque disponível!');
return;
}

carrinho.push({
nome: produto.nome,
preco: Number(produto.preco),
img: produto.imagem
});

atualizar();
abrir();

});

document.getElementById('abrirCarrinho').onclick = e => {
e.preventDefault();
abrir();
};

document.getElementById('fecharCarrinho').onclick = fechar;
document.getElementById('overlay').onclick = fechar;
document.getElementById('irParaPedido').onclick = fechar;

// FILTROS
let filtroAtual =
new URLSearchParams(location.search).get('filtro') || 'todos';

function aplicarFiltro() {

document.querySelectorAll('.filtros button').forEach(b => {
b.classList.toggle('ativo', b.dataset.filtro === filtroAtual);
});

let visiveis = 0;

document.querySelectorAll('.card-produto').forEach(card => {

const ok = filtroAtual === 'todos' ||
  card.dataset.cat === filtroAtual ||
  card.dataset.plat.includes(filtroAtual);

card.style.display = ok ? '' : 'none';

if (ok) visiveis++;

});

document.getElementById('semResultado').hidden = visiveis > 0;

}

document.querySelectorAll('.filtros button').forEach(b => {

b.onclick = () => {
filtroAtual = b.dataset.filtro;
aplicarFiltro();
};

});

// BUSCA
document.getElementById('formBusca').onsubmit = e => {

e.preventDefault();

const termo = document.getElementById('busca').value.toLowerCase();

document.querySelectorAll('.card-produto').forEach(card => {

card.style.display =
  card.textContent.toLowerCase().includes(termo) ? '' : 'none';

});

document.getElementById('semResultado').hidden =
document.querySelectorAll('.card-produto:not([style*="display: none"])').length > 0;

};

// FINALIZAR PEDIDO
document.getElementById('formPedido').onsubmit = e => {

  e.preventDefault();

  if (!carrinho.length) {
    alert('Carrinho vazio!');
    return;
  }

  const nome = document.getElementById('nome').value;
  const total = document.getElementById('drawerTotal').textContent;
  const quantidade = carrinho.length;

  document.getElementById('resultado').innerHTML = `
    <strong>Obrigado, ${nome}!</strong>
    <p>Seu pedido de ${quantidade} item(s) - ${total} - foi recebido!</p>
  `;

  carrinho = [];
  atualizar();

  document.getElementById('resultado').scrollIntoView({
    behavior: 'smooth'
  });

};

// ATUALIZAR ESTOQUE SE OUTRA ABA ALTERAR
window.addEventListener('storage', e => {

if (e.key === 'valhallaProdutos') {
carregarProdutos();
}

});

// INICIAR
carregarProdutos();
atualizar();
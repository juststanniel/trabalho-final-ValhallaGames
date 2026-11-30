let carrinho = [];

function fmt(v){
  return 'R$ ' + v.toFixed(2).replace('.',',');
}

function buscarEstoque(){
  return JSON.parse(localStorage.getItem('valhallaProdutos')) || [];
}

function atualizarDisponibilidade(){

  const produtos = buscarEstoque();

  document.querySelectorAll('.card-body button').forEach(btn=>{

    const produto = produtos.find(p => p.nome === btn.dataset.nome);

    if(!produto){
      btn.disabled = true;
      btn.textContent = 'Indisponível';
      return;
    }

    const estoque = Number(produto.estoque);

    if(estoque <= 0){
      btn.disabled = true;
      btn.textContent = 'Esgotado';
    }else{
      btn.disabled = false;
      btn.textContent = '+ Adicionar';
    }

  });
}

function atualizar(){

  const lista = document.getElementById('drawerLista');
  const total = carrinho.reduce((s,p)=>s+p.preco,0);

  document.getElementById('drawerTotal').textContent = fmt(total);
  document.getElementById('contadorTopo').textContent = carrinho.length;
  document.getElementById('drawerVazio').style.display = carrinho.length ? 'none' : 'block';

  lista.innerHTML = '';

  carrinho.forEach((p,i)=>{

    const li = document.createElement('li');

    li.innerHTML = `
      <img src="${p.img}">
      <div class="info">
        <b>${p.nome}</b><br>
        <span style="color:#f5b301;font-weight:800">${fmt(p.preco)}</span>
      </div>
      <button data-i="${i}">✕</button>
    `;

    li.querySelector('button').onclick = ()=>{
      carrinho.splice(i,1);
      atualizar();
    };

    lista.appendChild(li);

  });

}

function abrir(){
  document.getElementById('drawerCarrinho').classList.add('aberto');
  document.getElementById('overlay').classList.add('mostrar');
}

function fechar(){
  document.getElementById('drawerCarrinho').classList.remove('aberto');
  document.getElementById('overlay').classList.remove('mostrar');
}

document.querySelectorAll('.card-body button').forEach(btn=>{

  btn.onclick = ()=>{

    const produtos = buscarEstoque();

    const produto = produtos.find(p => p.nome === btn.dataset.nome);

    if(!produto){
      alert('Produto não encontrado no estoque!');
      atualizarDisponibilidade();
      return;
    }

    const estoque = Number(produto.estoque);

    const quantidadeNoCarrinho = carrinho.filter(
      p => p.nome === btn.dataset.nome
    ).length;

    if(estoque <= 0 || quantidadeNoCarrinho >= estoque){
      alert('Estoque insuficiente!');
      atualizarDisponibilidade();
      return;
    }

    carrinho.push({
      nome: btn.dataset.nome,
      preco: parseFloat(btn.dataset.preco),
      img: btn.dataset.img
    });

    atualizar();
    abrir();

  };

});

document.getElementById('abrirCarrinho').onclick = e=>{
  e.preventDefault();
  abrir();
};

document.getElementById('fecharCarrinho').onclick = fechar;
document.getElementById('overlay').onclick = fechar;
document.getElementById('irParaPedido').onclick = fechar;

let filtroAtual = new URLSearchParams(location.search).get('filtro') || 'todos';

function aplicarFiltro(){

  document.querySelectorAll('.filtros button').forEach(b=>
    b.classList.toggle('ativo', b.dataset.filtro===filtroAtual)
  );

  let visiveis = 0;

  document.querySelectorAll('.card-produto').forEach(card=>{

    const ok = filtroAtual==='todos' ||
      card.dataset.cat===filtroAtual ||
      card.dataset.plat.includes(filtroAtual);

    card.style.display = ok ? '' : 'none';

    if(ok) visiveis++;

  });

  document.getElementById('semResultado').hidden = visiveis>0;

}

document.querySelectorAll('.filtros button').forEach(b=>
  b.onclick = ()=>{
    filtroAtual=b.dataset.filtro;
    aplicarFiltro();
  }
);

aplicarFiltro();

document.getElementById('formBusca').onsubmit = e=>{

  e.preventDefault();

  const termo = document.getElementById('busca').value.toLowerCase();

  document.querySelectorAll('.card-produto').forEach(card=>{

    card.style.display = card.textContent.toLowerCase().includes(termo) ? '' : 'none';

  });

};

document.getElementById('formPedido').onsubmit = e=>{

  e.preventDefault();

  if(!carrinho.length){
    alert('Carrinho vazio!');
    return;
  }

  const nome = document.getElementById('nome').value;
  const total = document.getElementById('drawerTotal').textContent;

  document.getElementById('resultado').innerHTML = `
    <strong>Obrigado, ${nome}!</strong>
    <p>Seu pedido de ${carrinho.length} item(s) - ${total} - foi recebido!</p>
  `;

  carrinho=[];
  atualizar();

  document.getElementById('resultado').scrollIntoView({
    behavior:'smooth'
  });

};

window.addEventListener('storage', atualizarDisponibilidade);

atualizar();
atualizarDisponibilidade();

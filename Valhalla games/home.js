/ 1. Efeito de digitação no hero
const titulo = document.querySelector('.hero h2');
if(titulo){
  titulo.innerHTML = 'Jogos e Gift Cards para <span>Xbox, PlayStation</span> e Nintendo';
}

// 2. Adiciona preço e desconto nos cards automaticamente
const dados = [
  { desconto:'-70%', antigo:'R$ 299,90', novo:'R$ 89,90' },
  { desconto:'-50%', antigo:'R$ 199,90', novo:'R$ 99,90' },
  { desconto:'-60%', antigo:'R$ 149,90', novo:'R$ 59,90' },
  { desconto:'-30%', antigo:'R$ 200,00', novo:'R$ 140,00' },
];

document.querySelectorAll('.cards li').forEach((card, i) => {
  if(!dados[i]) return;
  card.innerHTML += `<span class="desconto">${dados[i].desconto}</span>`;
  const div = document.createElement('div');
  div.className = 'info';
  div.innerHTML = `<div class="preco"><span class="preco-antigo">${dados[i].antigo}</span><span class="preco-novo">${dados[i].novo}</span></div>`;
  // move o <p> pra dentro da info
  const p = card.querySelector('p');
  div.prepend(p);
  card.appendChild(div);
  card.addEventListener('click', () => window.location.href = 'produtos.html');
});

// 3. Busca ao vivo no header - filtra os cards sem trocar de página
const busca = document.getElementById('busca');
if(busca){
  busca.addEventListener('input', () => {
    const termo = busca.value.toLowerCase();
    document.querySelectorAll('.cards li').forEach(card => {
      const texto = card.textContent.toLowerCase();
      card.style.display = texto.includes(termo) ? '' : 'none';
    });
  });
  // impede o form de recarregar a página
  busca.closest('form').addEventListener('submit', e => e.preventDefault());
}

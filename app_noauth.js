
/*
  app_noauth.js - Caixa Juventude Aprisco (sem login)
  Versão sem autenticação: remove a necessidade de login e abre direto a interface principal.
  Instruções:
  1) Substitua a inclusão do seu app.js pelo app_noauth.js no HTML (type="module").
  2) Mantenha o firebaseConfig com as chaves do seu projeto (ou cole abaixo).
  3) Se quiser reativar o login depois, mantenha uma cópia do app.js original.
*/

// --- IMPORTS FIREBASE 12.3.0 (apenas Firestore, sem Auth) ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import { getFirestore, collection, doc, setDoc, getDocs, getDoc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";

// --- FIREBASE CONFIG ---
const firebaseConfig = {
  apiKey: "COLE_AQUI",
  authDomain: "COLE_AQUI.firebaseapp.com",
  projectId: "COLE_AQUI",
  storageBucket: "COLE_AQUI.appspot.com",
  messagingSenderId: "COLE_AQUI",
  appId: "COLE_AQUI"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- UI helpers ---
const el = id => document.getElementById(id);
const show = id => { try { el(id).classList.remove('hidden') } catch(e){} };
const hide = id => { try { el(id).classList.add('hidden') } catch(e){} };
const fmt = v => (Math.round(v*100)/100).toFixed(2);

// Ao carregar, mostra a seção principal direto (sem login)
document.addEventListener('DOMContentLoaded', () => {
  // se existir, esconde a área de autenticação e mostra a área principal
  hide('auth-section');
  show('main-section');
  // carrega cantinas normalmente
  loadCantinas().catch(err => console.error('Erro ao carregar cantinas:', err));
});

// -------- CANTINAS (mesmo código que você já tinha) --------
let currentCantinaId = null;

async function loadCantinas() {
  const list = el('cantina-list');
  if(!list) return;
  list.innerHTML = "";
  const snap = await getDocs(collection(db, 'cantinas'));
  snap.forEach(docSnap => {
    const data = docSnap.data();
    const div = document.createElement('div');
    div.className = 'item';
    div.innerHTML = `<span>${data.name}</span>
      <div>
        <button onclick="openCantina('${docSnap.id}')">Abrir</button>
        <button onclick="deleteCantina('${docSnap.id}')">Excluir</button>
      </div>`;
    list.appendChild(div);
  });
}

// Abrir cantina
window.openCantina = async function(id) {
  currentCantinaId = id;
  const docRef = doc(db, 'cantinas', id);
  const docSnap = await getDoc(docRef);
  if(!docSnap.exists()) return alert('Cantina não encontrada');
  const data = docSnap.data();
  if(el('cantina-title')) el('cantina-title').innerText = 'Cantina: ' + data.name;
  renderProducts(data.products || {});
  computeAndRenderTotals(data.sales || []);
  show('cantina-editor');
};

// Excluir cantina
window.deleteCantina = async function(id) {
  if(!confirm('Excluir essa cantina?')) return;
  await deleteDoc(doc(db, 'cantinas', id));
  loadCantinas();
};

// Nova cantina
if(el('btn-new-cantina')) {
  el('btn-new-cantina').addEventListener('click', async () => {
    const name = prompt('Nome da cantina (ex: Cantina Congresso 2025)');
    if(!name) return;
    const id = name.toLowerCase().replace(/[^a-z0-9]/g,'-') + '-' + Date.now();
    await setDoc(doc(db, 'cantinas', id), {
      name,
      createdAt: new Date(),
      products: {},
      sales: []
    });
    loadCantinas();
  });
}

// Adicionar produto
if(el('btn-add-prod')) {
  el('btn-add-prod').addEventListener('click', async () => {
    const name = el('prod-name').value.trim();
    const price = parseFloat(el('prod-price').value.replace(',','.'));
    const promo = el('prod-promo').value.trim();
    if(!name || !price) return alert('Preencha nome e preço');
    const prodId = name.toLowerCase().replace(/[^a-z0-9]/g,'-') + '-' + Date.now();
    const cantRef = doc(db, 'cantinas', currentCantinaId);
    const cSnap = await getDoc(cantRef);
    const data = cSnap.data();
    data.products = data.products || {};
    data.products[prodId] = { name, price, promo };
    await updateDoc(cantRef, { products: data.products });
    openCantina(currentCantinaId);
  });
}

// Registrar venda
if(el('btn-register-sale')) {
  el('btn-register-sale').addEventListener('click', async () => {
    const prodId = el('sel-prod').value;
    const pay = el('sel-pay').value;
    const qty = parseInt(el('qty').value);
    if(!prodId) return alert('Selecione um produto');
    if(!qty || qty < 1) return alert('Quantidade inválida');

    const cantRef = doc(db, 'cantinas', currentCantinaId);
    const cSnap = await getDoc(cantRef);
    const data = cSnap.data();
    const prod = data.products[prodId];
    if(!prod) return alert('Produto não encontrado');

    let unit = prod.price;
    let amount = 0;
    if(prod.promo && /^\d+x\d+$/.test(prod.promo)) {
      const [buy, payQty] = prod.promo.split('x').map(Number);
      const groups = Math.floor(qty / buy);
      const remainder = qty % buy;
      amount = groups * payQty * unit + remainder * unit;
    } else {
      amount = qty * unit;
    }

    const sale = { productId: prodId, qty, payMethod: pay, timestamp: new Date(), amount };
    data.sales = data.sales || [];
    data.sales.push(sale);
    await updateDoc(cantRef, { sales: data.sales });
    openCantina(currentCantinaId);
    loadCantinas();
  });
}

// Fechar editor
if(el('btn-close-cantina')) {
  el('btn-close-cantina').addEventListener('click', () => hide('cantina-editor'));
}

// Render produtos
function renderProducts(products) {
  const wrap = el('prod-list'); if(!wrap) return; wrap.innerHTML = '';
  const sel = el('sel-prod'); if(sel) sel.innerHTML = '<option value="">Selecione</option>';
  for(const id of Object.keys(products || {})) {
    const p = products[id];
    const it = document.createElement('div');
    it.className = 'item';
    it.innerHTML = `<div><strong>${p.name}</strong><div class="muted">R$ ${fmt(p.price)}</div></div>
      <div><small class="muted">${p.promo || ''}</small></div>`;
    wrap.appendChild(it);

    if(sel) {
      const o = document.createElement('option');
      o.value = id;
      o.innerText = p.name + ' — R$ ' + fmt(p.price);
      sel.appendChild(o);
    }
  }
}

// Totais da cantina
function computeAndRenderTotals(sales) {
  let total = 0, pix = 0, dinheiro = 0;
  for(const s of sales || []) {
    total += s.amount || 0;
    if(s.payMethod === 'pix') pix += s.amount || 0;
    else dinheiro += s.amount || 0;
  }
  if(el('cant-total')) el('cant-total').innerText = fmt(total);
  if(el('cant-pix')) el('cant-pix').innerText = fmt(pix);
  if(el('cant-dinheiro')) el('cant-dinheiro').innerText = fmt(dinheiro);
  computeGlobalTotals();
}

// Totais globais
async function computeGlobalTotals() {
  let total=0, pix=0, dinheiro=0;
  const snap = await getDocs(collection(db, 'cantinas'));
  snap.forEach(d => {
    const data = d.data();
    const sales = data.sales || [];
    for(const s of sales) {
      total += s.amount || 0;
      if(s.payMethod === 'pix') pix += s.amount || 0;
      else dinheiro += s.amount || 0;
    }
  });
  if(el('total-geral')) el('total-geral').innerText = fmt(total);
  if(el('total-pix')) el('total-pix').innerText = fmt(pix);
  if(el('total-dinheiro')) el('total-dinheiro').innerText = fmt(dinheiro);
}

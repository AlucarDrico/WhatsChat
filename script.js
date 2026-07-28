// 1. CONFIGURAÇÃO E INICIALIZAÇÃO DO FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyDYHV36lT3JE2F-RWgDs6ZrCsxVR2fCo0M",
  authDomain: "projetowattschat.firebaseapp.com",
  projectId: "projetowattschat",
  storageBucket: "projetowattschat.firebasestorage.app",
  messagingSenderId: "671287554959",
  appId: "1:671287554959:web:6cd0cb97e8fd28634811fa"
};

firebase.initializeApp(firebaseConfig);

const db = firebase.firestore();
const auth = firebase.auth();

// 2. SELEÇÃO DE ELEMENTOS DA TELA
const authContainer = document.getElementById('auth-container');
const chatContainer = document.getElementById('chat-container');
const emailInput = document.getElementById('auth-email');
const passwordInput = document.getElementById('auth-password');
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const logoutBtn = document.getElementById('logout-btn');
const authError = document.getElementById('auth-error');

const campoTexto = document.getElementById('message');
const btnEnviar = document.getElementById('send-btn');
const caixaMensagens = document.getElementById('chat-box');
const emojiBtns = document.querySelectorAll('.emoji-btn');

let usuarioAtual = null;

// 3. CONTROLE DE AUTENTICAÇÃO (LOGIN / CADASTRO)
auth.onAuthStateChanged((user) => {
  if (user) {
    // Usuário autenticado: oculta tela de login e mostra o chat
    usuarioAtual = user;
    authContainer.style.display = 'none';
    chatContainer.style.display = 'block';
    carregarMensagens();
  } else {
    // Usuário deslogado: mostra tela de login e oculta o chat
    usuarioAtual = null;
    authContainer.style.display = 'block';
    chatContainer.style.display = 'none';
    caixaMensagens.innerHTML = '';
  }
});

// Ação de Entrar
loginBtn.addEventListener('click', () => {
  const email = emailInput.value.trim();
  const senha = passwordInput.value.trim();

  auth.signInWithEmailAndPassword(email, senha)
    .catch((error) => {
      authError.textContent = "Erro ao entrar: " + error.message;
    });
});

// Ação de Cadastrar
registerBtn.addEventListener('click', () => {
  const email = emailInput.value.trim();
  const senha = passwordInput.value.trim();

  auth.createUserWithEmailAndPassword(email, senha)
    .catch((error) => {
      authError.textContent = "Erro ao cadastrar: " + error.message;
    });
});

// Ação de Sair (Logout)
logoutBtn.addEventListener('click', () => {
  auth.signOut();
});

// 4. INSERÇÃO DE EMOJIS NO CAMPO DE MENSAGEM
emojiBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    campoTexto.value += btn.textContent;
    campoTexto.focus();
  });
});

// 5. FUNÇÃO PARA ENVIAR MENSAGEM AO FIRESTORE
function enviarMensagem() {
  const texto = campoTexto.value.trim();

  if (texto === '' || !usuarioAtual) {
    return;
  }

  // Usa o e-mail do usuário (removendo o domínio) como nome do autor
  const autorNome = usuarioAtual.email.split('@')[0];

  db.collection("mensagens").add({
    autor: autorNome,
    texto: texto,
    criadoEm: firebase.firestore.FieldValue.serverTimestamp()
  });

  campoTexto.value = '';
}

// 6. EVENTOS DE DISPARO DE MENSAGEM
btnEnviar.addEventListener('click', enviarMensagem);

campoTexto.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    enviarMensagem();
  }
});

// 7. RECEBER MENSAGENS EM TEMPO REAL NO FIRESTORE
let unsubscribe = null;
function carregarMensagens() {
  if (unsubscribe) unsubscribe(); // Evita duplicação de listeners

  unsubscribe = db.collection("mensagens")
    .orderBy("criadoEm", "asc")
    .onSnapshot((snapshot) => {
      caixaMensagens.innerHTML = '';

      snapshot.forEach((doc) => {
        const mensagem = doc.data();
        if (mensagem.autor && mensagem.texto) {
          const divMsg = document.createElement('div');
          divMsg.classList.add('msg');
          divMsg.innerHTML = `<span class="msg-user">${mensagem.autor}:</span> ${mensagem.texto}`;
          caixaMensagens.appendChild(divMsg);
        }
      });

      caixaMensagens.scrollTop = caixaMensagens.scrollHeight;
    });
}
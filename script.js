// Referência do Banco de Dados
const db = firebase.database().ref("mensagens");

const inputNome = document.getElementById("nome");
const inputTexto = document.getElementById("texto");
const btnEnviar = document.getElementById("btnEnviar");
const caixaMensagens = document.getElementById("mensagens");

// 1. Enviar mensagem para o Firebase
btnEnviar.addEventListener("click", () => {
  if (inputTexto.value !== "" && inputNome.value !== "") {
    db.push({
      nome: inputNome.value,
      texto: inputTexto.value
    });
    inputTexto.value = ""; // Limpa o campo
  }
});

// 2. Escutar novas mensagens no Firebase em tempo real
db.on("child_added", (snapshot) => {
  const dados = snapshot.val();
  const elementoMensagem = document.createElement("p");
  elementoMensagem.innerHTML = `<strong>${dados.nome}:</strong> ${dados.texto}`;
  caixaMensagens.appendChild(elementoMensagem);
  caixaMensagens.scrollTop = caixaMensagens.scrollHeight; // Rola para a última mensagem
});
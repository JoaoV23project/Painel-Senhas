const anoAtual = new Date().getFullYear();
const mesAtual = new Date().getMonth() + 1;
const diaAtual = new Date().getDay();
const corpoTabela = document.getElementById('tabelaBody');
let contadorNormal = 1;
let contadorPreferencial = 1;
let contadorPlusPreferencial = 1;
function gerarSenha() {

  const guiche = document.getElementById('inGuiche').value;
  const nome = document.getElementById('inNome').value;
  const dataNascimento = document.getElementById('inNascimento').value
  const motivo = document.getElementById('inMotivo').value
  const preferenciaEspecial = document.getElementById('inPreferenciaEspecial').value
  
  const nascimento = dataNascimento.split('-');
  let idade = anoAtual - nascimento[0];
  if (mesAtual < nascimento[1] || (mesAtual == nascimento[1] && diaAtual < nascimento[2])) {
    idade--;
  }
  let senha = 'N';
  if(idade >= 60 && preferenciaEspecial == 'Nenhuma'){
    senha = 'P' + String(contadorPreferencial).padStart(3, '0');
    contadorPreferencial++;
  }
  else if(preferenciaEspecial != 'Nenhuma'){
    senha = '+P' + String(contadorPlusPreferencial).padStart(3, '0');
    contadorPlusPreferencial++;
  }
  else{
    senha += String(contadorNormal).padStart(3, '0');
    contadorNormal++;
  }

  console.log(guiche);
  console.log(nome);
  console.log(motivo);
  console.log(preferenciaEspecial);
  console.log(idade);
  console.log(senha);
}
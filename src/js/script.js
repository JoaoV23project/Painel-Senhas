(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);

  // CONFIGURAÇÃO: altere este número para definir quantos guichês existem.
  const QUANTIDADE_GUICHE = 4;
  let proximoGuiche = 1;

  function atribuirGuiche() {
    if (!Number.isInteger(QUANTIDADE_GUICHE) || QUANTIDADE_GUICHE < 1) {
      throw new Error('QUANTIDADE_GUICHE deve ser um número inteiro maior que zero.');
    }
    const guiche = `Guichê ${String(proximoGuiche).padStart(2, '0')}`;
    proximoGuiche = proximoGuiche >= QUANTIDADE_GUICHE ? 1 : proximoGuiche + 1;
    return guiche;
  }
  const state = {
    fila: [],
    historico: [],
    ultimaSenha: null,
    contadores: { N: 1, P: 1, '+P': 1 },
    normaisDesdePlus: 0,
    normaisDesdeP: 0,
    normaisChamadas: 0
  };

  const form = $('#formSenha');
  const tabelaBody = $('#tabelaBody');
  const historicoEl = $('#historico');
  const toast = $('#toast');
  let toastTimer;

  function idadeEm(data) {
    if (!data) return null;
    const nascimento = new Date(`${data}T00:00:00`);
    if (Number.isNaN(nascimento.getTime()) || nascimento > new Date()) return null;
    const hoje = new Date();
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    if (hoje.getMonth() < nascimento.getMonth() ||
        (hoje.getMonth() === nascimento.getMonth() && hoje.getDate() < nascimento.getDate())) idade--;
    return idade;
  }

  function classificar(idade, preferencia) {
    if (preferencia !== 'Nenhuma' || idade >= 80) return '+P';
    if (idade !== null && idade >= 60) return 'P';
    return 'N';
  }

  function proximaSenha(tipo) {
    const numero = String(state.contadores[tipo]++).padStart(3, '0');
    return `${tipo}${numero}`;
  }

  function mostrarToast(mensagem) {
    toast.textContent = mensagem;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2800);
  }

  function escapar(texto) {
    return String(texto).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
    })[char]);
  }

  function adicionarSenha(event) {
    event.preventDefault();
    const nome = $('#inNome').value.trim() || 'Paciente não identificado';
    const nascimento = $('#inNascimento').value;
    const idade = idadeEm(nascimento);
    if (nascimento && idade === null) {
      mostrarToast('Informe uma data de nascimento válida.');
      return;
    }
    const tipo = classificar(idade, $('#inPreferenciaEspecial').value);
    const senha = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      nome,
      tipo,
      codigo: proximaSenha(tipo),
      guiche: null,
      motivo: $('#inMotivo').value,
      criadaEm: new Date()
    };
    state.fila.push(senha);
    renderFila();
    form.reset();
    mostrarToast(`Senha ${senha.codigo} adicionada à fila.`);
    $('#inNome').focus();
  }

  function escolherProxima() {
    // A cada 3 chamadas normais, tenta chamar uma +P; a cada 6, uma P.
    // Se a senha prioritária ainda não estiver na fila, a prioridade permanece pendente.
    if (state.normaisDesdePlus >= 3) {
      const indice = state.fila.findIndex((item) => item.tipo === '+P');
      if (indice !== -1) {
        state.normaisDesdePlus = 0;
        return state.fila.splice(indice, 1)[0];
      }
    }
    if (state.normaisDesdeP >= 6) {
      const indice = state.fila.findIndex((item) => item.tipo === 'P');
      if (indice !== -1) {
        state.normaisDesdeP = 0;
        return state.fila.splice(indice, 1)[0];
      }
    }
    // Na ausência de prioridade pendente, mantém a ordem de chegada.
    const proxima = state.fila.shift();
    return proxima || null;
  }

  function chamarSenha() {
    if (!state.fila.length) {
      mostrarToast('Não há pacientes aguardando na fila.');
      return;
    }
    const chamada = escolherProxima();
    if (!chamada) return;

    if (chamada.tipo === 'N') {
      state.normaisChamadas++;
      state.normaisDesdePlus++;
      state.normaisDesdeP++;
    }

    chamada.guiche = atribuirGuiche();
    chamada.chamadaEm = new Date();
    state.ultimaSenha = chamada;
    state.historico.unshift(chamada);
    state.historico = state.historico.slice(0, 10);
    renderFila();
    renderPainel();
    mostrarToast(`Senha ${chamada.codigo} chamada para ${chamada.guiche}.`);
  }

  function renderFila() {
    $('#contadorFila').textContent = `${state.fila.length} aguardando`;
    if (!state.fila.length) {
      tabelaBody.innerHTML = '<tr class="empty-row"><td colspan="3">Nenhuma senha aguardando atendimento.</td></tr>';
      return;
    }
    tabelaBody.innerHTML = state.fila.map((item) => `
      <tr>
        <td><strong>${escapar(item.nome)}</strong><small>${escapar(item.motivo)}</small></td>
        <td><span class="type-badge ${item.tipo === 'N' ? 'badge-normal' : item.tipo === 'P' ? 'badge-priority' : 'badge-urgent'}">${item.tipo === 'N' ? 'Normal' : item.tipo === 'P' ? 'Preferencial' : 'Prioridade +'}</span></td>
        <td><strong class="table-ticket">${escapar(item.codigo)}</strong></td>
      </tr>`).join('');
  }

  function renderPainel() {
    const ultima = state.ultimaSenha;
    $('#ultimaSenha').textContent = ultima ? ultima.codigo : '---';
    $('#ultimoPaciente').textContent = ultima ? ultima.nome : 'Aguardando próxima chamada';
    $('#ultimoGuiche').textContent = ultima ? ultima.guiche : '—';
    $('#contadorHistorico').textContent = `${state.historico.length} / 10`;

    historicoEl.innerHTML = state.historico.length
      ? state.historico.map((item, index) => `
        <li class="history-item ${index === 0 ? 'history-latest' : ''}">
          <span class="history-index">${String(index + 1).padStart(2, '0')}</span>
          <span class="history-info"><strong>${escapar(item.codigo)}</strong><small>${escapar(item.nome)}</small></span>
          <span class="history-destination">${escapar(item.guiche)}<small>${item.chamadaEm.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</small></span>
        </li>`).join('')
      : '<li class="history-empty">As senhas chamadas aparecerão aqui.</li>';
  }

  function limparFila() {
    if (!state.fila.length) {
      mostrarToast('A fila já está vazia.');
      return;
    }
    if (!window.confirm('Deseja remover todas as senhas que ainda aguardam atendimento?')) return;
    state.fila = [];
    renderFila();
    mostrarToast('Fila de espera limpa.');
  }

  function atualizarDataHora() {
    const agora = new Date();
    $('#relogio').textContent = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    $('#dataHoje').textContent = agora.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'long' });
  }

  form.addEventListener('submit', adicionarSenha);
  $('#btnChamar').addEventListener('click', chamarSenha);
  $('#limparFila').addEventListener('click', limparFila);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target.tagName !== 'INPUT' && event.target.tagName !== 'SELECT' && event.target.tagName !== 'TEXTAREA') {
      event.preventDefault();
      chamarSenha();
    }
  });

  atualizarDataHora();
  setInterval(atualizarDataHora, 15000);
  renderFila();
  renderPainel();
})();

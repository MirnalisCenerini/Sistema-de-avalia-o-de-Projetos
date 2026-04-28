// Banco de dados local
let trabalhos = JSON.parse(localStorage.getItem('trabalhos')) || [];
let votos = JSON.parse(localStorage.getItem('votos')) || [];

// SENHA DO ADMINISTRADOR
const SENHA_ADMIN = "mir2145C*";

// ==================== CONTROLE DE TELAS ====================

function solicitarSenhaAdmin() {
    document.getElementById('modal-senha').style.display = 'flex';
    document.getElementById('senha-admin-modal').value = '';
    document.getElementById('msg-erro-senha-modal').innerHTML = '';
}

function fecharModal() {
    document.getElementById('modal-senha').style.display = 'none';
}

function verificarSenhaModal() {
    const senha = document.getElementById('senha-admin-modal').value;
    const msgErro = document.getElementById('msg-erro-senha-modal');
    
    if (senha === SENHA_ADMIN) {
        fecharModal();
        modoAdmin();
    } else {
        msgErro.innerHTML = 'Senha incorreta! Tente novamente.';
    }
}

function modoConvidado() {
    document.getElementById('botoes-modo').style.display = 'none';
    document.getElementById('area-admin').style.display = 'none';
    document.getElementById('area-convidado').style.display = 'block';
    atualizarSelectTrabalhos();
    limparFormularioVotacao();
}

function modoAdmin() {
    document.getElementById('botoes-modo').style.display = 'none';
    document.getElementById('area-convidado').style.display = 'none';
    document.getElementById('area-admin').style.display = 'block';
    mostrarResultados();
    carregarGerenciamentoTrabalhos();
    carregarGerenciamentoVotos();
}

function voltarModos() {
    document.getElementById('botoes-modo').style.display = 'flex';
    document.getElementById('area-admin').style.display = 'none';
    document.getElementById('area-convidado').style.display = 'none';
}

function mostrarAbaAdmin(abaNome) {
    document.querySelectorAll('#area-admin .aba').forEach(aba => {
        aba.classList.remove('active');
    });
    
    document.querySelectorAll('#area-admin .aba-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(`aba-admin-${abaNome}`).classList.add('active');
    
    if (abaNome === 'resultados') {
        mostrarResultados();
    } else if (abaNome === 'gerenciar') {
        carregarGerenciamentoTrabalhos();
    } else if (abaNome === 'votos') {
        carregarGerenciamentoVotos();
    }
}

// ==================== SALVAR DADOS ====================

function salvarDados() {
    localStorage.setItem('trabalhos', JSON.stringify(trabalhos));
    localStorage.setItem('votos', JSON.stringify(votos));
}

// ==================== CADASTRO DE TRABALHOS ====================

function cadastrarTrabalho() {
    const nomeTrabalho = document.getElementById('nome-trabalho').value.trim();
    const mensagemDiv = document.getElementById('mensagem-cadastro');
    
    if (nomeTrabalho === '') {
        mostrarMensagem('mensagem-cadastro', 'Por favor, digite o nome do trabalho!', 'erro');
        return;
    }
    
    if (trabalhos.some(t => t.nome === nomeTrabalho)) {
        mostrarMensagem('mensagem-cadastro', 'Este trabalho já está cadastrado!', 'erro');
        return;
    }
    
    trabalhos.push({
        nome: nomeTrabalho,
        dataCadastro: new Date().toLocaleString()
    });
    
    salvarDados();
    document.getElementById('nome-trabalho').value = '';
    atualizarSelectTrabalhos();
    carregarGerenciamentoTrabalhos();
    carregarGerenciamentoVotos();
    
    mostrarMensagem('mensagem-cadastro', `Trabalho "${nomeTrabalho}" cadastrado com sucesso!`, 'sucesso');
    
    setTimeout(() => {
        const msgDiv = document.getElementById('mensagem-cadastro');
        msgDiv.className = 'mensagem';
        msgDiv.style.display = 'none';
    }, 3000);
}

// ==================== EXCLUSÃO DE TRABALHOS ====================

function excluirTrabalho(nomeTrabalho) {
    if (confirm(`Tem certeza que deseja excluir o trabalho "${nomeTrabalho}"?\n\nATENÇÃO: Todos os votos deste trabalho também serão excluídos!`)) {
        // Remover trabalho
        trabalhos = trabalhos.filter(t => t.nome !== nomeTrabalho);
        
        // Remover votos deste trabalho
        votos = votos.filter(v => v.trabalho !== nomeTrabalho);
        
        salvarDados();
        atualizarSelectTrabalhos();
        carregarGerenciamentoTrabalhos();
        carregarGerenciamentoVotos();
        mostrarResultados();
        
        alert(`Trabalho "${nomeTrabalho}" e seus votos foram excluídos!`);
    }
}

function excluirTodosTrabalhos() {
    if (confirm('⚠️ ATENÇÃO! Isso irá excluir TODOS os trabalhos e TODOS os votos!\n\nTem certeza?')) {
        trabalhos = [];
        votos = [];
        salvarDados();
        atualizarSelectTrabalhos();
        carregarGerenciamentoTrabalhos();
        carregarGerenciamentoVotos();
        mostrarResultados();
        alert('Todos os trabalhos e votos foram excluídos!');
    }
}

function carregarGerenciamentoTrabalhos() {
    const container = document.getElementById('lista-gerenciar-trabalhos');
    if (!container) return;
    
    if (trabalhos.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#999;">Nenhum trabalho cadastrado.</p>';
        return;
    }
    
    container.innerHTML = '';
    trabalhos.forEach(trabalho => {
        const votosTrabalho = votos.filter(v => v.trabalho === trabalho.nome);
        
        const div = document.createElement('div');
        div.className = 'trabalho-item';
        div.innerHTML = `
            <div class="trabalho-info">
                <div class="trabalho-nome">📌 ${trabalho.nome}</div>
                <div class="trabalho-detalhes">
                    Cadastrado em: ${trabalho.dataCadastro}<br>
                    Total de votos: ${votosTrabalho.length}
                </div>
            </div>
            <button class="btn-excluir-trabalho" onclick="excluirTrabalho('${trabalho.nome.replace(/'/g, "\\'")}')">🗑️ Excluir</button>
        `;
        container.appendChild(div);
    });
}

// ==================== EXCLUSÃO DE VOTOS ====================

function excluirVoto(index) {
    if (confirm('Tem certeza que deseja excluir este voto?')) {
        votos.splice(index, 1);
        salvarDados();
        carregarGerenciamentoVotos();
        mostrarResultados();
        alert('Voto excluído com sucesso!');
    }
}

function excluirVotosPorAvaliador() {
    const avaliador = document.getElementById('select-avaliador').value;
    if (!avaliador) {
        alert('Selecione um avaliador!');
        return;
    }
    
    const quantidade = votos.filter(v => v.avaliador === avaliador).length;
    if (confirm(`Tem certeza que deseja excluir TODOS os ${quantidade} voto(s) do avaliador "${avaliador}"?`)) {
        votos = votos.filter(v => v.avaliador !== avaliador);
        salvarDados();
        carregarGerenciamentoVotos();
        mostrarResultados();
        alert(`${quantidade} voto(s) excluído(s)!`);
    }
}

function excluirVotosPorTrabalho() {
    const trabalho = document.getElementById('select-trabalho-voto').value;
    if (!trabalho) {
        alert('Selecione um trabalho!');
        return;
    }
    
    const quantidade = votos.filter(v => v.trabalho === trabalho).length;
    if (confirm(`Tem certeza que deseja excluir TODOS os ${quantidade} voto(s) do trabalho "${trabalho}"?`)) {
        votos = votos.filter(v => v.trabalho !== trabalho);
        salvarDados();
        carregarGerenciamentoVotos();
        mostrarResultados();
        alert(`${quantidade} voto(s) excluído(s)!`);
    }
}

function excluirTodosVotos() {
    if (confirm('⚠️ ATENÇÃO! Isso irá excluir TODOS os votos!\n\nTem certeza?')) {
        votos = [];
        salvarDados();
        carregarGerenciamentoVotos();
        mostrarResultados();
        alert('Todos os votos foram excluídos!');
    }
}

function carregarGerenciamentoVotos() {
    // Carregar lista de votos
    const container = document.getElementById('lista-todos-votos');
    if (!container) return;
    
    // Carregar selects
    const selectAvaliador = document.getElementById('select-avaliador');
    const selectTrabalho = document.getElementById('select-trabalho-voto');
    
    if (selectAvaliador) {
        const avaliadores = [...new Set(votos.map(v => v.avaliador))];
        selectAvaliador.innerHTML = '<option value="">-- Selecione um avaliador --</option>';
        avaliadores.forEach(av => {
            const option = document.createElement('option');
            option.value = av;
            option.textContent = `${av} (${votos.filter(v => v.avaliador === av).length} votos)`;
            selectAvaliador.appendChild(option);
        });
    }
    
    if (selectTrabalho) {
        selectTrabalho.innerHTML = '<option value="">-- Selecione um trabalho --</option>';
        trabalhos.forEach(trabalho => {
            const votosTrab = votos.filter(v => v.trabalho === trabalho.nome).length;
            const option = document.createElement('option');
            option.value = trabalho.nome;
            option.textContent = `${trabalho.nome} (${votosTrab} votos)`;
            selectTrabalho.appendChild(option);
        });
    }
    
    // Lista de votos
    if (votos.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#999;">Nenhum voto registrado.</p>';
        return;
    }
    
    container.innerHTML = '';
    votos.forEach((voto, index) => {
        const div = document.createElement('div');
        div.className = 'voto-item';
        div.innerHTML = `
            <div class="voto-info">
                <div class="voto-avaliador">👤 ${voto.avaliador}</div>
                <div class="voto-detalhes">
                    Trabalho: ${voto.trabalho}<br>
                    Desenvolvimento: ${voto.desenvolvimento} | Ideia: ${voto.ideia}<br>
                    Média: ${voto.media.toFixed(1)} | Data: ${voto.data}
                </div>
            </div>
            <button class="btn-excluir-voto" onclick="excluirVoto(${index})">🗑️ Excluir</button>
        `;
        container.appendChild(div);
    });
}

// ==================== VOTAÇÃO ====================

function atualizarSelectTrabalhos() {
    const select = document.getElementById('trabalho-selecionado');
    if (!select) return;
    
    select.innerHTML = '<option value="">-- Selecione um trabalho --</option>';
    
    trabalhos.forEach(trabalho => {
        const option = document.createElement('option');
        option.value = trabalho.nome;
        option.textContent = trabalho.nome;
        select.appendChild(option);
    });
}

function limparFormularioVotacao() {
    const inputs = ['nome-avaliador', 'trabalho-selecionado'];
    inputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    
    const notaDev = document.getElementById('nota-dev');
    const notaIdeia = document.getElementById('nota-ideia');
    if (notaDev) notaDev.value = '5';
    if (notaIdeia) notaIdeia.value = '5';
    
    const sliderDev = document.getElementById('slider-dev');
    const sliderIdeia = document.getElementById('slider-ideia');
    if (sliderDev) sliderDev.value = '5';
    if (sliderIdeia) sliderIdeia.value = '5';
}

function registrarVoto() {
    const nomeAvaliador = document.getElementById('nome-avaliador').value.trim();
    const trabalhoSelecionado = document.getElementById('trabalho-selecionado').value;
    let notaDev = parseFloat(document.getElementById('nota-dev').value);
    let notaIdeia = parseFloat(document.getElementById('nota-ideia').value);
    const mensagemDiv = document.getElementById('mensagem-voto');
    
    if (nomeAvaliador === '') {
        mostrarMensagem('mensagem-voto', 'Por favor, digite seu nome!', 'erro');
        return;
    }
    
    if (trabalhoSelecionado === '') {
        mostrarMensagem('mensagem-voto', 'Por favor, selecione um trabalho!', 'erro');
        return;
    }
    
    if (isNaN(notaDev) || notaDev < 0 || notaDev > 10) {
        mostrarMensagem('mensagem-voto', 'Nota de desenvolvimento inválida! Use valores de 0 a 10', 'erro');
        return;
    }
    
    if (isNaN(notaIdeia) || notaIdeia < 0 || notaIdeia > 10) {
        mostrarMensagem('mensagem-voto', 'Nota de ideia inválida! Use valores de 0 a 10', 'erro');
        return;
    }
    
    const media = (notaDev + notaIdeia) / 2;
    
    const voto = {
        avaliador: nomeAvaliador,
        trabalho: trabalhoSelecionado,
        desenvolvimento: notaDev,
        ideia: notaIdeia,
        media: media,
        data: new Date().toLocaleString()
    };
    
    votos.push(voto);
    salvarDados();
    
    limparFormularioVotacao();
    
    mostrarMensagem('mensagem-voto', `✅ Voto registrado! Média: ${media.toFixed(1)}`, 'sucesso');
    
    setTimeout(() => {
        const msgDiv = document.getElementById('mensagem-voto');
        msgDiv.className = 'mensagem';
        msgDiv.style.display = 'none';
    }, 3000);
}

// ==================== RESULTADOS ====================

function mostrarResultados() {
    const container = document.getElementById('resultados-container');
    if (!container) return;
    
    if (trabalhos.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#999;">Nenhum trabalho cadastrado ainda.</p>';
        return;
    }
    
    if (votos.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#999;">Nenhum voto registrado ainda.</p>';
        return;
    }
    
    const medias = {};
    trabalhos.forEach(trabalho => {
        const votosTrabalho = votos.filter(v => v.trabalho === trabalho.nome);
        
        if (votosTrabalho.length > 0) {
            const somaDesenvolvimento = votosTrabalho.reduce((sum, v) => sum + v.desenvolvimento, 0);
            const somaIdeia = votosTrabalho.reduce((sum, v) => sum + v.ideia, 0);
            const mediaDesenvolvimento = somaDesenvolvimento / votosTrabalho.length;
            const mediaIdeia = somaIdeia / votosTrabalho.length;
            const mediaGeral = (mediaDesenvolvimento + mediaIdeia) / 2;
            
            medias[trabalho.nome] = {
                mediaGeral: mediaGeral,
                mediaDesenvolvimento: mediaDesenvolvimento,
                mediaIdeia: mediaIdeia,
                totalVotos: votosTrabalho.length
            };
        } else {
            medias[trabalho.nome] = {
                mediaGeral: 0,
                mediaDesenvolvimento: 0,
                mediaIdeia: 0,
                totalVotos: 0
            };
        }
    });
    
    const ranking = Object.entries(medias).sort((a, b) => b[1].mediaGeral - a[1].mediaGeral);
    
    container.innerHTML = '';
    ranking.forEach(([nome, dados], index) => {
        const div = document.createElement('div');
        div.className = 'trabalho-resultado';
        
        if (index === 0) div.classList.add('medalha-ouro');
        else if (index === 1) div.classList.add('medalha-prata');
        else if (index === 2) div.classList.add('medalha-bronze');
        
        let medalha = '';
        if (index === 0) medalha = '🥇 ';
        else if (index === 1) medalha = '🥈 ';
        else if (index === 2) medalha = '🥉 ';
        
        div.innerHTML = `
            <h4>${medalha}${index + 1}º LUGAR: ${nome}</h4>
            <div class="media">Média Geral: ${dados.mediaGeral.toFixed(1)}</div>
            <div class="detalhes">
                📊 Desenvolvimento: ${dados.mediaDesenvolvimento.toFixed(1)}<br>
                💡 Ideia: ${dados.mediaIdeia.toFixed(1)}<br>
                👥 Total de avaliações: ${dados.totalVotos}
            </div>
        `;
        container.appendChild(div);
    });
}

// ==================== EXPORTAR EXCEL ====================

function exportarExcel() {
    if (votos.length === 0) {
        alert('Não há votos para exportar!');
        return;
    }
    
    let csv = "Avaliador,Trabalho,Desenvolvimento,Ideia,Média,Data\n";
    
    votos.forEach(voto => {
        csv += `"${voto.avaliador}","${voto.trabalho}",${voto.desenvolvimento},${voto.ideia},${voto.media},"${voto.data}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', 'votacoes.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ==================== UTILITÁRIOS ====================

function mostrarMensagem(elementId, texto, tipo) {
    const div = document.getElementById(elementId);
    div.textContent = texto;
    div.className = `mensagem ${tipo}`;
    div.style.display = 'block';
}

function configurarSliders() {
    const sliderDev = document.getElementById('slider-dev');
    const inputDev = document.getElementById('nota-dev');
    const sliderIdeia = document.getElementById('slider-ideia');
    const inputIdeia = document.getElementById('nota-ideia');
    
    if (sliderDev && inputDev) {
        sliderDev.addEventListener('input', () => {
            inputDev.value = sliderDev.value;
        });
        
        inputDev.addEventListener('input', () => {
            sliderDev.value = inputDev.value;
        });
    }
    
    if (sliderIdeia && inputIdeia) {
        sliderIdeia.addEventListener('input', () => {
            inputIdeia.value = sliderIdeia.value;
        });
        
        inputIdeia.addEventListener('input', () => {
            sliderIdeia.value = inputIdeia.value;
        });
    }
}

function inicializar() {
    configurarSliders();
    atualizarSelectTrabalhos();
    
    if (trabalhos.length === 0) {
        trabalhos.push(
            { nome: "Robô Seguidor de Linha", dataCadastro: new Date().toLocaleString() },
            { nome: "Jogo Educativo em Scratch", dataCadastro: new Date().toLocaleString() },
            { nome: "Site de Divulgação Científica", dataCadastro: new Date().toLocaleString() }
        );
        salvarDados();
        atualizarSelectTrabalhos();
    }
}

window.onload = inicializar;
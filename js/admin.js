/* ==========================================
   ADMIN.JS - PAINEL ADMINISTRATIVO
   ========================================== */

   document.addEventListener('DOMContentLoaded', async function() {
    const listaContatos = document.getElementById('listaContatos');
    const buscaInput = document.getElementById('busca');
    const btnAtualizar = document.getElementById('btnAtualizar');
    const btnLimpar = document.getElementById('btnLimpar');
    
    let contatosCache = [];
    
    const MENSAGEM_PADRAO = (nome) => 
      `Olá! Aqui é o Guilherme Dalke, vi que se interessou em nossas soluções. Podemos marcar uma reunião amanhã às 17h?`;
    
    if (!listaContatos) {
      console.error('Elemento listaContatos não encontrado');
      return;
    }
    
    await carregaContatos();
    
    if (btnAtualizar) {
      btnAtualizar.addEventListener('click', carregaContatos);
    }
    
    if (btnLimpar) {
      btnLimpar.addEventListener('click', () => {
        if (buscaInput) buscaInput.value = '';
        filtrarContatos();
      });
    }
    
    if (buscaInput) {
      buscaInput.addEventListener('input', debounce(filtrarContatos, 300));
    }
    
    async function carregaContatos() {
      mostrarLoading(true);
      
      try {
        if (typeof supabaseClient === 'undefined' || !supabaseClient) {
          throw new Error('Supabase não inicializado. Verifique se o script do Supabase está carregado antes de supabase.js.');
        }
        
        var data, error;
        var q = supabaseClient.from('contatos').select('*');
        var res = await q.order('data_envio', { ascending: false });
        data = res.data;
        error = res.error;
        
        if (error && (error.code === 'PGRST116' || error.message && error.message.indexOf('column') !== -1)) {
          res = await supabaseClient.from('contatos').select('*').order('created_at', { ascending: false });
          data = res.data;
          error = res.error;
        }
        
        if (error) throw error;
        
        contatosCache = Array.isArray(data) ? data : [];
        renderizarContatos(contatosCache);
        atualizarEstatisticas();
        
      } catch (err) {
        console.error('Erro ao carregar contatos:', err);
        mostrarErro('Erro ao carregar mensagens: ' + (err.message || 'Verifique a conexão e as permissões RLS da tabela "contatos" no Supabase.'));
      } finally {
        mostrarLoading(false);
      }
    }
    
    function renderizarContatos(contatos) {
      if (!contatos || contatos.length === 0) {
        listaContatos.innerHTML = `
          <div class="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="64" height="64">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <h3>Nenhuma mensagem recebida</h3>
            <p>As mensagens enviadas pelo formulário aparecerão aqui.</p>
          </div>
        `;
        return;
      }
      
      listaContatos.innerHTML = contatos.map((contato, index) => criarCardHTML(contato, index)).join('');
      
      document.querySelectorAll('.btn-excluir').forEach(btn => {
        btn.addEventListener('click', handleExcluir);
      });
    }
    
    function criarCardHTML(contato, index) {
      const id = contato.id || index;
      const nome = contato.nome || 'Sem nome';
      const empresa = contato.empresa || 'Não informada';
      const telefone = contato.telefone || '';
      const servico = contato.servico || 'Não especificado';
      const mensagem = contato.mensagem || '';
      const data = formatarData(contato.data_envio || contato.created_at);
      
      const telefoneLimpo = telefone.replace(/\D/g, '');
      const linkWhatsApp = telefoneLimpo 
        ? `https://wa.me/55${telefoneLimpo}?text=${encodeURIComponent(MENSAGEM_PADRAO(nome))}`
        : '#';
      
      return `
        <article class="card-contato" data-id="${id}">
          <div class="data">${data}</div>
          <h3>${escapeHtml(nome)}</h3>
          
          <div class="info-row">
            <span class="label">Empresa</span>
            <span class="dado">${escapeHtml(empresa)}</span>
          </div>
          
          <div class="info-row">
            <span class="label">Telefone</span>
            <span class="dado">${telefone || 'Não informado'}</span>
          </div>
          
          <div class="info-row">
            <span class="label">Serviço desejado</span>
            <span class="dado">${escapeHtml(servico)}</span>
          </div>
          
          ${mensagem ? `
            <div class="info-row">
              <span class="label">Mensagem</span>
              <div class="mensagem">${escapeHtml(mensagem)}</div>
            </div>
          ` : ''}
          
          <div class="acoes">
            ${telefoneLimpo ? `
              <a href="${linkWhatsApp}" target="_blank" class="btn wpp small">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.21c-.17.51-.92 1.21-1.14 1.39-.06.05-.12.08-.15.12-.12.15 0 .39.23.65.16.18.39.42.56.57.26.23.03.54-.13.72l-.74.9c-.15.18-.3.15-.49 0-.18-.15-.77-.58-1.29-1.09-.72-.69-1.2-1.22-1.33-1.55-.03-.06-.03-.15.06-.24.09-.09.18-.21.27-.33.09-.12.12-.21.18-.33.06-.12.03-.24-.03-.33-.06-.09-.51-.88-.69-1.18-.18-.3-.36-.24-.51-.24h-.44c-.15 0-.39.06-.57.3-.18.24-.72.88-.72 2.15s.75 2.49.84 2.64c.09.15 1.47 2.24 3.57 3.15.5.21.89.34 1.19.45.5.18.96.15 1.32.09.42-.06 1.29-.53 1.47-1.05.18-.51.18-.96.12-1.05-.06-.09-.18-.15-.36-.24z"/>
                </svg>
                Conversar no WhatsApp
              </a>
            ` : ''}
            <button class="btn danger small btn-excluir" data-id="${id}">Excluir</button>
          </div>
        </article>
      `;
    }
    
    async function handleExcluir(e) {
      const btn = e.target;
      const id = btn.dataset.id;
      
      if (!confirm('Tem certeza que deseja excluir esta mensagem?')) return;
      
      btn.disabled = true;
      btn.textContent = 'Excluindo...';
      
      try {
        if (typeof supabaseClient !== 'undefined' && supabaseClient && !isNaN(id)) {
          const { error } = await supabaseClient
            .from('contatos')
            .delete()
            .eq('id', id);
            
          if (error) throw error;
        }
        
        contatosCache = contatosCache.filter((c, i) => (c.id || i.toString()) !== id);
        renderizarContatos(contatosCache);
        atualizarEstatisticas();
        
      } catch (error) {
        console.error('Erro ao excluir:', error);
        alert('Erro ao excluir mensagem');
        btn.disabled = false;
        btn.textContent = 'Excluir';
      }
    }
    
    function filtrarContatos() {
      const termo = buscaInput ? buscaInput.value.toLowerCase().trim() : '';
      
      let filtrados = contatosCache;
      
      if (termo) {
        filtrados = filtrados.filter(c => 
          (c.nome && c.nome.toLowerCase().includes(termo)) ||
          (c.empresa && c.empresa.toLowerCase().includes(termo)) ||
          (c.telefone && c.telefone.includes(termo)) ||
          (c.servico && c.servico.toLowerCase().includes(termo))
        );
      }
      
      renderizarContatos(filtrados);
    }
    
    function atualizarEstatisticas() {
      const totalEl = document.getElementById('totalContatos');
      const hojeEl = document.getElementById('contatosHoje');
      
      if (totalEl) totalEl.textContent = contatosCache.length;
      
      if (hojeEl) {
        const hoje = new Date().toDateString();
        const contatosHoje = contatosCache.filter(c => {
          const data = new Date(c.data_envio || c.created_at);
          return data && data.toDateString() === hoje;
        }).length;
        hojeEl.textContent = contatosHoje;
      }
    }
    
    function formatarData(dataString) {
      if (!dataString) return 'Data não disponível';
      
      try {
        const data = new Date(dataString);
        if (isNaN(data.getTime())) return 'Data inválida';
        
        return data.toLocaleString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      } catch (e) {
        return 'Data inválida';
      }
    }
    
    function escapeHtml(text) {
      if (!text) return '';
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }
    
    function debounce(func, wait) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    }
    
    function mostrarLoading(show) {
      if (show) {
        listaContatos.innerHTML = `
          <div class="empty-state">
            <div class="loading" style="width: 40px; height: 40px; border-width: 4px; border-color: var(--azul); border-top-color: transparent;"></div>
            <p>Carregando mensagens...</p>
          </div>
        `;
      }
    }
    
    function mostrarErro(mensagem) {
      listaContatos.innerHTML = `
        <div class="empty-state" style="color: var(--vermelho);">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="64" height="64" style="color: var(--vermelho);">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <h3>${mensagem}</h3>
          <button onclick="location.reload()" class="btn outline" style="margin-top: 1rem;">Tentar novamente</button>
        </div>
      `;
    }
    
    console.log('✓ Admin.js carregado com sucesso');
  });
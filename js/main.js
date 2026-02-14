/* ==========================================
   MAIN.JS - FUNCIONALIDADES GLOBAIS
   ========================================== */

   document.addEventListener('DOMContentLoaded', function() {
    // ---------- MENU MOBILE ----------
    const hamburger = document.getElementById('hamburger');
    const menu = document.getElementById('menu');
  
    function fecharMenu() {
      if (menu && menu.classList.contains('aberto')) {
        menu.classList.remove('aberto');
        if (hamburger) {
          hamburger.setAttribute('aria-expanded', 'false');
          hamburger.innerHTML = '☰';
        }
      }
    }
  
    if (hamburger && menu) {
      hamburger.addEventListener('click', function() {
        menu.classList.toggle('aberto');
        const isOpen = menu.classList.contains('aberto');
        hamburger.setAttribute('aria-expanded', isOpen);
        hamburger.innerHTML = isOpen ? '✕' : '☰';
      });
  
      menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', fecharMenu);
      });
  
      document.addEventListener('click', function(e) {
        if (menu.classList.contains('aberto') && !menu.contains(e.target) && !hamburger.contains(e.target)) {
          fecharMenu();
        }
      });
    }
  
    // ---------- ANIMAÇÃO DE SCROLL ----------
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };
  
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, observerOptions);
  
    const animElements = document.querySelectorAll('.card, .servico, .missao-visao-valores article');
    animElements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });
  
    // ---------- FORMULÁRIO DE CONTATO ----------
    const formContato = document.getElementById('formContato');
    if (formContato) {
      formContato.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const btnSubmit = formContato.querySelector('button[type="submit"]');
        const msgStatus = document.getElementById('msgStatus');
        const originalText = btnSubmit.innerHTML;
        
        const nome = formContato.nome.value.trim();
        const telefone = formContato.telefone.value.trim();
        const servico = formContato.servico.value;
        
        if (!nome || !telefone || !servico) {
          showMessage(msgStatus, 'Por favor, preencha todos os campos obrigatórios.', 'erro');
          return;
        }
        
        const telefoneLimpo = telefone.replace(/\D/g, '');
        if (telefoneLimpo.length < 10) {
          showMessage(msgStatus, 'Por favor, insira um telefone válido com DDD.', 'erro');
          return;
        }
        
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = '<span class="loading"></span> Enviando...';
        
        try {
          const dados = {
            nome: nome,
            empresa: formContato.empresa.value.trim() || null,
            telefone: telefone,
            servico: servico,
            mensagem: formContato.mensagem.value.trim() || null,
            data_envio: new Date().toISOString()
          };
          
          if (typeof supabaseClient !== 'undefined' && supabaseClient) {
            const { data, error } = await supabaseClient
              .from('contatos')
              .insert([dados]);
              
            if (error) throw error;
          }
          
          showMessage(msgStatus, 'Mensagem enviada com sucesso! Entraremos em contato em breve.', 'ok');
          formContato.reset();
          
        } catch (error) {
          console.error('Erro ao enviar:', error);
          showMessage(msgStatus, 'Erro ao enviar mensagem. Tente novamente ou use o WhatsApp.', 'erro');
        } finally {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = originalText;
        }
      });
    }
  
    function showMessage(element, text, type) {
      if (!element) return;
      element.textContent = text;
      element.className = `msg ${type} show`;
      
      setTimeout(() => {
        element.classList.remove('show');
      }, 5000);
    }
  
    // ---------- MÁSCARA DE TELEFONE ----------
    const telefoneInput = document.querySelector('input[name="telefone"]');
    if (telefoneInput) {
      telefoneInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        
        if (value.length > 11) value = value.slice(0, 11);
        
        if (value.length > 10) {
          value = value.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
        } else if (value.length > 6) {
          value = value.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3');
        } else if (value.length > 2) {
          value = value.replace(/^(\d{2})(\d{0,5})$/, '($1) $2');
        }
        
        e.target.value = value;
      });
    }
  
  });
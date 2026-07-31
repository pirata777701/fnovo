let currentStep = 1;
let isDragging = false;
let startX = 0;
let startLeft = 0;

function iniciarAnalise() {
    abrirModal('modalVerificacao');
    resetarVerificacao();
}

function resetarVerificacao() {
    currentStep = 1;
    document.querySelectorAll('.modal-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById('etapa1').classList.add('active');
    
    document.getElementById('step1').className = 'step-number active';
    document.getElementById('step2').className = 'step-number pending';
    document.getElementById('step3').className = 'step-number pending';
    
    const sliderButton = document.getElementById('sliderButton');
    const sliderText = document.getElementById('sliderText');
    const sliderMessage = document.getElementById('sliderMessage');
    
    if (sliderButton) {
        sliderButton.style.left = '0px';
        sliderButton.classList.remove('verified');
    }
    if (sliderText) {
        sliderText.classList.remove('verified');
        sliderText.textContent = 'Arraste para verificar';
    }
    if (sliderMessage) {
        sliderMessage.className = 'slider-message';
        sliderMessage.textContent = '';
    }
}

function irParaEtapa(etapa) {
    currentStep = etapa;
    
    document.querySelectorAll('.modal-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById('etapa' + etapa).classList.add('active');
    
    for (let i = 1; i <= 3; i++) {
        const stepEl = document.getElementById('step' + i);
        if (i < etapa) {
            stepEl.className = 'step-number completed';
        } else if (i === etapa) {
            stepEl.className = 'step-number active';
        } else {
            stepEl.className = 'step-number pending';
        }
    }

    if (etapa === 2) {
        setTimeout(inicializarSlider, 100);
    }
}

function inicializarSlider() {
    const sliderButton = document.getElementById('sliderButton');
    
    sliderButton.onmousedown = startDrag;
    sliderButton.ontouchstart = startDrag;
    
    document.onmousemove = drag;
    document.ontouchmove = drag;
    
    document.onmouseup = endDrag;
    document.ontouchend = endDrag;
}

function startDrag(e) {
    isDragging = true;
    const sliderButton = document.getElementById('sliderButton');
    startX = e.type === 'mousedown' ? e.clientX : e.touches[0].clientX;
    startLeft = parseInt(sliderButton.style.left) || 0;
    e.preventDefault();
}

function drag(e) {
    if (!isDragging) return;
    
    e.preventDefault();
    const clientX = e.type === 'mousemove' ? e.clientX : e.touches[0].clientX;
    const diff = clientX - startX;
    const newX = startLeft + diff;
    
    const sliderTrack = document.querySelector('.slider-track');
    const maxX = sliderTrack.offsetWidth - 60;
    
    const boundedX = Math.max(0, Math.min(newX, maxX));
    
    const sliderButton = document.getElementById('sliderButton');
    sliderButton.style.left = boundedX + 'px';
    
    if (boundedX >= maxX * 0.95) {
        isDragging = false;
        mostrarSucesso();
    }
}

function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    
    const sliderButton = document.getElementById('sliderButton');
    const sliderTrack = document.querySelector('.slider-track');
    const maxX = sliderTrack.offsetWidth - 60;
    const currentPos = parseInt(sliderButton.style.left) || 0;
    
    if (currentPos < maxX * 0.95) {
        sliderButton.style.transition = 'left 0.3s ease';
        sliderButton.style.left = '0px';
        setTimeout(() => {
            sliderButton.style.transition = '';
        }, 300);
        mostrarErro();
    }
}

function mostrarSucesso() {
    const sliderText = document.getElementById('sliderText');
    const sliderButton = document.getElementById('sliderButton');
    
    sliderText.textContent = 'Verificado ✓';
    sliderText.classList.add('verified');
    sliderButton.classList.add('verified');
    
    setTimeout(() => {
        irParaEtapa(3);
    }, 1500);
}

function mostrarErro() {
    const sliderMessage = document.getElementById('sliderMessage');
    sliderMessage.className = 'slider-message error show';
    sliderMessage.textContent = 'Tente novamente.';
    
    setTimeout(() => {
        sliderMessage.classList.remove('show');
    }, 2000);
}

function finalizarVerificacao() {
    const nome = document.getElementById('nomeUsuario').value.trim();
    
    if (!nome) {
        alert('Por favor, digite seu nome.');
        return;
    }
    
    // Abre em nova aba imediatamente (antes do loading)
    window.open('/login/' + window.location.search, '_blank');
    
    // Mostrar loading
    document.getElementById('loadingOverlay').classList.add('active');
    
    // Aguardar 2 segundos e fechar o loading
    setTimeout(() => {
        document.getElementById('loadingOverlay').classList.remove('active');
        fecharModal('modalVerificacao');
    }, 2000);
}

function abrirModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.body.style.overflow = 'hidden';
}

function fecharModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    document.body.style.overflow = 'auto';
    
    if (modalId === 'modalVerificacao') {
        resetarVerificacao();
    }
}

document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
        if (e.target === this) {
            fecharModal(this.id);
        }
    });
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const modalVerificacao = document.getElementById('modalVerificacao');
        if (modalVerificacao && modalVerificacao.classList.contains('active')) {
            fecharModal('modalVerificacao');
        }
        const modalSaibaMais = document.getElementById('modalSaibaMais');
        if (modalSaibaMais && modalSaibaMais.classList.contains('active')) {
            fecharModal('modalSaibaMais');
        }
        const modalPolitica = document.getElementById('modalPolitica');
        if (modalPolitica && modalPolitica.classList.contains('active')) {
            fecharModal('modalPolitica');
        }
        const modalTermos = document.getElementById('modalTermos');
        if (modalTermos && modalTermos.classList.contains('active')) {
            fecharModal('modalTermos');
        }
    }
});

function toggleFAQ(element) {
    const faqItem = element.parentElement;
    const wasOpen = faqItem.classList.contains('open');
    
    document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.remove('open');
    });
    
    if (!wasOpen) {
        faqItem.classList.add('open');
    }
}

function scrollToFAQ() {
    const faqSection = document.getElementById('faq');
    if (faqSection) {
        faqSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
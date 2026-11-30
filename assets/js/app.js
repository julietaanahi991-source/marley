document.addEventListener('DOMContentLoaded', () => {

    // --- 1. SAFE IMAGE FALLBACK GLOBALES ---
    document.addEventListener('error', function(e) {
        if (e.target.tagName && e.target.tagName.toLowerCase() === 'img') {
            if (e.target.hasAttribute('data-fallback-applied')) return;
            e.target.setAttribute('data-fallback-applied', 'true');
            console.warn('SafeImage activado para:', e.target.src);
            
            const width = e.target.getAttribute('width') || e.target.clientWidth || 800;
            const height = e.target.getAttribute('height') || e.target.clientHeight || 400;
            const text = "ASSET PENDIENTE";
            
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
                <rect width="100%" height="100%" fill="#1a1a1a"/>
                <rect width="100%" height="10" fill="#fdb813"/>
                <rect width="100%" height="10" y="10" fill="#4a7c59"/>
                <text x="50%" y="50%" font-family="sans-serif" font-weight="bold" font-size="24" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">${text}</text>
            </svg>`;
            
            e.target.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
            e.target.style.objectFit = 'cover';
        }
    }, true);


    // --- 2. ROUTER SPA (Multi-Vistas) ---
    const views = document.querySelectorAll('.view');
    const navLinksDesktop = document.querySelectorAll('.nav-desktop a');
    const navLinksMobile = document.querySelectorAll('.nav-mobile a');
    const navLinksFooter = document.querySelectorAll('.footer-links a');

    function updateNavActive(links, hash) {
        links.forEach(link => {
            link.classList.remove('active');
            if(link.getAttribute('href') === hash) {
                link.classList.add('active');
            }
        });
    }

    function navigate() {
        let hash = window.location.hash || '#home';
        
        // Cierra menú móvil si está abierto
        const mobileNav = document.getElementById('mobile-nav');
        const hamburgerBtn = document.getElementById('hamburger-btn');
        if(mobileNav) mobileNav.classList.remove('open');
        if(hamburgerBtn) hamburgerBtn.classList.remove('active');
        
        views.forEach(view => view.classList.remove('active'));

        // Proteger el acceso al Dashboard Cliente
        if (hash === '#portal') {
            const isClientAuth = sessionStorage.getItem('marleyClientAuth');
            if (!isClientAuth) {
                hash = '#portal-login';
                history.replaceState(null, null, hash);
            } else if (typeof window.renderClientLogistics === 'function') {
                window.renderClientLogistics();
            }
        }

        // Proteger el acceso al Dashboard Administrativo
        if (hash === '#admin') {
            const isAdminAuth = sessionStorage.getItem('marleyAdminAuth');
            if (!isAdminAuth) {
                hash = '#home';
                history.replaceState(null, null, hash);
                toggleAdminModal(true);
            } else {
                renderAdminDashboard();
            }
        }

        // Determinar qué vista mostrar
        let targetViewId = 'view-' + hash.replace('#', '');
        let targetView = document.getElementById(targetViewId);
        
        if (targetView) {
            targetView.classList.add('active');
        } else {
            // Fallback a Home si la ruta no existe
            document.getElementById('view-home').classList.add('active');
            hash = '#home';
        }

        updateNavActive(navLinksDesktop, hash);
        updateNavActive(navLinksMobile, hash);
        
        // Ocultar footer en el panel de ejecutivos/admin
        const footerEl = document.querySelector('.footer');
        if (footerEl) {
            if (hash === '#admin') {
                footerEl.style.display = 'none';
            } else {
                footerEl.style.display = 'block';
            }
        }

        window.scrollTo(0,0);
    }

    window.addEventListener('hashchange', navigate);
    navigate();


    // --- 3. MENÚ HAMBURGUESA MOBILE ---
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const mobileNav = document.getElementById('mobile-nav');

    if(hamburgerBtn && mobileNav) {
        hamburgerBtn.addEventListener('click', () => {
            mobileNav.classList.toggle('open');
            hamburgerBtn.classList.toggle('active');
        });
    }


    // --- 4. MARLEY SLIDER (HOME) ---
    class MarleySlider {
        constructor(sliderElement) {
            if (!sliderElement) return;
            this.slider = sliderElement;
            this.slides = Array.from(this.slider.querySelectorAll('.mc-slide'));
            this.dotsContainer = this.slider.querySelector('.mc-slider-dots');
            this.currentIndex = 0;
            this.timer = null;
            this.duration = 6000;
            this.init();
        }

        init() {
            if(this.slides.length === 0) return;
            this.slides.forEach((_, i) => {
                const dot = document.createElement('div');
                dot.classList.add('mc-dot');
                if(i === 0) dot.classList.add('active');
                dot.addEventListener('click', () => {
                    this.goToSlide(i);
                    this.resetTimer();
                });
                if(this.dotsContainer) this.dotsContainer.appendChild(dot);
            });

            this.dots = Array.from(this.slider.querySelectorAll('.mc-dot'));
            this.startTimer();
        }

        goToSlide(index) {
            this.currentIndex = index;
            if(this.currentIndex >= this.slides.length) this.currentIndex = 0;
            if(this.currentIndex < 0) this.currentIndex = this.slides.length - 1;
            this.updateDOM();
        }

        nextSlide() { this.goToSlide(this.currentIndex + 1); }

        updateDOM() {
            this.slides.forEach((slide, i) => {
                slide.classList.toggle('active', i === this.currentIndex);
            });
            if(this.dots) {
                this.dots.forEach((dot, i) => {
                    dot.classList.toggle('active', i === this.currentIndex);
                });
            }
        }

        startTimer() {
            this.timer = setInterval(() => { this.nextSlide(); }, this.duration);
        }

        resetTimer() {
            clearInterval(this.timer);
            this.startTimer();
        }
    }

    const homeSliderEl = document.getElementById('home-slider');
    if(homeSliderEl) new MarleySlider(homeSliderEl);


    // --- 5. MODAL PERSONAL MARLEY (ADMIN) ---
    const adminModal = document.getElementById('admin-login-modal');
    const openAdminBtn = document.getElementById('open-admin-btn');
    const openAdminMobile = document.getElementById('open-admin-mobile');
    const closeAdminModal = document.getElementById('close-admin-modal');
    const adminForm = document.getElementById('admin-login-form');

    function toggleAdminModal(show) {
        if(adminModal) {
            if(show) adminModal.classList.remove('hidden');
            else adminModal.classList.add('hidden');
        }
    }

    if(openAdminBtn) openAdminBtn.addEventListener('click', (e) => { e.preventDefault(); toggleAdminModal(true); });
    if(openAdminMobile) openAdminMobile.addEventListener('click', (e) => { e.preventDefault(); toggleAdminModal(true); mobileNav.classList.remove('open'); });
    if(closeAdminModal) closeAdminModal.addEventListener('click', () => toggleAdminModal(false));
    
    if(adminModal) {
        adminModal.addEventListener('click', (e) => {
            if (e.target === adminModal) toggleAdminModal(false);
        });
    }

    if(adminForm) {
        adminForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = document.getElementById('admin-user').value;
            const pass = document.getElementById('admin-pass').value;
            const errorMsg = document.getElementById('admin-error');

            if(user === 'admin.demo@marley.local' && pass === 'MarleyDemo2026!') {
                if(errorMsg) errorMsg.classList.add('hidden');
                toggleAdminModal(false);
                sessionStorage.setItem('marleyAdminAuth', 'true');
                window.location.hash = '#admin';
            } else {
                if(errorMsg) errorMsg.classList.remove('hidden');
            }
        });
    }

    const adminLogout = document.getElementById('admin-logout');
    if(adminLogout) {
        adminLogout.addEventListener('click', () => {
            sessionStorage.removeItem('marleyAdminAuth');
            window.location.hash = '#home';
        });
    }


    // --- 6. MODAL MARLEY ACADEMY ---
    const academyCards = document.querySelectorAll('.video-card');
    const academyModal = document.getElementById('academy-video-modal');
    const closeAcademyModal = document.getElementById('close-academy-modal');
    const academyTitle = document.getElementById('academy-modal-title');

    academyCards.forEach(card => {
        card.addEventListener('click', () => {
            const title = card.getAttribute('data-title');
            if(academyTitle) academyTitle.textContent = title;
            if(academyModal) academyModal.classList.remove('hidden');
        });
    });

    if(closeAcademyModal) {
        closeAcademyModal.addEventListener('click', () => {
            if(academyModal) academyModal.classList.add('hidden');
        });
    }


    // --- 7. SOPORTE STEPPER PROGRESIVO ---
    const supportForm = document.getElementById('support-stepper-form');
    if(supportForm) {
        const nextBtns = supportForm.querySelectorAll('.st-next');
        const prevBtns = supportForm.querySelectorAll('.st-prev');
        const submitBtn = document.getElementById('st-submit');
        const panes = supportForm.querySelectorAll('.step-pane');

        function showStep(stepId) {
            panes.forEach(p => p.classList.remove('active'));
            const target = document.getElementById('st-step-' + stepId);
            if(target) target.classList.add('active');
        }

        nextBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Validación básica antes de avanzar
                const currentPane = e.target.closest('.step-pane');
                const inputs = currentPane.querySelectorAll('input[required], select[required]');
                let valid = true;
                inputs.forEach(input => { if(!input.value) valid = false; });
                
                if(!valid) {
                    alert('Por favor completa todos los campos requeridos (*)');
                    return;
                }
                showStep(btn.getAttribute('data-next'));
            });
        });

        prevBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                showStep(btn.getAttribute('data-prev'));
            });
        });

        if(submitBtn) {
            submitBtn.addEventListener('click', () => {
                showStep('success');
            });
        }
    }


    // --- 8. LOGIN PORTAL CLIENTES ---
    const portalForm = document.getElementById('portal-login-form');
    if(portalForm) {
        portalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = document.getElementById('portal-user').value;
            const pass = document.getElementById('portal-pass').value;
            
            if(user === 'demo' && pass === 'demo') {
                sessionStorage.setItem('marleyClientAuth', 'true');
                window.location.hash = '#portal';
            } else {
                alert('Credenciales de cliente incorrectas.');
            }
        });
    }

    const portalLogout = document.getElementById('portal-logout');
    if(portalLogout) {
        portalLogout.addEventListener('click', () => {
            sessionStorage.removeItem('marleyClientAuth');
            window.location.hash = '#portal-login';
        });
    }


    // --- 9. LÓGICA LOGÍSTICA Y SINCRONIZACIÓN (LocalStorage) ---
    function getOrders() {
        return JSON.parse(localStorage.getItem('marleyOrders') || '[]');
    }

    window.renderClientLogistics = function() {
        const logisticsPanel = document.getElementById('logistics-panel');
        if(!logisticsPanel) return;
        
        const orders = getOrders();
        if(orders.length === 0) {
            logisticsPanel.innerHTML = `
                <p style="color: var(--mc-gray-600); margin-bottom: 15px;">No hay pedidos en curso.</p>
                <p style="font-size: 0.9rem; color: var(--mc-gray-300);">Las solicitudes de reposición aparecerán aquí.</p>
            `;
            return;
        }
        
        // Show last order
        const order = orders[orders.length - 1];
        const statusMap = {
            'RECIBIDA': { label: 'SOLICITUD RECIBIDA', class: 'done' },
            'PREPARACION': { label: 'EN PREPARACIÓN', class: 'active' },
            'DESPACHADO': { label: 'DESPACHADO', class: '' },
            'ENTREGADO': { label: 'ENTREGADO', class: '' }
        };
        
        // Build timeline HTML
        const t1 = order.status === 'RECIBIDA' ? 'active' : 'done';
        const t2 = order.status === 'RECIBIDA' ? '' : (order.status === 'PREPARACION' ? 'active' : 'done');
        const t3 = ['DESPACHADO','ENTREGADO'].includes(order.status) ? (order.status === 'DESPACHADO' ? 'active' : 'done') : '';
        const t4 = order.status === 'ENTREGADO' ? 'active' : '';

        logisticsPanel.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <div>
                    <h4 style="color: var(--mc-black); font-size: 1.1rem;">Pedido ${order.id}</h4>
                    <p style="font-size: 0.8rem; color: var(--mc-gray-600);">${order.products}</p>
                </div>
                <span style="background: var(--mc-yellow); color: var(--mc-black); font-size: 0.7rem; font-weight: bold; padding: 3px 8px; border-radius: 4px;">${statusMap[order.status].label}</span>
            </div>
            <div class="timeline">
                <div class="timeline-item ${t1}">
                    <div class="timeline-marker"></div>
                    <h5 style="margin-bottom: 2px;">Solicitud Recibida</h5>
                    <p style="font-size: 0.8rem; color: var(--mc-gray-600);">${order.date}</p>
                </div>
                <div class="timeline-item ${t2}">
                    <div class="timeline-marker"></div>
                    <h5 style="margin-bottom: 2px;">En Preparación</h5>
                    <p style="font-size: 0.8rem; color: var(--mc-gray-600);">Bodega Marley</p>
                </div>
                <div class="timeline-item ${t3}">
                    <div class="timeline-marker"></div>
                    <h5 style="margin-bottom: 2px;">Despachado</h5>
                    <p style="font-size: 0.8rem; color: var(--mc-gray-600);">En Tránsito</p>
                </div>
                <div class="timeline-item ${t4}">
                    <div class="timeline-marker"></div>
                    <h5 style="margin-bottom: 2px;">Entregado</h5>
                    <p style="font-size: 0.8rem; color: var(--mc-gray-600);">Destino: ${order.branch}</p>
                </div>
            </div>
        `;
    }

    const btnConfirmarReposicion = document.getElementById('btn-confirmar-reposicion');
    const modalReposicion = document.getElementById('modal-reposicion');

    if(btnConfirmarReposicion && modalReposicion) {
        btnConfirmarReposicion.addEventListener('click', () => {
            modalReposicion.classList.add('hidden');
            const orders = getOrders();
            const date = new Date().toLocaleDateString('es-CL');
            const reqNumber = 'REQ-' + Math.floor(1000 + Math.random() * 9000);
            orders.push({
                id: reqNumber,
                client: 'HOTEL DEMO',
                branch: 'Cafetería Principal',
                products: 'Vasos 8oz (2 Cajas)',
                date: date,
                status: 'RECIBIDA'
            });
            localStorage.setItem('marleyOrders', JSON.stringify(orders));
            window.renderClientLogistics();
            
            const criticCard = document.querySelector('.card-top-red');
            if(criticCard) criticCard.style.display = 'none';
        });
    }

    // Refresh dashboard on load if in portal
    if(window.location.hash === '#portal') {
        window.renderClientLogistics();
    }

    // --- 10. ADMIN DASHBOARD LOGIC ---
    window.renderAdminDashboard = function() {
        const orders = getOrders();
        const list = document.getElementById('admin-pedidos-list');
        const count = document.getElementById('admin-pedidos-count');
        if(!list) return;

        count.textContent = orders.length;
        
        if(orders.length === 0) {
            list.innerHTML = '<tr><td colspan="5" style="padding: 15px; text-align: center;">No hay pedidos registrados</td></tr>';
            return;
        }

        list.innerHTML = orders.map(order => `
            <tr style="border-bottom: 1px solid var(--mc-gray-200);">
                <td style="padding: 10px;">${order.id}</td>
                <td style="padding: 10px;">${order.client} / ${order.branch}</td>
                <td style="padding: 10px;">${order.products}</td>
                <td style="padding: 10px; font-weight: bold;">
                    <select onchange="updateOrderStatus('${order.id}', this.value)" style="padding: 5px; border-radius: 4px; border: 1px solid var(--mc-gray-300);">
                        <option value="RECIBIDA" ${order.status === 'RECIBIDA' ? 'selected' : ''}>RECIBIDA</option>
                        <option value="PREPARACION" ${order.status === 'PREPARACION' ? 'selected' : ''}>PREPARACIÓN</option>
                        <option value="DESPACHADO" ${order.status === 'DESPACHADO' ? 'selected' : ''}>DESPACHADO</option>
                        <option value="ENTREGADO" ${order.status === 'ENTREGADO' ? 'selected' : ''}>ENTREGADO</option>
                    </select>
                </td>
                <td style="padding: 10px;"><button class="btn btn-secondary" style="padding: 4px 8px; font-size: 0.8rem;" onclick="alert('Mostrando detalles (Demo)')">Ver</button></td>
            </tr>
        `).reverse().join('');
    };

    window.updateOrderStatus = function(id, status) {
        const orders = getOrders();
        const orderIndex = orders.findIndex(o => o.id === id);
        if(orderIndex !== -1) {
            orders[orderIndex].status = status;
            localStorage.setItem('marleyOrders', JSON.stringify(orders));
        }
    };

    // --- 11. ASISTENTE INTERACTIVO DE MÁQUINAS RECOMENDADAS (FOOTER) ---
    const giroSelect = document.getElementById('footer-giro-select');
    if (giroSelect) {
        const girosData = {
            'horeca': {
                badge: 'MÁQUINA RECOMENDADA PARA HORECA',
                badgeColor: 'var(--mc-green)',
                title: 'MÁQUINA LÍNEA BAR (TRADICIONAL ESPRESSO)',
                desc: 'Ideal para alta demanda gastronómica. 2 grupos termocompensados E61, lancetas de vapor de alto rendimiento y caldera de 11L para extraer la máxima crema y cuerpo de los granos Buffalo Soldier.',
                cap: '<i class="ph ph-cup"></i> Capacidad sugerida: 150 a 350 tazas / día · Modalidad: Comodato por café o arriendo.',
                img: 'assets/images/maquina_bar.jpg',
                link: '#maquina-bar'
            },
            'oficina': {
                badge: 'MÁQUINA RECOMENDADA PARA OFICINAS Y COWORK',
                badgeColor: 'var(--mc-black)',
                title: 'MÁQUINA LÍNEA OFICINA (AUTOMÁTICA COMPACTA)',
                desc: 'Operación silenciosa con molinillo cerámico integrado, menú en español y preparación One-Touch de espresso, americano y capuchino con leche fresca.',
                cap: '<i class="ph ph-cup"></i> Capacidad sugerida: 40 a 120 tazas / día · Modalidad: Plan All-Inclusive corporativo mensual.',
                img: 'assets/images/maquina_oficina.jpg',
                link: '#maquina-oficina'
            },
            'conveniencia': {
                badge: 'MÁQUINA RECOMENDADA PARA ESTACIONES Y MINIMARKETS',
                badgeColor: 'var(--mc-yellow)',
                title: 'MÁQUINA LÍNEA AL PASO (SUPERAUTOMÁTICA ALTO FLUJO)',
                desc: 'Autoservicio veloz de alto tránsito mediante pantalla táctil HD de 10.1". Café de grano molido al instante en 25 segundos y doble tolva para máxima autonomía.',
                cap: '<i class="ph ph-cup"></i> Capacidad sugerida: 200 a 450 tazas / día · Modalidad: Comodato conveniencia con reposición.',
                img: 'assets/images/maquina_cafe_al_paso.jpg',
                link: '#maquina-al-paso'
            },
            'panaderia': {
                badge: 'MÁQUINA RECOMENDADA PARA PANADERÍAS Y LOCALES',
                badgeColor: 'var(--mc-yellow)',
                title: 'MÁQUINA LÍNEA PODS (CÁPSULAS / MONODOSIS)',
                desc: 'Control absoluto de stock y merma cero. Bomba de 19 bares y calentamiento en 25 segundos para preparar café de especialidad al paso sin ocupar espacio en mostrador.',
                cap: '<i class="ph ph-cup"></i> Capacidad sugerida: 20 a 70 tazas / día · Modalidad: Comodato por pedido mínimo de cajas.',
                img: 'assets/images/maquina_pods.jpg',
                link: '#maquina-pods'
            }
        };

        giroSelect.addEventListener('change', () => {
            const val = giroSelect.value || 'horeca';
            const data = girosData[val] || girosData['horeca'];

            const imgEl = document.getElementById('recom-img');
            const badgeEl = document.getElementById('recom-badge');
            const titleEl = document.getElementById('recom-title');
            const descEl = document.getElementById('recom-desc');
            const capEl = document.getElementById('recom-cap');
            const linkEl = document.getElementById('recom-link');

            if (imgEl) imgEl.src = data.img;
            if (badgeEl) {
                badgeEl.textContent = data.badge;
                badgeEl.style.background = data.badgeColor;
                badgeEl.style.color = (data.badgeColor === 'var(--mc-yellow)') ? 'var(--mc-black)' : 'white';
            }
            if (titleEl) titleEl.textContent = data.title;
            if (descEl) descEl.textContent = data.desc;
            if (capEl) capEl.innerHTML = data.cap;
            if (linkEl) linkEl.href = data.link;

            const card = document.getElementById('footer-recommender-result');
            if (card) {
                card.style.transform = 'scale(0.98)';
                setTimeout(() => { card.style.transform = 'scale(1)'; }, 150);
            }
        });
    }

    // --- 12. VINCULAR MODAL EN TODAS LAS CARDS DE ACADEMY (INCLUYENDO PORTAL) ---
    document.addEventListener('click', (e) => {
        const videoCard = e.target.closest('.video-card');
        if (videoCard) {
            const title = videoCard.getAttribute('data-title') || videoCard.querySelector('h3, h4')?.textContent || 'MÓDULO MARLEY ACADEMY';
            const academyTitleEl = document.getElementById('academy-modal-title');
            const academyModalEl = document.getElementById('academy-video-modal');
            if (academyTitleEl) academyTitleEl.textContent = title;
            if (academyModalEl) academyModalEl.classList.remove('hidden');
        }
    });
});

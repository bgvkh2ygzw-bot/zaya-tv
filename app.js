document.addEventListener("DOMContentLoaded", () => {
    // ── CONFIGURATION & VARIABLES ──
    let map = null;
    let currentSlide = 1;
    const container = document.querySelector(".slides-scroll-container");
    const slideDots = document.querySelectorAll(".deck-dot");
    const prevBtn = document.querySelector(".prev-slide");
    const nextBtn = document.querySelector(".next-slide");
    const slide2Video = document.getElementById("slide2-video");

    // Coordenadas da Região de Balneário Camboriú
    const locations = {
        bc: { name: "Balneário Camboriú", coords: [-26.9926, -48.6346], zoom: 13, desc: "Foco principal de circulação com alta densidade de turistas e comércio de luxo.", stats: "5 carros ativos • ~250 passageiros/dia" },
        itajai: { name: "Itajaí", coords: [-26.8926, -48.6546], zoom: 12, desc: "Pólo portuário e universitário com viagens de negócios e conexões diárias.", stats: "Bloqueado" },
        camboriu: { name: "Camboriú", coords: [-27.0250, -48.6520], zoom: 13, desc: "Fluxo residencial de alta frequência conectando trabalhadores e estudantes.", stats: "Bloqueado" },
        navegantes: { name: "Navegantes", coords: [-26.8830, -48.6470], zoom: 13, desc: "Região do aeroporto internacional, ideal para atingir executivos e turistas recém-chegados.", stats: "Bloqueado" }
    };

    // ── MAIN TABS NAVIGATION (SPA ROUTER) ──
    const navItems = document.querySelectorAll(".tabs-navigation .sn-item");
    const tabContents = document.querySelectorAll(".tab-content");

    // Initialize active tab based on URL
    function initActiveTab() {
        const path = window.location.pathname;
        const hash = window.location.hash;
        let targetTab = "tab-inicio";

        if (path === "/kiosk") {
            targetTab = "tab-sistema";
            showSistemaSubTab("kiosk");
        } else if (path === "/portal") {
            targetTab = "tab-sistema";
            showSistemaSubTab("portal");
        } else if (path.includes("/portfolio")) {
            if (hash === "#plano") targetTab = "plano";
            else targetTab = "apresentacao-deck";
        } else {
            targetTab = "tab-inicio";
        }

        switchTab(targetTab);
    }

    // Switch tab function
    function switchTab(targetTabId) {
        // Update nav styling
        navItems.forEach(item => {
            if (item.getAttribute("data-target-tab") === targetTabId) {
                item.classList.add("active");
            } else {
                item.classList.remove("active");
            }
        });

        // Update content sections
        tabContents.forEach(content => {
            content.classList.remove("active");
            if (content.id === targetTabId) {
                content.classList.add("active");
            }
        });

        const heroVideo = document.getElementById("hero-backseat-video");

        if (targetTabId === "apresentacao" || targetTabId === "tab-sistema") {
            // Re-render Leaflet maps
            setTimeout(() => {
                if (map && targetTabId === "apresentacao") map.invalidateSize();
                if (typeof portalMiniMap !== "undefined" && portalMiniMap) portalMiniMap.invalidateSize();
                if (typeof portalFullMap !== "undefined" && portalFullMap) portalFullMap.invalidateSize();
            }, 200);
            if (heroVideo && targetTabId === "apresentacao") heroVideo.play().catch(e => {});
        } else {
            if (heroVideo) heroVideo.pause();
        }

        if (targetTabId === "apresentacao-deck") {
            setTimeout(() => {
                if (container) {
                    const width = container.clientWidth;
                    container.style.scrollBehavior = "auto";
                    container.scrollLeft = currentSlide * width;
                    container.offsetHeight; 
                    container.style.scrollBehavior = "smooth";
                    updateSlideActiveClasses(currentSlide);
                }
                handleSlide2Video(currentSlide);
            }, 250);
        } else {
            if (slide2Video) slide2Video.pause();
        }
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Bind click events to nav items
    navItems.forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault(); // Stop page reload
            const targetPath = btn.getAttribute("href");
            const targetTab = btn.getAttribute("data-target-tab");
            
            // Handle URL update
            if (targetPath) {
                window.history.pushState(null, null, targetPath);
            }
            
            if (targetTab === "tab-sistema") {
                if (targetPath === "/kiosk") showSistemaSubTab("kiosk");
                else if (targetPath === "/portal") showSistemaSubTab("portal");
            }

            switchTab(targetTab);
        });
    });

    // Handle back button
    window.addEventListener("popstate", () => {
        initActiveTab();
    });

    // Sub-tab logic for Sistema
    function showSistemaSubTab(view) {
        const kioskView = document.getElementById("sistema-kiosk-view");
        const portalView = document.getElementById("sistema-portal-view");
        const btnKiosk = document.getElementById("btn-show-kiosk");
        const btnPortal = document.getElementById("btn-show-portal");

        if (!kioskView || !portalView) return;

        if (view === "kiosk") {
            kioskView.style.display = "block";
            portalView.style.display = "none";
            if(btnKiosk) btnKiosk.style.border = "2px solid var(--blue)";
            if(btnPortal) btnPortal.style.border = "2px solid var(--gray-200)";
        } else {
            kioskView.style.display = "none";
            portalView.style.display = "block";
            if(btnPortal) btnPortal.style.border = "2px solid var(--blue)";
            if(btnKiosk) btnKiosk.style.border = "2px solid var(--gray-200)";
            setTimeout(() => {
                if (typeof portalMiniMap !== "undefined" && portalMiniMap) portalMiniMap.invalidateSize();
                if (typeof portalFullMap !== "undefined" && portalFullMap) portalFullMap.invalidateSize();
            }, 200);
        }
    }

    const btnShowKiosk = document.getElementById("btn-show-kiosk");
    const btnShowPortal = document.getElementById("btn-show-portal");
    if (btnShowKiosk) {
        btnShowKiosk.addEventListener("click", () => {
            showSistemaSubTab("kiosk");
            window.history.pushState(null, null, "/kiosk");
        });
    }
    if (btnShowPortal) {
        btnShowPortal.addEventListener("click", () => {
            showSistemaSubTab("portal");
            window.history.pushState(null, null, "/portal");
        });
    }

    // Run on load
    initActiveTab();

    // ── TAB 1: REGIONAL COVERAGE MAP (LEAFLET) ──
    function initCoverageMap() {
        const mapContainer = document.getElementById("leaflet-coverage-map");
        if (!mapContainer) return;

        if (typeof L === 'undefined') {
            console.warn("Leaflet library not loaded. Map will not be displayed.");
            mapContainer.innerHTML = "<div style='padding: 24px; text-align: center; color: var(--gray-600); font-family: monospace; font-size: 0.9rem;'>Não foi possível carregar o mapa interativo (sem conexão com o serviço Leaflet).</div>";
            return;
        }

        try {
            // Initialize Map centered in Balneário Camboriú
            map = L.map("leaflet-coverage-map", {
                center: [-26.966, -48.64],
                zoom: 11,
                zoomControl: false
            });

            // Use a beautiful dark tile layout that fits our theme
            L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
                subdomains: 'abcd',
                maxZoom: 20
            }).addTo(map);

            // Add custom markers and coverage circles for regions
            const circleOptions = {
                color: '#2D5BFF',
                fillColor: '#2D5BFF',
                fillOpacity: 0.15,
                radius: 2000,
                weight: 2
            };

            const markers = {};

            Object.keys(locations).forEach(key => {
                const loc = locations[key];
                const isLocked = key !== 'bc';
                
                // Add coverage circle
                const circle = L.circle(loc.coords, {
                    color: isLocked ? '#94a3b8' : '#2D5BFF',
                    fillColor: isLocked ? '#cbd5e1' : '#2D5BFF',
                    fillOpacity: isLocked ? 0.05 : 0.15,
                    radius: key === 'bc' ? 2500 : 1800,
                    weight: isLocked ? 1.5 : 2
                }).addTo(map);

                // Custom icon marker
                const customIcon = L.divIcon({
                    className: 'custom-map-marker',
                    html: `<div style="background: ${isLocked ? '#94a3b8' : '#2D5BFF'}; width: 12px; height: 12px; border-radius: 50%; border: 3px solid white; box-shadow: ${isLocked ? 'none' : '0 2px 10px rgba(45,91,255,0.4)'};"></div>`,
                    iconSize: [12, 12]
                });

                const marker = L.marker(loc.coords, { icon: customIcon }).addTo(map);
                marker.bindPopup(`<b>${loc.name}</b><br>${isLocked ? 'Disponibilidade de frota em breve nesta região.' : loc.desc}`);
                markers[key] = { marker, circle };
            });

            // Handle Sidebar Region Item Clicks (only select region items in the coverage section)
            const regionItems = document.querySelectorAll(".coverage-info .region-item");
            regionItems.forEach(item => {
                item.addEventListener("click", () => {
                    if (item.classList.contains("locked")) return; // Prevent clicks on locked regions
                    
                    const regionKey = item.getAttribute("data-region");
                    const loc = locations[regionKey];

                    regionItems.forEach(ri => ri.classList.remove("active"));
                    item.classList.add("active");

                    if (loc) {
                        map.setView(loc.coords, loc.zoom, { animate: true, duration: 1.5 });
                        markers[regionKey].marker.openPopup();
                    }
                });
            });
        } catch (e) {
            console.error("Error initializing Leaflet map:", e);
        }
    }

    // Call map init
    initCoverageMap();

    // ── TAB 2: INVESTOR PLAN DOCUMENT NAVIGATION ──
    const planNavBtns = document.querySelectorAll(".plan-nav-btn");
    const planSections = document.querySelectorAll(".plan-doc-section");

    planNavBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const targetSection = btn.getAttribute("data-section");

            planNavBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            planSections.forEach(sec => {
                sec.classList.remove("active");
                if (sec.id === targetSection) {
                    sec.classList.add("active");
                }
            });

            // Smooth scroll content box into view on small screens
            if (window.innerWidth <= 992) {
                document.querySelector(".plan-content-box").scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Risks Accordion logic
    const riskHeaders = document.querySelectorAll(".risk-header");
    riskHeaders.forEach(header => {
        header.addEventListener("click", () => {
            const body = header.nextElementSibling;
            const arrow = header.querySelector(".risk-arrow");
            
            if (body.style.display === "block") {
                body.style.display = "none";
                if (arrow) arrow.textContent = "▼";
            } else {
                body.style.display = "block";
                if (arrow) arrow.textContent = "▲";
            }
        });
    });

    // ── TAB 3: APRESENTAÇÃO DECK (INFINITE SCROLL CAROUSEL) ──
    if (container) {
        const originalSlides = Array.from(container.children);
        const totalSlides = originalSlides.length;

        // Clone last slide (Slide 6) and prepend
        const lastSlideClone = originalSlides[totalSlides - 1].cloneNode(true);
        lastSlideClone.classList.add("clone");
        lastSlideClone.classList.remove("active");
        // Clear conflicting IDs in the clone
        const clonePlansBtn = lastSlideClone.querySelector(".btn-open-plans-modal");
        if (clonePlansBtn) clonePlansBtn.removeAttribute("id");
        container.insertBefore(lastSlideClone, originalSlides[0]);

        // Clone first slide (Slide 1) and append
        const firstSlideClone = originalSlides[0].cloneNode(true);
        firstSlideClone.classList.add("clone");
        firstSlideClone.classList.remove("active");
        container.appendChild(firstSlideClone);

        // Position viewport to Slide 1 initially (after rendering delay)
        setTimeout(() => {
            const width = container.clientWidth;
            container.style.scrollBehavior = "auto";
            container.scrollLeft = width;
            container.offsetHeight; // Force reflow
            container.style.scrollBehavior = "smooth";
            updateSlideActiveClasses(1);
        }, 150);

        // Dynamic Resize handler to maintain alignment
        window.addEventListener("resize", () => {
            const width = container.clientWidth;
            container.scrollLeft = currentSlide * width;
        });

        // Loop Scroll handler
        let scrollTimeout;
        let isResetting = false;

        container.addEventListener("scroll", () => {
            if (isResetting) return;

            const scrollLeft = container.scrollLeft;
            const width = container.clientWidth;
            if (width === 0) return;

            const exactIndex = scrollLeft / width;
            const roundedIndex = Math.round(exactIndex);

            // Sincronizar active dot
            let displaySlide = roundedIndex;
            if (roundedIndex === 0) {
                displaySlide = 6;
            } else if (roundedIndex === 7) {
                displaySlide = 1;
            }

            updateDots(displaySlide);
            updateSlideActiveClasses(roundedIndex);
            handleSlide2Video(displaySlide);

            currentSlide = displaySlide;

            // Debounce loop-reset logic to run only when scroll stops
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                const width = container.clientWidth;
                // If snapped on index 0 (Clone of 6), instantly jump to index 6 (real 6)
                if (roundedIndex === 0) {
                    isResetting = true;
                    container.style.scrollBehavior = "auto";
                    container.scrollLeft = 6 * width;
                    container.offsetHeight; // Force reflow
                    container.style.scrollBehavior = "smooth";
                    updateSlideActiveClasses(6);
                    setTimeout(() => { isResetting = false; }, 50);
                }
                // If snapped on index 7 (Clone of 1), instantly jump to index 1 (real 1)
                else if (roundedIndex === 7) {
                    isResetting = true;
                    container.style.scrollBehavior = "auto";
                    container.scrollLeft = 1 * width;
                    container.offsetHeight; // Force reflow
                    container.style.scrollBehavior = "smooth";
                    updateSlideActiveClasses(1);
                    setTimeout(() => { isResetting = false; }, 50);
                }
            }, 100);
        });

        // Setas laterais de navegação
        if (prevBtn && nextBtn) {
            prevBtn.addEventListener("click", () => {
                const width = container.clientWidth;
                container.scrollBy({
                    left: -width,
                    behavior: 'smooth'
                });
            });

            nextBtn.addEventListener("click", () => {
                const width = container.clientWidth;
                container.scrollBy({
                    left: width,
                    behavior: 'smooth'
                });
            });
        }

        // Keyboard Navigation (Arrow Keys)
        document.addEventListener("keydown", (e) => {
            const deckSection = document.getElementById("apresentacao-deck");
            if (deckSection && deckSection.classList.contains("active") && container) {
                if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    if (prevBtn) prevBtn.click();
                } else if (e.key === "ArrowRight") {
                    e.preventDefault();
                    if (nextBtn) nextBtn.click();
                }
            }
        });

        // Dot Navigation
        slideDots.forEach(dot => {
            dot.addEventListener("click", () => {
                const num = parseInt(dot.getAttribute("data-slide"));
                currentSlide = num;
                const width = container.clientWidth;
                container.scrollTo({
                    left: num * width,
                    behavior: 'smooth'
                });
            });
        });
    }

    function updateDots(activeSlideNum) {
        slideDots.forEach(dot => {
            const num = parseInt(dot.getAttribute("data-slide"));
            if (num === activeSlideNum) {
                dot.classList.add("active");
            } else {
                dot.classList.remove("active");
            }
        });
    }

    function updateSlideActiveClasses(activeIndex) {
        if (!container) return;
        const allSlides = Array.from(container.children);
        allSlides.forEach((slide, idx) => {
            if (idx === activeIndex) {
                slide.classList.add("active");
            } else {
                slide.classList.remove("active");
            }
        });
    }

    function handleSlide2Video(displaySlide) {
        if (slide2Video) {
            const isTabActive = document.getElementById("apresentacao-deck").classList.contains("active");
            if (displaySlide === 3 && isTabActive) {
                slide2Video.play().catch(e => {});
            } else {
                slide2Video.pause();
            }
        }
    }

    // ── EXCLUSIVE PLANS MODAL CONTROL ──
    const btnsOpenModal = document.querySelectorAll(".btn-open-plans-modal");
    const btnCloseModal = document.getElementById("btn-close-modal");
    const plansModal = document.getElementById("plans-details-modal");

    btnsOpenModal.forEach(btn => {
        btn.addEventListener("click", () => {
            if (plansModal) plansModal.classList.add("active");
        });
    });

    if (btnCloseModal && plansModal) {
        btnCloseModal.addEventListener("click", () => {
            plansModal.classList.remove("active");
        });
        
        // Close on clicking overlay
        plansModal.addEventListener("click", (e) => {
            if (e.target === plansModal) {
                plansModal.classList.remove("active");
            }
        });
    }

    // ── SHOW/HIDE PLAN VALUES (PRICES) TOGGLE ──
    const btnTogglePrices = document.querySelectorAll(".btn-toggle-prices");
    btnTogglePrices.forEach(btn => {
        btn.addEventListener("click", () => {
            const plansGrids = document.querySelectorAll(".slide-plans-grid-large, .slide-plans-grid");
            plansGrids.forEach(grid => {
                grid.classList.toggle("show-prices");
            });
            
            const isShown = plansGrids[0] && plansGrids[0].classList.contains("show-prices");
            document.querySelectorAll(".btn-toggle-prices").forEach(tBtn => {
                const span = tBtn.querySelector("span");
                if (span) {
                    span.textContent = isShown ? "Ocultar Valores" : "Mostrar Valores";
                }
            });
        });
    });

    // ── FULLSCREEN APRESENTAÇÃO DECK CONTROL ──
    const btnFullscreen = document.getElementById("btn-fullscreen-toggle");
    const deckContainer = document.querySelector(".deck-container");

    if (btnFullscreen && deckContainer) {
        btnFullscreen.addEventListener("click", () => {
            if (!document.fullscreenElement && !document.webkitFullscreenElement) {
                const requestFS = deckContainer.requestFullscreen || deckContainer.webkitRequestFullscreen;
                if (requestFS) {
                    requestFS.call(deckContainer).then(() => {
                        setTimeout(adjustFullscreenLayout, 150);
                    }).catch(err => {
                        console.log("Error entering fullscreen:", err);
                    });
                }
            } else {
                const exitFS = document.exitFullscreen || document.webkitExitFullscreen;
                if (exitFS) {
                    exitFS.call(document).then(() => {
                        setTimeout(adjustFullscreenLayout, 150);
                    });
                }
            }
        });

        function adjustFullscreenLayout() {
            if (container) {
                const width = container.clientWidth;
                container.scrollLeft = currentSlide * width;
            }
            
            const isFS = document.fullscreenElement || document.webkitFullscreenElement;
            if (isFS) {
                btnFullscreen.querySelector("span").textContent = "🚪 Sair";
            } else {
                btnFullscreen.querySelector("span").textContent = "🖥️ Apresentação";
            }
        }

        document.addEventListener("fullscreenchange", adjustFullscreenLayout);
        document.addEventListener("webkitfullscreenchange", adjustFullscreenLayout);
    }

    // ── LANDING PAGE: DRIVER EARNINGS SIMULATOR & SIGNUP ──
    const hoursSlider = document.getElementById("sim-hours");
    const daysSlider = document.getElementById("sim-days");
    const hoursDisplay = document.getElementById("hours-display-val");
    const daysDisplay = document.getElementById("days-display-val");
    const earningsDisplay = document.getElementById("result-earnings-value");
    const driverForm = document.getElementById("driver-register-form");
    const driverSuccessMsg = document.getElementById("driver-form-success");

    function calculateEarnings() {
        if (!hoursSlider || !daysSlider || !earningsDisplay) return;
        const hours = parseInt(hoursSlider.value);
        const days = parseInt(daysSlider.value);
        // Base formula: R$ 1.20 per active hour
        const payout = Math.round(hours * days * 1.20);
        earningsDisplay.textContent = payout;
    }

    if (hoursSlider && daysSlider) {
        hoursSlider.addEventListener("input", () => {
            if (hoursDisplay) hoursDisplay.textContent = `${hoursSlider.value}h`;
            calculateEarnings();
        });

        daysSlider.addEventListener("input", () => {
            if (daysDisplay) daysDisplay.textContent = `${daysSlider.value} dias`;
            calculateEarnings();
        });

        calculateEarnings(); // initial call
    }

    if (driverForm && driverSuccessMsg) {
        driverForm.addEventListener("submit", (e) => {
            e.preventDefault();
            driverSuccessMsg.style.display = "block";
            driverForm.reset();
            calculateEarnings();
            setTimeout(() => {
                driverSuccessMsg.style.display = "none";
            }, 6000);
        });
    }

    // ── KIOSK SIMULATOR (kiosk.html) ──
    const kioskVideo = document.getElementById("kiosk-ad-video");
    const kioskAdTitle = document.getElementById("kiosk-ad-title");
    const kioskAdTimer = document.getElementById("kiosk-ad-timer");
    const kioskAdProgress = document.getElementById("kiosk-ad-progress");
    const kioskClock = document.getElementById("kiosk-clock");

    // Ad playlist configuration
    const kioskPlaylist = [
        { src: "zaya-real-1.mp4", title: "Zaya TV Outdoor" },
        { src: "zaya-real-2.mp4", title: "Pepsi BC Spot" }
    ];
    let kioskAdIdx = 0;

    function updateKioskClock() {
        if (!kioskClock) return;
        const now = new Date();
        const hrs = String(now.getHours()).padStart(2, '0');
        const mins = String(now.getMinutes()).padStart(2, '0');
        kioskClock.textContent = `${hrs}:${mins}`;
    }

    if (kioskClock) {
        updateKioskClock();
        setInterval(updateKioskClock, 60000);
    }

    function playKioskAd(idx) {
        if (!kioskVideo) return;
        kioskAdIdx = idx;
        kioskVideo.src = kioskPlaylist[kioskAdIdx].src;
        if (kioskAdTitle) kioskAdTitle.textContent = kioskPlaylist[kioskAdIdx].title;
        kioskVideo.play().catch(e => {});

        // Update indicators
        const dots = document.querySelectorAll(".os-indicator-dot");
        dots.forEach((dot, index) => {
            if (index === kioskAdIdx) dot.classList.add("active");
            else dot.classList.remove("active");
        });
    }

    if (kioskVideo) {
        kioskVideo.addEventListener("timeupdate", () => {
            if (kioskVideo.duration) {
                const percentage = (kioskVideo.currentTime / kioskVideo.duration) * 100;
                if (kioskAdProgress) kioskAdProgress.style.width = `${percentage}%`;
                
                const remaining = Math.ceil(kioskVideo.duration - kioskVideo.currentTime);
                if (kioskAdTimer) kioskAdTimer.textContent = `${remaining}s`;
            }
        });

        kioskVideo.addEventListener("ended", () => {
            // Loop to next ad
            const nextIdx = (kioskAdIdx + 1) % kioskPlaylist.length;
            playKioskAd(nextIdx);
        });

        // Prev/Next buttons
        const prevAdBtn = document.getElementById("btn-kiosk-prev");
        const nextAdBtn = document.getElementById("btn-kiosk-next");

        if (prevAdBtn) {
            prevAdBtn.addEventListener("click", () => {
                const prevIdx = (kioskAdIdx - 1 + kioskPlaylist.length) % kioskPlaylist.length;
                playKioskAd(prevIdx);
            });
        }
        if (nextAdBtn) {
            nextAdBtn.addEventListener("click", () => {
                const nextIdx = (kioskAdIdx + 1) % kioskPlaylist.length;
                playKioskAd(nextIdx);
            });
        }

        // External control buttons
        const simPlayAd1Btn = document.getElementById("btn-sim-play-ad1");
        const simPlayAd2Btn = document.getElementById("btn-sim-play-ad2");

        if (simPlayAd1Btn) {
            simPlayAd1Btn.addEventListener("click", () => playKioskAd(0));
        }
        if (simPlayAd2Btn) {
            simPlayAd2Btn.addEventListener("click", () => playKioskAd(1));
        }
    }

    // Tablet Widgets Side Tab Navigation
    const widgetNavBtns = document.querySelectorAll(".widget-nav-btn");
    const widgetTabs = document.querySelectorAll(".widget-panel-tab");

    widgetNavBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const targetWidget = btn.getAttribute("data-widget");
            widgetNavBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            widgetTabs.forEach(tab => {
                tab.classList.remove("active");
                if (tab.id === targetWidget) {
                    tab.classList.add("active");
                }
            });
        });
    });

    // Trivia Quiz game logic
    const quizOptionsContainer = document.getElementById("quiz-options");
    const quizQuestionText = document.getElementById("quiz-question-text");
    const quizFeedback = document.getElementById("quiz-feedback");

    const quizQuestions = [
        {
            question: "Qual é a altura aproximada do maior arranha-céu de Balneário Camboriú (One Tower)?",
            options: [
                { text: "190 metros", correct: false },
                { text: "240 metros", correct: false },
                { text: "290 metros", correct: true },
                { text: "350 metros", correct: false }
            ]
        },
        {
            question: "Qual o principal complexo turístico com bondinhos aéreos de Balneário Camboriú?",
            options: [
                { text: "Parque Unipraias", correct: true },
                { text: "FG Big Wheel", correct: false },
                { text: "Cristo Luz", correct: false },
                { text: "Beto Carrero World", correct: false }
            ]
        },
        {
            question: "Qual a extensão aproximada da orla da Praia Central de Balneário Camboriú?",
            options: [
                { text: "3.2 km", correct: false },
                { text: "4.5 km", correct: false },
                { text: "6.8 km", correct: true },
                { text: "10.5 km", correct: false }
            ]
        }
    ];
    let quizIdx = 0;
    let canAnswerQuiz = true;

    function renderQuizQuestion() {
        if (!quizQuestionText || !quizOptionsContainer || !quizQuestions[quizIdx]) return;
        const currentQ = quizQuestions[quizIdx];
        
        quizQuestionText.textContent = currentQ.question;
        quizOptionsContainer.innerHTML = "";
        if (quizFeedback) quizFeedback.style.display = "none";
        canAnswerQuiz = true;

        currentQ.options.forEach(opt => {
            const btn = document.createElement("button");
            btn.className = "quiz-opt-btn";
            btn.textContent = opt.text;
            btn.addEventListener("click", () => {
                if (!canAnswerQuiz) return;
                canAnswerQuiz = false;

                // Highlight correct/incorrect options
                if (opt.correct) {
                    btn.classList.add("correct");
                    if (quizFeedback) {
                        quizFeedback.style.display = "flex";
                        quizFeedback.querySelector(".feedback-text").textContent = "Resposta Correta! Você é fera.";
                        quizFeedback.querySelector(".feedback-icon").textContent = "🎉";
                        quizFeedback.style.background = "rgba(16,185,129,0.1)";
                        quizFeedback.style.borderColor = "rgba(16,185,129,0.15)";
                        quizFeedback.querySelector(".feedback-text").style.color = "#34d399";
                    }
                } else {
                    btn.classList.add("incorrect");
                    // Highlight the correct one
                    const correctBtn = Array.from(quizOptionsContainer.children).find(b => b.textContent === currentQ.options.find(o => o.correct).text);
                    if (correctBtn) correctBtn.classList.add("correct");

                    if (quizFeedback) {
                        quizFeedback.style.display = "flex";
                        quizFeedback.querySelector(".feedback-text").textContent = "Ops, incorreto! Tente a próxima.";
                        quizFeedback.querySelector(".feedback-icon").textContent = "❌";
                        quizFeedback.style.background = "rgba(220,38,38,0.1)";
                        quizFeedback.style.borderColor = "rgba(220,38,38,0.15)";
                        quizFeedback.querySelector(".feedback-text").style.color = "#ef4444";
                    }
                }

                // Advance question after 3.5s
                setTimeout(() => {
                    quizIdx = (quizIdx + 1) % quizQuestions.length;
                    renderQuizQuestion();
                }, 3500);
            });
            quizOptionsContainer.appendChild(btn);
        });
    }

    if (quizQuestionText && quizOptionsContainer) {
        renderQuizQuestion();
    }

    // ── ADVERTISER PORTAL (portal.html) ──
    const portalTabs = document.querySelectorAll(".portal-side-btn");
    const portalSections = document.querySelectorAll(".portal-section-tab");
    let portalMiniMap = null;
    let portalFullMap = null;
    let fleetVehicles = [];

    // Simulated Fleet Vehicles Locations in BC
    const fleetRouteData = [
        { id: 1, name: "Carro #01 (Claudio)", coords: [-26.985, -48.634], base: [-26.985, -48.634], angle: 0 },
        { id: 2, name: "Carro #02 (Juliana)", coords: [-26.995, -48.629], base: [-26.995, -48.629], angle: 90 },
        { id: 3, name: "Carro #03 (Lucas)", coords: [-26.978, -48.638], base: [-26.978, -48.638], angle: 180 },
        { id: 4, name: "Carro #04 (Aline)", coords: [-27.001, -48.625], base: [-27.001, -48.625], angle: 270 },
        { id: 5, name: "Carro #05 (Rafael)", coords: [-26.991, -48.643], base: [-26.991, -48.643], angle: 45 }
    ];

    portalTabs.forEach(btn => {
        btn.addEventListener("click", () => {
            const targetTab = btn.getAttribute("data-portal-tab");
            portalTabs.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            portalSections.forEach(section => {
                section.classList.remove("active");
                if (section.id === targetTab) {
                    section.classList.add("active");
                }
            });

            // Map layout update trigger
            if (targetTab === "dash-overview" && portalMiniMap) {
                setTimeout(() => portalMiniMap.invalidateSize(), 200);
            }
            if (targetTab === "dash-map" && portalFullMap) {
                setTimeout(() => portalFullMap.invalidateSize(), 200);
            }
        });
    });

    // Init Portal Fleet Maps
    function initPortalMaps() {
        const miniMapContainer = document.getElementById("portal-mini-map");
        const fullMapContainer = document.getElementById("portal-full-fleet-map");
        
        if (!miniMapContainer && !fullMapContainer) return;
        if (typeof L === 'undefined') return;

        // Mini Map (on Overview dashboard)
        if (miniMapContainer) {
            portalMiniMap = L.map("portal-mini-map", {
                center: [-26.9926, -48.6346],
                zoom: 11,
                zoomControl: false
            });
            L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png").addTo(portalMiniMap);
        }

        // Full Map
        if (fullMapContainer) {
            portalFullMap = L.map("portal-full-fleet-map", {
                center: [-26.9926, -48.6346],
                zoom: 12,
                zoomControl: true
            });
            L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png").addTo(portalFullMap);
        }

        // Add markers for all vehicles on both maps
        fleetRouteData.forEach(car => {
            const customIcon = L.divIcon({
                className: 'portal-map-marker',
                html: `<div class="legend-dot dot-moving" style="width: 12px; height: 12px; background: #2D5BFF; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px rgba(45,91,255,0.6);"></div>`,
                iconSize: [12, 12]
            });

            let miniMarker = null;
            let fullMarker = null;

            if (portalMiniMap) {
                miniMarker = L.marker(car.coords, { icon: customIcon }).addTo(portalMiniMap);
                miniMarker.bindPopup(`<b>${car.name}</b><br>Em trânsito`);
            }

            if (portalFullMap) {
                fullMarker = L.marker(car.coords, { icon: customIcon }).addTo(portalFullMap);
                fullMarker.bindPopup(`<b>${car.name}</b><br>Rastreador GPS Ativo<br>Último sinal: agora`);
            }

            fleetVehicles.push({
                id: car.id,
                miniMarker,
                fullMarker,
                coords: car.coords,
                base: car.base,
                angle: car.angle
            });
        });

        // Simulate fleet real-time movement (circular path offsets)
        setInterval(() => {
            fleetVehicles.forEach(veh => {
                veh.angle += 0.05; // speed rate of movement
                // Calculate tiny radius movement offsets
                const r = 0.003; 
                const latOffset = Math.sin(veh.angle) * r;
                const lngOffset = Math.cos(veh.angle) * r;
                const newCoords = [veh.base[0] + latOffset, veh.base[1] + lngOffset];
                
                veh.coords = newCoords;

                if (veh.miniMarker) veh.miniMarker.setLatLng(newCoords);
                if (veh.fullMarker) veh.fullMarker.setLatLng(newCoords);
            });
        }, 3000);
    }

    initPortalMaps();

    // Simulated Advertiser File Uploader
    const dragDropZone = document.getElementById("drag-drop-zone");
    const fileInput = document.getElementById("file-uploader-input");
    const uploadProgressBox = document.getElementById("upload-progress-box");
    const uploadSuccessCard = document.getElementById("upload-success-card");
    const uploadingFileName = document.getElementById("uploading-file-name");
    const uploadingFilePercentage = document.getElementById("uploading-file-percentage");
    const uploadingFileFill = document.getElementById("uploading-file-fill");

    function simulateUpload(file) {
        if (!dragDropZone || !uploadProgressBox || !uploadingFileName || !uploadingFilePercentage || !uploadingFileFill) return;
        
        // Hide upload success or drag drop area
        dragDropZone.style.display = "none";
        if (uploadSuccessCard) uploadSuccessCard.style.display = "none";
        uploadProgressBox.style.display = "block";
        uploadingFileName.textContent = file.name;

        let progress = 0;
        const interval = setInterval(() => {
            progress += 5;
            uploadingFilePercentage.textContent = `${progress}%`;
            uploadingFileFill.style.width = `${progress}%`;

            if (progress >= 100) {
                clearInterval(interval);
                // Done
                uploadProgressBox.style.display = "none";
                if (uploadSuccessCard) uploadSuccessCard.style.display = "flex";
                
                // Proactively add a new row to the table to demonstrate integration
                const tableBody = document.querySelector(".portal-campaigns-table tbody");
                if (tableBody) {
                    const row = document.createElement("tr");
                    const dateStr = new Date().toLocaleDateString('pt-BR');
                    row.innerHTML = `
                        <td><strong>${file.name}</strong></td>
                        <td>${file.type.split('/')[1]?.toUpperCase() || 'Mídia'}</td>
                        <td><span class="status-pill status-pending">🕒 Em aprovação</span></td>
                        <td>15 segundos</td>
                        <td>0</td>
                        <td>${dateStr}</td>
                    `;
                    tableBody.insertBefore(row, tableBody.firstChild);
                }

                // Reset back to upload drop zone after 8 seconds
                setTimeout(() => {
                    dragDropZone.style.display = "flex";
                    if (uploadSuccessCard) uploadSuccessCard.style.display = "none";
                }, 8000);
            }
        }, 150);
    }

    if (dragDropZone && fileInput) {
        dragDropZone.addEventListener("click", () => fileInput.click());

        fileInput.addEventListener("change", (e) => {
            const files = e.target.files;
            if (files && files[0]) {
                simulateUpload(files[0]);
            }
        });

        // Dragover and Drop handling
        dragDropZone.addEventListener("dragover", (e) => {
            e.preventDefault();
            dragDropZone.style.borderColor = "var(--blue)";
            dragDropZone.style.background = "rgba(45,91,255,0.04)";
        });

        dragDropZone.addEventListener("dragleave", () => {
            dragDropZone.style.borderColor = "rgba(45,91,255,0.15)";
            dragDropZone.style.background = "rgba(255,255,255,0.2)";
        });

        dragDropZone.addEventListener("drop", (e) => {
            e.preventDefault();
            dragDropZone.style.borderColor = "rgba(45,91,255,0.15)";
            dragDropZone.style.background = "rgba(255,255,255,0.2)";
            const files = e.dataTransfer.files;
            if (files && files[0]) {
                simulateUpload(files[0]);
            }
        });
    }
});

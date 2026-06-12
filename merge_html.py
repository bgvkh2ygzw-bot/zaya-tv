import os
import re

base_dir = '/Users/oly/.gemini/antigravity/scratch/zaya-portfolio/'

def get_content(filename):
    with open(os.path.join(base_dir, filename), 'r') as f:
        return f.read()

index_html = get_content('index.html')
portfolio_html = get_content('portfolio.html')
kiosk_html = get_content('kiosk.html')
portal_html = get_content('portal.html')

index_main = re.search(r'<main.*?>(.*?)</main>', index_html, re.DOTALL).group(1)
portfolio_main = re.search(r'<main.*?>(.*?)</main>', portfolio_html, re.DOTALL).group(1)
kiosk_main = re.search(r'<main.*?>(.*?)</main>', kiosk_html, re.DOTALL).group(1)
portal_main = re.search(r'<main.*?>(.*?)</main>', portal_html, re.DOTALL).group(1)

unified_main = f'''
    <main style="flex: 1;">
        <!-- TAB 1: INICIO -->
        <section id="tab-inicio" class="tab-content active">
            {index_main}
        </section>

        <!-- TAB 2, 3, 4: PORTFOLIO TABS (Apresentacao, Plano, Deck) -->
        {portfolio_main}

        <!-- TAB 5: SISTEMA -->
        <section id="tab-sistema" class="tab-content">
            <div class="container" style="padding-top: 40px; padding-bottom: 20px;">
                <div class="sistema-nav-tabs" style="display: flex; justify-content: center; gap: 16px; margin-bottom: 30px;">
                    <button class="btn-primary" id="btn-show-kiosk" style="border: 2px solid var(--blue);">Simulador de Tela</button>
                    <button class="btn-secondary" id="btn-show-portal" style="border: 2px solid var(--gray-200);">Portal do Anunciante</button>
                </div>
            </div>
            
            <div id="sistema-kiosk-view">
                {kiosk_main}
            </div>
            
            <div id="sistema-portal-view" style="display: none;">
                {portal_main}
            </div>
        </section>
    </main>
'''

head_match = re.search(r'(<head>.*?</head>)', index_html, re.DOTALL)
leaflet_scripts = """
    <!-- Leaflet.js (Map Library) -->
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin=""/>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
"""
new_head = head_match.group(1).replace('</head>', leaflet_scripts + '\n</head>').replace('v=2.1', 'v=3.1')

new_header = '''
    <!-- ========== HEADER ========== -->
    <header class="app-header">
        <div class="container header-container">
            <a href="/" class="logo-link">
                <svg width="22" height="28" viewBox="0 0 22 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M13 0L2 15H10L7 28L20 11H12L13 0Z" fill="#2D5BFF"/>
                </svg>
                <span class="logo-wordmark"><em>Zaya</em> TV</span>
            </a>
            
            <div class="tabs-navigation-wrap">
            <nav class="tabs-navigation">
                <a href="/" class="sn-item active" data-target-tab="tab-inicio">Início</a>
                <a href="/portfolio#plano" class="sn-item" data-target-tab="plano">Plano do Negócio</a>
                <a href="/portfolio" class="sn-item" data-target-tab="apresentacao">Apresentação</a>
                <a href="/portfolio#apresentacao-deck" class="sn-item" data-target-tab="apresentacao-deck">Apresentação do Tablet</a>
                <a href="/kiosk" class="sn-item" data-target-tab="tab-sistema">Sistema</a>
            </nav>
            </div>

            <a href="https://wa.me/5547999999999" target="_blank" class="header-cta">
                <span>Falar com Assessor</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </a>
        </div>
    </header>
'''

footer_match = re.search(r'(<footer.*</footer>)', index_html, re.DOTALL).group(1)

modal_match = re.search(r'(<div id="plans-details-modal".*?</div>)', portfolio_html, re.DOTALL)
modal_html = modal_match.group(1) if modal_match else ""

full_html = f'''<!DOCTYPE html>
<html lang="pt-br">
{new_head}
<body class="landing-body">
    <!-- DECORATIVE GLOWS -->
    <div class="bg-glow-1"></div>
    <div class="bg-glow-2"></div>

{new_header}

{unified_main}

{footer_match}

{modal_html}

    <script src="app.js?v=3.1"></script>
</body>
</html>
'''

with open(os.path.join(base_dir, 'index.html'), 'w') as f:
    f.write(full_html)
    
print("Successfully generated unified index.html!")

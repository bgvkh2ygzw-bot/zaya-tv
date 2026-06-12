import os
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

zaya_blue = RGBColor(45, 91, 255)

doc = Document()

title = doc.add_heading('CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE PUBLICIDADE VEICULAR', level=1)
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
for run in title.runs:
    run.font.name = 'Arial'
    run.font.color.rgb = zaya_blue
    run.font.size = Pt(16)
    run.bold = True

doc.add_paragraph()

def add_p(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    run = p.add_run(text)
    run.font.name = 'Arial'
    run.font.size = Pt(11)
    return p

p = doc.add_paragraph()
run = p.add_run('Pelo presente instrumento particular, de um lado:')
run.font.name = 'Arial'
run.font.size = Pt(11)

p = doc.add_paragraph()
run = p.add_run('ZAYA TV')
run.bold = True
run.font.name = 'Arial'
run.font.size = Pt(11)
run = p.add_run(', doravante denominada ')
run.font.name = 'Arial'
run.font.size = Pt(11)
run = p.add_run('CONTRATADA')
run.bold = True
run.font.name = 'Arial'
run.font.size = Pt(11)
run = p.add_run(';')
run.font.name = 'Arial'
run.font.size = Pt(11)

add_p('E de outro lado:')
add_p('Nome/Razão Social: __________________________________________________')
add_p('CPF/CNPJ: __________________________________________________')
add_p('Endereço: __________________________________________________')
add_p('Telefone: __________________________________________________')

p = doc.add_paragraph()
run = p.add_run('doravante denominado ')
run.font.name = 'Arial'
run.font.size = Pt(11)
run = p.add_run('CONTRATANTE')
run.bold = True
run.font.name = 'Arial'
run.font.size = Pt(11)
run = p.add_run('.')
run.font.name = 'Arial'
run.font.size = Pt(11)

def add_h2(text):
    h = doc.add_heading(text, level=2)
    for run in h.runs:
        run.font.name = 'Arial'
        run.font.color.rgb = zaya_blue
        run.font.size = Pt(12)
        run.bold = True

add_h2('CLÁUSULA 1 – OBJETO')
add_p('1.1. O presente contrato tem por objeto a exibição de material publicitário fornecido ou aprovado pelo CONTRATANTE na rede de mídia digital veicular operada pela CONTRATADA.')
add_p('1.2. Os anúncios serão exibidos em telas instaladas em veículos parceiros da CONTRATADA, conforme o plano contratado.')

add_h2('CLÁUSULA 2 – PLANO CONTRATADO')
add_p('Plano: __________________________________________________')
add_p('Quantidade de veículos: ________')
add_p('Valor mensal: R$ __________')
add_p('Prazo de contratação: ______ meses')
add_p('Valor total do contrato: R$ __________')

add_h2('CLÁUSULA 3 – PRAZO')
add_p('3.1. O presente contrato terá vigência de _____ meses, iniciando-se em ___/___/_____ e encerrando-se em ___/___/_____.')
add_p('3.2. Ao término do período contratado, as partes poderão renovar o contrato mediante novo acordo.')

add_h2('CLÁUSULA 4 – PAGAMENTO')
add_p('4.1. O CONTRATANTE pagará à CONTRATADA o valor definido no plano contratado.')
add_p('4.2. O pagamento deverá ser realizado até o dia _____ de cada mês.')
add_p('4.3. O atraso superior a 10 (dez) dias poderá resultar na suspensão temporária da exibição dos anúncios até a regularização dos pagamentos.')

add_h2('CLÁUSULA 5 – MATERIAL PUBLICITÁRIO')
add_p('5.1. O CONTRATANTE é responsável pelo conteúdo das peças publicitárias enviadas para divulgação.')
add_p('5.2. A CONTRATADA poderá recusar materiais que contenham conteúdo ilegal, ofensivo ou que violem direitos de terceiros.')
add_p('5.3. O CONTRATANTE declara possuir autorização para utilização de todas as imagens, marcas e conteúdos enviados.')

add_h2('CLÁUSULA 6 – RESPONSABILIDADES')
add_p('6.1. A CONTRATADA compromete-se a disponibilizar a veiculação dos anúncios dentro da sua rede de mídia digital veicular.')
add_p('6.2. A CONTRATADA não garante resultados comerciais específicos, número de vendas, faturamento ou retorno financeiro decorrente da campanha publicitária.')
add_p('6.3. O serviço contratado refere-se à exibição da publicidade conforme o plano adquirido.')

add_h2('CLÁUSULA 7 – CANCELAMENTO')
add_p('7.1. Em caso de cancelamento antecipado por iniciativa do CONTRATANTE, será devido o pagamento de multa correspondente a 30% do valor restante do contrato.')
add_p('7.2. O cancelamento deverá ser solicitado por escrito.')

add_h2('CLÁUSULA 8 – USO DE MARCA')
add_p('8.1. O CONTRATANTE autoriza a CONTRATADA a utilizar sua marca, nome comercial e peças publicitárias exclusivamente para fins de divulgação dos serviços prestados e apresentação de portfólio.')

add_h2('CLÁUSULA 9 – DISPOSIÇÕES GERAIS')
add_p('9.1. Este contrato representa o acordo integral entre as partes.')
add_p('9.2. Qualquer alteração deverá ser realizada por escrito e assinada por ambas as partes.')

add_h2('CLÁUSULA 10 – FORO')
add_p('10.1. Fica eleito o foro da comarca de ________________________________________ para dirimir quaisquer controvérsias oriundas deste contrato.')

doc.add_paragraph()
add_p('E por estarem de acordo, assinam o presente instrumento.')
doc.add_paragraph()

add_p('Cidade: ________________________________________          Data: ___/___/_____')

doc.add_paragraph()
doc.add_paragraph()

table = doc.add_table(rows=1, cols=2)
table.autofit = True

cell1 = table.cell(0, 0)
p1 = cell1.add_paragraph('________________________________________\nCONTRATADA\nZAYA TV')
p1.alignment = WD_ALIGN_PARAGRAPH.CENTER
for run in p1.runs:
    run.font.name = 'Arial'
    run.font.size = Pt(11)
    
cell2 = table.cell(0, 1)
p2 = cell2.add_paragraph('________________________________________\nCONTRATANTE\nNome: \nCPF/CNPJ:')
p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
for run in p2.runs:
    run.font.name = 'Arial'
    run.font.size = Pt(11)

doc.save('Contrato_Zaya_TV.docx')

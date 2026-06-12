import os

filepath = '/Users/oly/.gemini/antigravity/scratch/zaya-portfolio/index.html'
with open(filepath, 'r') as f:
    html = f.read()

def get_section_bounds(html, section_id):
    start_tag = f'<section id="{section_id}"'
    start_idx = html.find(start_tag)
    if start_idx == -1: return None, None, None
    
    tag_end = html.find('>', start_idx) + 1
    
    depth = 1
    curr = tag_end
    while depth > 0:
        next_open = html.find('<section', curr)
        next_close = html.find('</section>', curr)
        
        if next_close == -1:
            break
            
        if next_open != -1 and next_open < next_close:
            depth += 1
            curr = next_open + 8
        else:
            depth -= 1
            curr = next_close + 10
            
    return start_idx, tag_end, curr

inicio_start, inicio_tag_end, inicio_close = get_section_bounds(html, 'tab-inicio')
apres_start, apres_tag_end, apres_close = get_section_bounds(html, 'apresentacao')

if inicio_start is None or apres_start is None:
    print("Could not find sections!")
    exit(1)

# Extract contents
inicio_content = html[inicio_tag_end:inicio_close-10]
apres_content = html[apres_tag_end:apres_close-10]

# Now we need to swap them. Since we are moving Apresentacao content TO Inicio,
# and leaving Apresentacao empty.
# However, we have to do it carefully since replacing one part shifts indices.

# Let's just build it in pieces. Assuming tab-inicio comes before apresentacao.
if inicio_start < apres_start:
    new_html = html[:inicio_tag_end] + \
               apres_content + \
               html[inicio_close-10:apres_tag_end] + \
               '\n        <!-- Em branco conforme solicitado -->\n    ' + \
               html[apres_close-10:]
else:
    # If for some reason apresentacao comes first
    new_html = html[:apres_tag_end] + \
               '\n        <!-- Em branco conforme solicitado -->\n    ' + \
               html[apres_close-10:inicio_tag_end] + \
               apres_content + \
               html[inicio_close-10:]

with open(filepath, 'w') as f:
    f.write(new_html)

print("Successfully swapped contents!")

import re
import os

def minify_css(content):
    # Remove comments
    content = re.sub(r'/\*[\s\S]*?\*/', '', content)
    # Remove whitespace
    content = re.sub(r'\s+', ' ', content)
    content = re.sub(r'\s*([{:;,])\s*', r'\1', content)
    content = re.sub(r';}', '}', content)
    return content.strip()

def minify_js(content):
    # Very basic JS minification
    # Remove single line comments
    content = re.sub(r'//.*', '', content)
    # Remove multi-line comments
    content = re.sub(r'/\*[\s\S]*?\*/', '', content)
    # Remove extra spaces/newlines
    content = re.sub(r'\s+', ' ', content)
    return content.strip()

def process_file(filename, type):
    if not os.path.exists(filename):
        print(f"File not found: {filename}")
        return

    print(f"Minifying {filename}...")
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    if type == 'css':
        minified = minify_css(content)
        new_name = filename.replace('.css', '.min.css')
    elif type == 'js':
        minified = minify_js(content)
        new_name = filename.replace('.js', '.min.js')
    
    with open(new_name, 'w', encoding='utf-8') as f:
        f.write(minified)
    
    print(f"Created {new_name}")

def inline_css(pages, css_file='style.css'):
    """Inline the minified stylesheet into the <style> block of each page."""
    with open(css_file, 'r', encoding='utf-8') as f:
        css = minify_css(f.read())
    for page in pages:
        with open(page, 'r', encoding='utf-8') as f:
            html = f.read()
        new_html, n = re.subn(r'<style>.*?</style>', lambda m: '<style>\n        ' + css + '\n    </style>', html, count=1, flags=re.S)
        if n:
            with open(page, 'w', encoding='utf-8') as f:
                f.write(new_html)
            print(f"Inlined CSS into {page}")


if __name__ == "__main__":
    process_file('style.css', 'css')
    process_file('script.js', 'js')
    inline_css(['index.html', 'galerija.html'])

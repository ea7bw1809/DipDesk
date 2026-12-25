"""Localiza los textos entre comillas de un archivo JS o Go (sin tocar comentarios ni código)."""
def textos(s, js):
    """Devuelve [(inicio, fin, texto)]; en las plantillas de JS, cada trozo fijo por separado."""
    out, i, n, pila = [], 0, len(s), []
    def plantilla(i):
        a = i
        while s[i] != '`':
            if s[i] == '\\': i += 2; continue
            if s[i:i+2] == '${':
                if i > a: out.append((a, i, s[a:i]))
                pila.append(0); return i + 2
            i += 1
        if i > a: out.append((a, i, s[a:i]))
        return i + 1
    while i < n:
        c = s[i]
        if s[i:i+2] == '//': i = s.find('\n', i); i = n if i < 0 else i; continue
        if s[i:i+2] == '/*': i = s.index('*/', i) + 2; continue
        if c == '"' or c == "'":
            j = i + 1
            while s[j] != c: j += 2 if s[j] == '\\' else 1
            if c == '"': out.append((i + 1, j, s[i+1:j]))
            i = j + 1; continue
        if c == '`':
            if js: i = plantilla(i + 1)
            else: i = s.index('`', i + 1) + 1
            continue
        if js and pila:
            if c == '{': pila[-1] += 1
            elif c == '}':
                if pila[-1] == 0: pila.pop(); i = plantilla(i + 1); continue
                pila[-1] -= 1
        i += 1
    return out

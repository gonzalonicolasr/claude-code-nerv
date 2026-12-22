#version 440
// Port de ~/.config/ghostty/shaders/nerv-trail.glsl (goma + ráfaga) para Qt.
// Compilar: /usr/lib/qt6/bin/qsb --qt6 -o estela.frag.qsb estela.frag
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float t;       // segundos desde el clic
    vec2 origen;   // esquina del recuadro que se pinta (px de pantalla)
    vec2 tam;      // tamaño del recuadro
    vec2 prev;     // clic anterior
    vec2 cur;      // clic nuevo
    vec2 hs;       // medio tamaño del "cursor"
    vec4 tinte;
    float texto;   // 0 = clic, 1 = salto del cursor de texto, 2 = letra por letra
};

const float SMEAR_SALTO    = 0.20;
const float SMEAR_LETRA    = 0.40;
const float SMEAR_ROUND    = 0.90;
const float BLAZE_DURATION = 0.36;
const float BLAZE_OPACITY  = 0.55;
const float BLAZE_TAPER    = 0.45;
const float BLAZE_GLOW     = 5.0;
const float BLAZE_TAIL_DIM = 0.45;

float sdBox(vec2 p, vec2 c, vec2 h) {
    vec2 d = abs(p - c) - h;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

// un lado del cuadrilátero; sin arreglos porque el GLSL 120 que genera qsb no los acepta
void lado(vec2 p, vec2 a, vec2 b, inout float d, inout float s) {
    vec2 e = b - a;
    vec2 w = p - a;
    vec2 q = w - e * clamp(dot(w, e) / max(dot(e, e), 1e-4), 0.0, 1.0);
    d = min(d, dot(q, q));
    bvec3 c = bvec3(p.y >= a.y, p.y < b.y, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) s = -s;
}

float sdQuad(vec2 p, vec2 v0, vec2 v1, vec2 v2, vec2 v3) {
    float d = dot(p - v0, p - v0);
    float s = 1.0;
    lado(p, v0, v3, d, s);
    lado(p, v1, v0, d, s);
    lado(p, v2, v1, d, s);
    lado(p, v3, v2, d, s);
    return s * sqrt(d);
}

float sdTrail(vec2 p, vec2 tail, vec2 th, vec2 c, vec2 h) {
    vec2 dir = c - tail;
    vec2 tl = vec2(-1.0, 1.0), br = vec2(1.0, -1.0), tr = vec2(1.0), bl = vec2(-1.0);
    float d = (dir.x * dir.y >= 0.0)
        ? sdQuad(p, tail + tl * th, c + tl * h, c + br * h, tail + br * th)
        : sdQuad(p, tail + tr * th, c + tr * h, c + bl * h, tail + bl * th);
    return min(min(d, sdBox(p, tail, th)), sdBox(p, c, h));
}

float easeOut(float x) { return 1.0 - pow(1.0 - x, 3.0); }

void main() {
    vec2 p = origen + qt_TexCoord0 * tam;
    vec4 col = vec4(0.0); // alfa premultiplicado
    bool grande = texto < 1.5;
    float afuera = texto > 0.5 ? step(0.0, sdBox(p, cur, hs)) : 1.0; // no tapar la letra bajo el cursor
    float jump = clamp(distance(prev, cur) / (hs.y * 24.0), 0.0, 1.0);

    // ráfaga
    float tb = clamp(t / (BLAZE_DURATION * (1.0 + 0.4 * jump)), 0.0, 1.0);
    if (grande && tb < 1.0) {
        vec2 tail = mix(prev, cur, easeOut(tb) * 0.6);
        vec2 dir = cur - tail;
        float d = sdTrail(p, tail, hs * BLAZE_TAPER, cur, hs);
        float along = clamp(dot(p - tail, dir) / max(dot(dir, dir), 1e-4), 0.0, 1.0);
        float body = 1.0 - smoothstep(-1.0, 1.0, d);
        float glow = exp(-max(d, 0.0) / BLAZE_GLOW) * 0.6;
        float a = clamp((body * 0.8 + glow) * pow(along, 1.2) * (1.0 - easeOut(tb)) * BLAZE_OPACITY, 0.0, 1.0) * afuera;
        col = vec4(mix(tinte.rgb * BLAZE_TAIL_DIM, tinte.rgb, along) * a, a);
    }

    // goma
    float ts = clamp(t / (grande ? SMEAR_SALTO : SMEAR_LETRA), 0.0, 1.0);
    if (ts < 1.0) {
        vec2 tail = mix(prev, cur, ts * ts);
        float r = min(hs.x, hs.y) * SMEAR_ROUND;
        vec2 h = max(hs - r, vec2(0.5));
        float d = sdTrail(p, tail, h, cur, h) - r;
        vec2 dir = cur - tail;
        float along = clamp(dot(p - tail, dir) / max(dot(dir, dir), 1e-4), 0.0, 1.0);
        // en el clic no queda un cursor en la punta: se apaga al final en vez de cortarse
        float a = (1.0 - smoothstep(-0.75, 0.75, d)) * (grande ? mix(0.35, 1.0, along) : mix(0.15, 0.8, along * along)) * afuera;
        if (texto < 0.5) a *= 1.0 - smoothstep(0.7, 1.0, ts);
        col = vec4(tinte.rgb * a, a) + col * (1.0 - a);
    }
    fragColor = col * qt_Opacity;
}

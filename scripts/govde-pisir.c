// Gövde gölgesi pişirici: GLB'den çıkarılmış üçgenler için doku (UV) uzayında yarık gölgesi, yer ve yön haritası üretir.
// Derleme: clang -O3 -ffast-math govde-pisir.c -o govde-pisir · Kullanım: govde-pisir girdi.bin cikti.bin <doku boyu> <ışın>
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <pthread.h>
#include <string.h>
typedef struct { float x, y, z; } V;
static V sub(V a, V b) { return (V){a.x-b.x, a.y-b.y, a.z-b.z}; }
static float dot(V a, V b) { return a.x*b.x + a.y*b.y + a.z*b.z; }
static V cross(V a, V b) { return (V){a.y*b.z-a.z*b.y, a.z*b.x-a.x*b.z, a.x*b.y-a.y*b.x}; }
static V norm(V a) { float l = sqrtf(dot(a, a)) + 1e-12f; return (V){a.x/l, a.y/l, a.z/l}; }
typedef struct { float mn[3], mx[3]; int sol, n, bas; } D;
static V *P, *N; static float *U; static unsigned *I; static int nt, nv, S, R; static int *sira; static D *dg; static int dn;
static float *mrk; static float *cik; static char *dolu; static int ek;
static int kar(const void *a, const void *b) { float x = mrk[*(int*)a*3+ek], y = mrk[*(int*)b*3+ek]; return (x > y) - (x < y); }
static int kur(int bas, int n) {
  int id = dn++; D *d = &dg[id]; for (int k = 0; k < 3; k++) d->mn[k] = 1e9, d->mx[k] = -1e9;
  for (int i = bas; i < bas + n; i++) for (int c = 0; c < 3; c++) { float *p = (float*)&P[I[sira[i]*3+c]]; for (int k = 0; k < 3; k++) { d->mn[k] = fminf(d->mn[k], p[k]); d->mx[k] = fmaxf(d->mx[k], p[k]); } }
  d->bas = bas; d->n = n; d->sol = -1; if (n <= 4) return id;
  ek = 0; for (int k = 1; k < 3; k++) if (d->mx[k]-d->mn[k] > d->mx[ek]-d->mn[ek]) ek = k;
  qsort(sira + bas, n, sizeof(int), kar); kur(bas, n/2); int s = kur(bas + n/2, n - n/2); dg[id].sol = s; dg[id].n = 0; return id; // sol çocuk id+1, sağ çocuk sol
}
static float isin(V o, V d, float tmax) {
  float id[3] = {1/d.x, 1/d.y, 1/d.z}, *op = (float*)&o; int yig[64], y = 0; yig[y++] = 0; float en = tmax;
  while (y) { D *q = &dg[yig[--y]]; float a = 0, b = en;
    for (int k = 0; k < 3; k++) { float t0 = (q->mn[k]-op[k])*id[k], t1 = (q->mx[k]-op[k])*id[k]; a = fmaxf(a, fminf(t0, t1)); b = fminf(b, fmaxf(t0, t1)); }
    if (a > b) continue; int ic = (int)(q - dg);
    if (q->n == 0) { yig[y++] = ic + 1; yig[y++] = q->sol; continue; }
    for (int i = q->bas; i < q->bas + q->n; i++) { unsigned *t = &I[sira[i]*3]; V e1 = sub(P[t[1]], P[t[0]]), e2 = sub(P[t[2]], P[t[0]]), h = cross(d, e2); float de = dot(e1, h); if (fabsf(de) < 1e-14f) continue;
      float f = 1/de; V s = sub(o, P[t[0]]); float u = f*dot(s, h); if (u < 0 || u > 1) continue; V c = cross(s, e1); float v = f*dot(d, c); if (v < 0 || u + v > 1) continue; float m = f*dot(e2, c); if (m > 1e-5f && m < en) en = m; } }
  return en;
}
static void *is(void *arg) { long w = (long)arg;
  for (int y = w; y < S; y += 8) for (int x = 0; x < S; x++) { int k = y*S + x; if (!dolu[k]) continue; float *c = &cik[k*8]; V p = {c[2], c[3], c[4]}, n = norm((V){c[5], c[6], c[7]});
    V t = norm(fabsf(n.y) < .9f ? cross(n, (V){0,1,0}) : cross(n, (V){1,0,0})), b = cross(n, t), o = {p.x+n.x*6e-4f, p.y+n.y*6e-4f, p.z+n.z*6e-4f}; float ya = 0, ge = 0; float don = fmodf((x*.7548777f + y*.5698403f), 1.f);
    for (int i = 0; i < R; i++) { float r = (i+.5f)/R, f = 6.2831853f*fmodf(i*.61803399f + don, 1.f), s = sqrtf(r), z = sqrtf(1-r); V d = {t.x*s*cosf(f)+b.x*s*sinf(f)+n.x*z, t.y*s*cosf(f)+b.y*s*sinf(f)+n.y*z, t.z*s*cosf(f)+b.z*s*sinf(f)+n.z*z};
      float m = isin(o, d, .16f); ya += fminf(1, m/.022f); ge += m/.16f; }
    c[0] = ya/R; c[1] = ge/R; } return 0; }
int main(int c, char **v) { FILE *f = fopen(v[1], "rb"); int h[2]; fread(h, 4, 2, f); nv = h[0]; nt = h[1]; S = atoi(v[3]); R = atoi(v[4]);
  P = malloc(nv*12L); N = malloc(nv*12L); U = malloc(nv*8L); I = malloc(nt*12L); fread(P, 12, nv, f); fread(N, 12, nv, f); fread(U, 8, nv, f); fread(I, 12, nt, f); fclose(f);
  sira = malloc(nt*4L); mrk = malloc(nt*12L); dg = malloc(sizeof(D)*nt*2L); for (int i = 0; i < nt; i++) { sira[i] = i; for (int k = 0; k < 3; k++) mrk[i*3+k] = ((float*)&P[I[i*3]])[k] + ((float*)&P[I[i*3+1]])[k] + ((float*)&P[I[i*3+2]])[k]; } kur(0, nt);
  cik = calloc((long)S*S*8, 4); dolu = calloc((long)S*S, 1);
  for (int i = 0; i < nt; i++) { unsigned *t = &I[i*3]; float a[3][2]; for (int k = 0; k < 3; k++) a[k][0] = U[t[k]*2]*S - .5f, a[k][1] = U[t[k]*2+1]*S - .5f;
    float al = (a[1][0]-a[0][0])*(a[2][1]-a[0][1]) - (a[2][0]-a[0][0])*(a[1][1]-a[0][1]); if (fabsf(al) < 1e-9f) continue;
    int x0 = fmaxf(0, floorf(fminf(a[0][0], fminf(a[1][0], a[2][0])))), x1 = fminf(S-1, ceilf(fmaxf(a[0][0], fmaxf(a[1][0], a[2][0])))), y0 = fmaxf(0, floorf(fminf(a[0][1], fminf(a[1][1], a[2][1])))), y1 = fminf(S-1, ceilf(fmaxf(a[0][1], fmaxf(a[1][1], a[2][1]))));
    for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) { float w1 = ((x-a[0][0])*(a[2][1]-a[0][1]) - (a[2][0]-a[0][0])*(y-a[0][1]))/al, w2 = ((a[1][0]-a[0][0])*(y-a[0][1]) - (x-a[0][0])*(a[1][1]-a[0][1]))/al, w0 = 1-w1-w2; if (w0 < -.02f || w1 < -.02f || w2 < -.02f) continue;
      float *o = &cik[((long)y*S+x)*8], W[3] = {w0, w1, w2}; memset(o, 0, 32); for (int k = 0; k < 3; k++) { V p = P[t[k]], n = N[t[k]]; o[2] += W[k]*p.x; o[3] += W[k]*p.y; o[4] += W[k]*p.z; o[5] += W[k]*n.x; o[6] += W[k]*n.y; o[7] += W[k]*n.z; } dolu[(long)y*S+x] = 1; } }
  pthread_t th[8]; for (long i = 0; i < 8; i++) pthread_create(&th[i], 0, is, (void*)i); for (int i = 0; i < 8; i++) pthread_join(th[i], 0);
  long dl = 0; for (long i = 0; i < (long)S*S; i++) dl += dolu[i]; printf("dolu %%%.1f\n", 100.*dl/S/S); f = fopen(v[2], "wb"); fwrite(cik, 32, (long)S*S, f); fclose(f); return 0; }

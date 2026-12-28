// Fast float maths for the engines, in place of newlib's, by the linker's --wrap (main/CMakeLists.txt).
//
// The engines call sinf, cosf, expf, fmodf, floorf and tanhf for every sample; newlib's are exact to the last bit and
// cost hundreds of cycles each on the ESP32-S3, which made every engine several times too slow for a block. These
// are good to about 1e-6 (relative, or absolute near zero), far below what a 16-bit codec plays, and hand anything
// unusual (very large arguments, infinities, NaN, negative bases) to newlib's own (__real_*). The page and the
// plug-ins are untouched: this is the board's build only, which is float, not bit-exact, to begin with.

#include <stdint.h>

float __real_sinf(float);
float __real_cosf(float);
float __real_tanf(float);
float __real_expf(float);
float __real_exp2f(float);
float __real_log2f(float);
float __real_logf(float);
float __real_powf(float, float);
float __real_tanhf(float);
float __real_fmodf(float, float);
float __real_floorf(float);
float __real_ceilf(float);

// Through a union, not memcpy: ESP-IDF builds with -fno-builtin-memcpy, which made each of these a call to ROM.
typedef union { float f; uint32_t u; } Pun;
static inline uint32_t bits(float x) { Pun p; p.f = x; return p.u; }
static inline float fromBits(uint32_t u) { Pun p; p.u = u; return p.f; }
static inline float fabs_(float x) { return fromBits(bits(x) & 0x7FFFFFFFu); }

#define PI_F 3.14159265358979f
#define HALF_PI_F 1.57079632679490f
#define TAU_HI 6.28318548202514648f        // 2π in float
#define TAU_LO (-1.7484556000744e-7f)      // 2π − TAU_HI
#define INV_TAU 0.159154943091895f
#define PI_HI 3.14159274101257324f
#define PI_LO (-8.7422780003720e-8f)
#define INV_PI 0.318309886183791f
#define LIMIT 100000.0f                    // past this, newlib's own reduction

static inline float roundNear(float x) { return (float)(int)(x + (x >= 0 ? 0.5f : -0.5f)); }

// sin on [−π/2, π/2]: the Taylor series to x¹¹ (error below 6e-8 there).
static inline float sinPoly(float x)
{
    const float z = x * x;
    return x * (1.0f + z * (-1.6666667e-1f + z * (8.3333333e-3f + z * (-1.9841270e-4f + z * (2.7557319e-6f + z * -2.5052108e-8f)))));
}

// x brought into [−π, π].
static inline float reduceTau(float x)
{
    const float k = roundNear(x * INV_TAU);
    return (x - k * TAU_HI) - k * TAU_LO;
}

float __wrap_sinf(float x)
{
    if (!(fabs_(x) < LIMIT)) return __real_sinf(x);
    float r = reduceTau(x);
    if (r > HALF_PI_F) r = PI_F - r;
    else if (r < -HALF_PI_F) r = -PI_F - r;
    return sinPoly(r);
}

float __wrap_cosf(float x)
{
    if (!(fabs_(x) < LIMIT)) return __real_cosf(x);
    return sinPoly(HALF_PI_F - fabs_(reduceTau(x)));
}

float __wrap_tanf(float x)
{
    if (!(fabs_(x) < LIMIT)) return __real_tanf(x);
    const float k = roundNear(x * INV_PI);
    const float r = (x - k * PI_HI) - k * PI_LO;   // [−π/2, π/2]
    const float c = sinPoly(HALF_PI_F - fabs_(r));
    if (c == 0.0f) return __real_tanf(x);
    return sinPoly(r) / c;
}

// 2^x for x in about [−126, 127]: 2^i from the exponent's bits, 2^f for f in [−½, ½] from a series to f⁶.
static inline float exp2Fast(float x)
{
    const float i = roundNear(x);
    const float f = (x - i) * 0.693147180559945f;  // ln 2 · f, in [−0.35, 0.35]
    const float p = 1.0f + f * (1.0f + f * (0.5f + f * (1.6666667e-1f + f * (4.1666667e-2f + f * (8.3333333e-3f + f * 1.3888889e-3f)))));
    return p * fromBits((uint32_t)((int)i + 127) << 23);
}

float __wrap_exp2f(float x)
{
    if (!(x > -125.0f && x < 127.0f)) return __real_exp2f(x);
    return exp2Fast(x);
}

float __wrap_expf(float x)
{
    if (!(x > -86.0f && x < 88.0f)) return __real_expf(x);
    return exp2Fast(x * 1.44269504088896f);
}

// log2 of a positive normal number: the exponent's bits, and 2/ln2 · atanh((m−1)/(m+1)) for m in [√½, √2].
static inline float log2Fast(float x)
{
    const uint32_t u = bits(x);
    int e = (int)(u >> 23) - 127;
    float m = fromBits((u & 0x007FFFFFu) | 0x3F800000u);
    if (m > 1.41421356f) { m *= 0.5f; ++e; }
    const float s = (m - 1.0f) / (m + 1.0f), z = s * s;
    const float a = s * (1.0f + z * (3.3333333e-1f + z * (2.0e-1f + z * (1.4285714e-1f + z * 1.1111111e-1f))));
    return (float)e + a * 2.88539008177793f;
}

static inline int positiveNormal(float x) { const uint32_t u = bits(x); return u >= 0x00800000u && u < 0x7F800000u; }

float __wrap_log2f(float x) { return positiveNormal(x) ? log2Fast(x) : __real_log2f(x); }
float __wrap_logf(float x) { return positiveNormal(x) ? log2Fast(x) * 0.693147180559945f : __real_logf(x); }

float __wrap_powf(float a, float b)
{
    if (b == 0.0f) return 1.0f;
    if (b == 1.0f) return a;
    // 2 to a whole power, exactly: the wavetable readers ask for it for every sample (mipFor)
    if (a == 2.0f && b > -126.5f && b < 127.5f && b == (float)(int)b) return fromBits((uint32_t)((int)b + 127) << 23);
    if (a == 0.0f && b > 0.0f) return 0.0f;
    if (!positiveNormal(a)) return __real_powf(a, b);
    const float t = b * log2Fast(a);
    if (!(t > -125.0f && t < 127.0f)) return __real_powf(a, b);
    return exp2Fast(t);
}

float __wrap_tanhf(float x)
{
    const float ax = fabs_(x);
    if (!(ax < 9.0f)) return ax >= 9.0f ? (x > 0 ? 1.0f : -1.0f) : __real_tanhf(x);  // NaN goes to newlib
    if (ax < 0.05f)
    {
        const float z = x * x;
        return x * (1.0f + z * (-3.3333333e-1f + z * (1.3333333e-1f + z * -5.3968254e-2f)));
    }
    const float e = exp2Fast(x * 2.88539008177793f);  // e^(2x)
    return (e - 1.0f) / (e + 1.0f);
}

#define INT_EXACT 8388608.0f  // 2²³: every float past it is a whole number

float __wrap_floorf(float x)
{
    if (!(fabs_(x) < INT_EXACT)) return __real_floorf(x);
    float f = (float)(int)x;
    if (f > x) f -= 1.0f;
    return f;
}

float __wrap_ceilf(float x)
{
    if (!(fabs_(x) < INT_EXACT)) return __real_ceilf(x);
    float f = (float)(int)x;
    if (f < x) f += 1.0f;
    return f;
}

float __wrap_fmodf(float x, float y)
{
    if (y == 0.0f || !(fabs_(x) < INT_EXACT) || !(fabs_(y) < INT_EXACT)) return __real_fmodf(x, y);
    const float q = x / y;
    if (!(fabs_(q) < INT_EXACT)) return __real_fmodf(x, y);
    const float r = x - (float)(int)q * y;  // C's fmod: the sign of x
    // a quotient that rounded up across a whole number leaves r just past y, or of the other sign: put it back
    if (x >= 0.0f) return r < 0.0f ? r + fabs_(y) : (r >= fabs_(y) ? r - fabs_(y) : r);
    return r > 0.0f ? r - fabs_(y) : (r <= -fabs_(y) ? r + fabs_(y) : r);
}

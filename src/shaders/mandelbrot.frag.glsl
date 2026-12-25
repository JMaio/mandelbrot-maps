// Adapted by Joao Maio/2019, based on work by inigo quilez - iq/2013
// License Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License.
//
// See here for more information on smooth iteration count:
// http://iquilezles.org/www/articles/mset_smooth/mset_smooth.htm
//
// Placeholders (__AA__ etc.) are substituted by newSmoothMandelbrotShader.ts

#define false 0
#define true 1

// render parameters
#define AA __AA__
#define MAXI __MAXI__
#define B __B__

// crosshair parameters
#define show_crosshair __SHOW_CROSSHAIR__
#define cross_stroke __CROSS_STROKE__
#define cross_radius __CROSS_RADIUS__

// https://webglfundamentals.org/webgl/lessons/webgl-precision-issues.html
// prefer high float precision (lower than this may break colours on mobile)
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif

uniform vec2 resolution;
uniform vec2  u_xy;
uniform float u_zoom;
uniform float u_theta;
uniform vec3  u_colour;

bool crosshair( float x, float y ) {
  float abs_x = abs(2.0*x - resolution.x);
  float abs_y = abs(2.0*y - resolution.y);

  return
  // crosshair in centre of screen
  (abs_x <= cross_stroke || abs_y <= cross_stroke) &&
  // crosshair size / "radius"
  (abs_x <= cross_radius && abs_y <= cross_radius);
}

float mandelbrot( in vec2 c ) {
    {
        float c2 = dot(c, c);
        // skip computation inside M1 - http://iquilezles.org/www/articles/mset_1bulb/mset1bulb.htm
        if( 256.0*c2*c2 - 96.0*c2 + 32.0*c.x - 3.0 < 0.0 ) return 0.0;
        // skip computation inside M2 - http://iquilezles.org/www/articles/mset_2bulb/mset2bulb.htm
        if( 16.0*(c2+2.0*c.x+1.0) - 1.0 < 0.0 ) return 0.0;
    }

    float l = 0.0;
    vec2 z  = vec2(0.0);
    for( int i=0; i<MAXI; i++ )
    {
        z = vec2( z.x*z.x - z.y*z.y, 2.0*z.x*z.y ) + c;
        if( dot(z,z)>(B*B) ) break;
        l += 1.0;
    }

    // maxed out iterations
    if( l>float(MAXI)-1.0 ) return 0.0;

    // optimized smooth iteration count
    l = l - log2(log2(dot(z,z))) + 4.0;

    return l;
}

void main() {
    vec3 col = vec3(0.0);

    #if AA>1
    for( int m=0; m<AA; m++ )
    for( int n=0; n<AA; n++ )
    {
        // centred sub-pixel offsets in [-0.5, 0.5)
        vec2 offset = (vec2(float(m), float(n)) + 0.5) / float(AA) - 0.5;
        vec2 p = (2.0*(gl_FragCoord.xy + offset) - resolution.xy)/resolution.y;
    #else
        vec2 p = (2.0*gl_FragCoord.xy - resolution.xy)/resolution.y;
    #endif

    float sinT = sin(u_theta);
    float cosT = cos(u_theta);

    vec2 xy = vec2( p.x*cosT - p.y*sinT, p.x*sinT + p.y*cosT );
    vec2 c = u_xy + xy/u_zoom;

    float l = mandelbrot(c);
    col += 0.5 + 0.5*cos( 3.0 + l*0.15 + u_colour);

    #if AA>1
    }
    col /= float(AA*AA);
    #endif

    #if show_crosshair
    if (crosshair(gl_FragCoord.x, gl_FragCoord.y)) {
        col = 1. - col;
    }
    #endif

    gl_FragColor = vec4( col, 1.0 );
}

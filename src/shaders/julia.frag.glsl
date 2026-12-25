// Placeholders (__AA__ etc.) are substituted by newSmoothJuliaShader.ts

#define AA __AA__
#define MAXI __MAXI__
#define B __B__

// https://webglfundamentals.org/webgl/lessons/webgl-precision-issues.html
// prefer high float precision (lower than this may break colours on mobile)
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif

uniform vec2 resolution;
uniform vec2  u_xy;
uniform vec2  u_c;
uniform float u_zoom;
uniform float u_theta;
uniform vec3  u_colour;

float julia( vec2 z, vec2 c ) {
  float l = 0.0;
  for( int i=0; i<MAXI; i++ )
  {
      z = vec2( z.x*z.x - z.y*z.y, 2.0*z.x*z.y ) + c;
      if( dot(z,z)>(B*B) ) break;
      l += 1.0;
  }

  // maxed out iterations
  if( l>float(MAXI)-1.0 ) return 0.0;

  // equivalent optimized smooth iteration count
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

  vec2 c = u_c;

  float sinT = sin(u_theta);
  float cosT = cos(u_theta);

  vec2 xy = vec2( p.x*cosT - p.y*sinT, p.x*sinT + p.y*cosT );
  vec2 z = u_xy + xy/u_zoom;

  float l = julia(z, c);
  col += 0.5 + 0.5*cos( 3.0 + l*0.15 + u_colour);

  #if AA>1
  }
  col /= float(AA*AA);
  #endif

  gl_FragColor = vec4( col, 1.0 );
}

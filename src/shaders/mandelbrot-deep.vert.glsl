precision highp float;

attribute vec2 position;

// [sin, cos] of angle phi
// uniform vec2 rotator;
uniform float u_theta;

uniform vec2 center;
uniform vec2 size;
varying vec2 delta;

uniform vec2 u_xy;
uniform float u_zoom;

void main() {
  vec2 sincosT = vec2(sin(u_theta), cos(u_theta));

  /*  window coordinates with new origin in complex space  */
  vec2 z = size * position;

  // delta is the array of pixels?
  delta = center + vec2(z.x * sincosT.y - z.y * sincosT.x, dot(z, sincosT));

  // delta = center + vec2(z.x * sincosT.y - z.y * sincosT.x, dot(z, sincosT));

  gl_Position = vec4(position, 0., 1.0);

}

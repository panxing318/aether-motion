// The body of each parametric surface receives angles u,v in [0,2π].
// Its derivatives become the tangent frame for view-dependent materials.
export const forms = [
  [
    'porcelain',
    'Porcelain',
    5,
    'A corrugated ceramic vessel opens at the lip and breathes along its profile.',
    `
 float h=v/TAU;
 float r=.17+.13*sin(5.*h+.1)+.12*h+.032*cos(16.*u+t+5.*h)*power;
 r+=.004*sin(88.*h*detail);
 return vec3(r*cos(u),.77*(h-.5),r*sin(u));`,
  ],
  [
    'nautilus',
    'Nautilus',
    1,
    'A logarithmic shell coils outward around a rising centerline.',
    `
 float f=u/TAU, a=2.65*u+t;
 float r=.035*exp(2.22*f);
 float s=r*.55*(1.+.046*sin(u*floor(102.*detail)+v));
 return vec3((r+s*cos(v))*cos(a),(r+s*cos(v))*sin(a),s*sin(v)+.26*f*power-.16);`,
  ],
  [
    'ribbon-drive',
    'Ribbon Drive',
    4,
    'A broad half-twist ribbon follows a single continuous edge.',
    `
 float w=(v/TAU-.5)*.32;
 float a=.5*u+t+.15*sin(3.*u)*power;
 float r=.31+w*cos(a);
 return vec3(r*cos(u),r*sin(u),w*sin(a)+.055*sin(3.*u+t)+.003*sin(16.*v*detail));`,
  ],
  [
    'heliotrope',
    'Heliotrope',
    3,
    'A many-lobed corolla opens and closes around a pleated central throat.',
    `
 float f=v/TAU, edge=cos(floor(9.*detail+2.)*u+2.*f+t);
 float r=.035+.345*f+.066*edge*f*f;
 float h=.11*sin(6.*f+t)*power+.075*edge*f-.1*f;
 return vec3(r*cos(u),r*sin(u),h);`,
  ],
  [
    'plasma-cell',
    'Plasma Cell',
    2,
    'A mercury membrane ripples under three intersecting standing waves.',
    `
 float a=v*.5;
 vec3 n=vec3(cos(u)*sin(a),sin(u)*sin(a),cos(a));
 vec3 q=n*detail;
 float r=.317+power*(.048*sin(7.*q.x+t)*cos(6.*q.z-t)+.03*cos(9.*q.y+2.*t));
 return n*r;`,
  ],
  [
    'flux-knot',
    'Flux Knot',
    0,
    'A polished cable follows a closed five-lobed knot through space.',
    `
 float a=2.*u,b=5.*u+t;
 vec3 n=vec3(cos(a),sin(a),0.);
 vec3 z=vec3(0.,0.,1.);
 vec3 axis=n*(.267+.095*cos(b))+.128*z*sin(b)*power;
 vec3 tangent=normalize(2.*(.267+.095*cos(b))*vec3(-n.y,n.x,0.)-.475*n*sin(b)+.64*z*cos(b)*power);
 vec3 binormal=normalize(cross(tangent,n));
 return axis+(.049+.004*sin(floor(12.*detail)*v+u*6.))*(cos(v)*binormal+sin(v)*cross(binormal,tangent));`,
  ],
  [
    'satellite',
    'Satellite',
    5,
    'A suspended gyroscope separates into independently precessing hoops.',
    `
 float k=min(6.,floor(u/TAU*7.));
 float a=(u/TAU*7.-k)*TAU;
 float r=.09+.049*k+.016*cos(v);
 vec3 p=vec3(r*cos(a),r*sin(a),.016*sin(v)*detail);
 p.xz=rot(t+.47*k)*p.xz;p.yz=rot(.38*k*power)*p.yz;
 return p;`,
  ],
  [
    'lotus-engine',
    'Lotus Engine',
    1,
    'A repeating fan of offset metallic petals folds into a turbine.',
    `
 float k=min(19.,floor(u/TAU*20.));
 float f=u/TAU*20.-k;
 float a=k*TAU/20.+t+.65*f*power+.14*sin(v)*sin(f*3.14159);
 float r=.064+f*.36;
 return vec3(r*cos(a),r*sin(a),.09*cos(v)*sin(f*3.14159)*detail+.08*cos(t+k*1.57)*f);`,
  ],
  [
    'hourglass',
    'Hourglass',
    2,
    'A ruled hyperboloid twists two flared rims around a narrow waist.',
    `
 float y=(v/TAU-.5)*.68;
 float a=u+y*2.5*sin(t);
 float waist=.066+.084*(1.+cos(t))*.5;
 float r=sqrt(waist*waist+y*y*.71)+.012*cos(floor(35.*detail)*u)*power;
 return vec3(r*cos(a),y,r*sin(a));`,
  ],
  [
    'field-scan',
    'Field Scan',
    3,
    'A sampled height field rolls over a suspended sheet of foil.',
    `
 float x=(u/TAU-.5)*.73,y=(v/TAU-.5)*.65;
 float z=.072*sin(13.*x+t+2.*cos(8.*y-t))*power+.04*sin(12.*y-t);
 z+=.003*cos(y*140.*detail);
 vec3 p=vec3(x,y,z);p.yz=rot(.46)*p.yz;p.xy=rot(-.32)*p.xy;
 return p;`,
  ],
] as const;

export function surfaceBody(id: string) {
  const row = forms.find((f) => f[0] === id)!;
  const bands = id === 'satellite' ? 7 : id === 'lotus-engine' ? 20 : 1;
  return {
    bands,
    vertex: `#version 300 es
 precision highp float;
 in vec2 uv;out vec3 N,P;out vec2 st;
 uniform vec2 resolution,mouse;
 uniform float phase,power,detail;
 const float TAU=6.28318530718;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 vec3 surface(float u,float v,float t){${row[4]}}
 void main(){
   st=uv;
   float u=TAU*uv.x,v=TAU*uv.y,t=phase;
   P=surface(u,v,t);
   float h=.00025;
   vec3 A=surface(u+h,v,t)-surface(u-h,v,t);
   vec3 B=surface(u,v+h,t)-surface(u,v-h,t);
   N=normalize(cross(A,B));
   mat2 pitch=rot(.24+.29*sin(t)+mouse.y*.7),yaw=rot(.42*cos(t)+mouse.x*.86);
   P.yz=pitch*P.yz;P.xz=yaw*P.xz;N.yz=pitch*N.yz;N.xz=yaw*N.xz;
   gl_Position=vec4(1.87*P.xy*min(resolution.x,resolution.y)/resolution,-P.z*.5,1.-P.z*.32);
 }`,
  };
}

export const material = `#version 300 es
precision highp float;
in vec3 N,P;in vec2 st;
uniform vec3 tint,accent;
uniform float phase;
out vec4 color;
float light(float a,float w){return exp(-abs(a)/w);}
void main(){
 vec3 V=normalize(vec3(0.,0.,3.)-P);
 vec3 n=normalize(N);if(dot(n,V)<0.)n=-n;
 vec3 R=reflect(-V,n);
 float edge=pow(1.-abs(dot(n,V)),2.4);
 float up=R.y+.32*R.x-.14*R.z;
 vec3 film=mix(tint,accent,.5+.5*cos(4.*R.x+phase+P.y*5.));
 vec3 col=film*(.06+.55*light(up-.3,.4)+.6*edge+.6*light(R.x+.9,.11));
 col+=vec3(1.,.97,.93)*(light(up-.62,.06)+.56*light(up+.41,.028)+.87*light(R.x-.63,.045));
 col+=accent*.46*max(0.,-R.y);
 col*=.52+.64*smoothstep(-.3,.3,P.z);
 color=vec4(col,1.);
}`;

// Full-frame fragment studies. The renderer compiles only the selected body.
export const light = [
  [
    'black-hole',
    'Photon Ring',
    1,
    'A hot accretion band bends into two images around a dark core.',
    `
 p=rot(.25)*p;
 float r=length(p);
 vec2 bend=p*(1.-.034/(r*r+.002));
 float angle=atan(bend.y,bend.x);
 float radial=length(bend*vec2(1.,6.));
 float dust=clouds(vec2(radial*18.*detail,cos(angle+t)*3.+radial*6.));
 float disc=exp(-abs(radial-.36)*8.)*(.16+1.6*dust*dust);
 float ring=exp(-abs(r-.167)*125.);
 return (A*(disc+ring)+B*(pow(disc,3.)+.08/(.1+abs(r-.17)*8.))*power+vec3(.8)*ring)*smoothstep(.145,.166,r);`,
  ],
  [
    'melt',
    'Petrol',
    4,
    'Thin bands of interference drift through a turbulent oil film.',
    `
 vec2 q=p*1.9*detail;
 float n=clouds(q+orbit);
 q+=power*vec2(n,clouds(q+n-orbit));
 float f=clouds(q*2.+orbit);
 vec3 col=mix(A,B,.5+.5*cos(17.*f+t));
 return col*(.26+.78*sin(9.*n+f)*sin(9.*n+f))+.32*pow(.5+.5*cos(96.*f),12.);`,
  ],
  [
    'auroral',
    'Boreal',
    0,
    'Layered curtains of polar light reflect along a broken horizon.',
    `
 float y=p.y+.19;
 float x=p.x+(y<0.?noise(vec2(y*160.,t))*.03:0.);
 vec3 c=vec3(.005,.018,.055)+.2*B*abs(y);
 for(int i=0;i<9;i++){
  float j=float(i);
  float h=.12+.055*sin(5.*x+t+j*.28)+.032*cos(12.*x-t)+.011*j;
  float v=abs(y)-h;
  c+=mix(A,B,.1*j)*(.13+.18*noise(vec2(x*115.*detail,j)))*exp(-abs(v)*(v<0.?62.:13./power));
 }
 return y<0.?c*.48:c+pow(hash(floor(gl_FragCoord.xy)),480.);`,
  ],
  [
    'halite',
    'Salt Flats',
    2,
    'Wind ripples a shallow mirror below a low sun and layered mountains.',
    `
 float y=p.y+.125;
 float x=p.x;
 float sun=.28*cos(t);
 float m=clouds(vec2(x*4.*detail,sin(t)*.25))*.22;
 float water=clouds(vec2(x*5.+t,y*135.));
 vec2 q=vec2(x-sun,abs(y)-.245);
 float r=length(q);
 vec3 c=mix(A,B,clamp(abs(y)*1.8,0.,1.))*.69;
 c+=vec3(.95,.8,.64)*(.012/(r+.015)+1.-smoothstep(.064,.068,r));
 if(abs(y)<m)c*=.16+.28*m;
 if(y<0.)c=c*(.25+.65*water)+A*pow(water,4.)*exp(-abs(q.x)*6.)*4.*power;
 return c;`,
  ],
  [
    'iris-lens',
    'Iris',
    3,
    'Radial fibers dilate around a pupil with floating lens highlights.',
    `
 float r=length(p),ang=atan(p.y,p.x);
 vec2 v=p/max(.001,r);
 float fibers=clouds(v*78.*detail+sin(ang*8.+t)+r*19.);
 float inner=.116+.028*sin(t)*power;
 float gate=smoothstep(inner,inner+.018,r)*(1.-smoothstep(.325,.395,r));
 vec3 c=mix(A,B,smoothstep(inner,.35,r))*gate*(.24+pow(fibers,3.)*3.9);
 c+=A*exp(-abs(r-inner)*120.);
 c+=.48*exp(-length((p-vec2(-.134,.16))*vec2(18.,36.)));
 return c;`,
  ],
  [
    'heat-haze',
    'Dune Sea',
    1,
    'Successive ridges of sand recede under a granular copper sky.',
    `
 vec3 c=B*(.66-p.y*.43);
 c+=vec3(.68,.54,.41)*(1.-smoothstep(.09,.094,length(p-vec2(.22,.18))));
 for(int i=0;i<9;i++){
  float j=float(i);
  float h=.05-.057*j+.081*sin(p.x*4.+j+t)*power+.031*cos(11.*p.x+j*2.-t);
  float v=h-p.y;
  if(v>0.)c=mix(B,A,.11*j)*(.3+.61*smoothstep(-.1,.15,sin(p.x*4.+j+t))) *(.7+.3*exp(-v*36.));
 }
 return c+(.06*detail)*hash(gl_FragCoord.xy);`,
  ],
  [
    'caustic',
    'Pool Light',
    2,
    'Moving cell boundaries focus light onto a tiled pool floor.',
    `
 vec2 uv=p*5.*detail;
 vec2 g=floor(uv),f=fract(uv);
 float lo=4.,hi=4.;
 for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
  vec2 k=vec2(x,y);
  vec2 b=k+.5+.37*sin(6.28*vec2(hash(k+g),hash(k+g+12.))+t)-f;
  float v=length(b);hi=min(hi,max(lo,v));lo=min(lo,v);
 }
 float d=hi-lo;
 vec3 c=mix(B*.34,A*.82,lo);
 return c+pow(1.-min(d,1.),19.)*A*.8*power+exp(-110.*d)*.55;`,
  ],
  [
    'eventide',
    'Eventide',
    4,
    'A striped sun sets into a mirrored perspective grid.',
    `
 float h=p.y+.125,r=length(vec2(p.x,h-.14-.075*sin(t)));
 vec3 c=mix(B*.11,A*.62,exp(-abs(h)*6.));
 if(h>0.&&r<.255&&fract(h*35.*detail)>.38-h)c=mix(A,vec3(1.,.81,.4),h*2.);
 if(h<0.){
  vec2 uv=vec2(p.x*2.5,1.)/max(.01,-h);uv.y+=phase*2./6.283185;
  vec2 f=abs(fract(uv)-.5);
  c=.07*B+A*(.19+exp(-min(f.x,f.y)*65.)*power)*smoothstep(.0,.13,-h);
 }
 return c;`,
  ],
  [
    'prism-glass',
    'Fluted Glass',
    3,
    'Fluted refraction fractures a bright disc into prismatic slivers.',
    `
 p=rot(.34)*p;
 float k=fract(p.x*21.*detail);
 p.x+=.055*power*sin(3.14159*(k-.5));
 float r=length(p-.17*orbit);
 vec3 c=mix(A,B,.5+.5*sin(9.*p.y+t));
 return c*(.095+.85*(1.-smoothstep(.27,.29,r))+.48*exp(-abs(r-.28)*12.))+.36*pow(k,8.);`,
  ],
  [
    'hyperspace',
    'Vanishing Point',
    2,
    'A camera flies between luminous dashes in a twisting cylindrical tunnel.',
    `
 float r=max(.003,length(p)),a=atan(p.y,p.x);
 float z=.37/r;
 float lane=floor((a+3.14159)*floor(90.*detail)/6.283185);
 float v=fract(z*1.5+phase/6.283185*(1.+floor(hash(vec2(lane,1.))*5.))+hash(vec2(lane,0.)));
 float line=step(.79,v)*pow(hash(vec2(lane,3.)),3.);
 return mix(A,B,cos(a+t)*.5+.5)*(.05+2.*line*power)*smoothstep(.05,.62,r)+A*.07*exp(-r*7.);`,
  ],
] as const;

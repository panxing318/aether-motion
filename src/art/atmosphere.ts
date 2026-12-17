export const plane = `#version 300 es
in vec2 uv;
void main(){gl_Position=vec4(uv*2.-1.,.99,1.);}`;

export const sky = `#version 300 es
precision highp float;
uniform vec2 resolution,mouse;
uniform float phase,power,detail;
uniform vec3 tint,accent;
uniform int mode;
out vec4 color;
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float clouds(vec2 p){
 float a=.5,r=0.;
 for(int i=0;i<6;i++){r+=a*noise(p);p=mat2(1.6,-1.24,1.24,1.6)*p+7.;a*=.52;}
 return r;
}
vec3 eclipse(vec2 p){
 p-=mouse*.045;
 float d=length(p),a=atan(p.y,p.x);
 vec2 r=p/max(.005,d);
 vec2 shift=vec2(sin(phase),cos(phase));
 float w=clouds(r*5.*detail+shift+d*5.);
 float grain=clouds(r*33.*detail+w*5.+shift);
 float surface=.286+.003*sin(phase);
 float h=abs(d-surface);
 float fire=max(.02,(w*.6+grain*.8-.32)*power);
 float star=pow(hash(floor(gl_FragCoord.xy)),390.)*.8;
 vec3 light=tint*(.075+1.17*exp(-h/(.15*fire))+.6*fire*exp(-h/.4));
 light+=accent*(.8+grain)*exp(-h/(.026*fire));
 light+=vec3(1.,.93,.84)*1.26*exp(-h/.0045);
 light+=vec3(.85,.68,.45)*.046*fire/max(.014,length(p-surface*shift));
 return d<surface ? vec3(.012,.008,.008)+.11*light*exp(-h/.006) : light+star*min(1.,h*6.);
}
vec3 ridge(vec2 p){
 vec2 shift=vec2(sin(phase),cos(phase));
 p+=mouse*.045;
 float dust=clouds(p*3.+shift);
 vec3 c=mix(vec3(.008,.013,.05),tint*.32,(.5+.5*sin(p.x*4.+phase))*dust);
 for(int i=0;i<6;i++){
   float k=float(i);
   float h=p.y+(.036+.092*k)-.28;
   float u=p.x*3.4+phase+.72*k;
   float y=h+(.15*sin(u)+.074*cos(1.73*u-2.*phase)+.035*cos(u*3.2))*power;
   y+=.09*(noise(vec2(p.x*4.+k,shift.y+3.))-0.5);
   float thread=pow(.52+.48*sin(800.*detail*y+2.*dust),6.);
   float fog=exp(-abs(y)*9.);
   vec3 light=mix(tint,accent,.5+.5*cos(k*.83+u));
   c+=light*fog*.16;
   if(y<0.)c=mix(c,light*(.16+.64*thread+.65*exp(y*85.))*exp(y*16.),.87);
   c+=light*exp(-abs(y)*230.)*.66;
 }
 return c+.18*tint*dust*dust;
}
void main(){
 vec2 p=(gl_FragCoord.xy-resolution*.5)/min(resolution.x,resolution.y);
 vec3 c;
 if(mode==3)c=eclipse(p);
 else if(mode==4)c=ridge(p);
 else{
  vec2 a=p-vec2(.0,.06);
  float haze=exp(-dot(a,a)*3.6);
  c=mix(vec3(.021,.022,.032),vec3(.093,.093,.13)+tint*.075,haze);
  c+=.08*accent*exp(-length((p+vec2(.0,.39))*vec2(1.5,9.)));
  c*=1.-.8*exp(-length((p+vec2(0.,.397))*vec2(4.,48.)));
 }
 color=vec4(c+.024*(hash(gl_FragCoord.xy)-.5),1.);
}`;

export function atmosphere(body: string) {
  return (
    sky.slice(0, sky.indexOf('vec3 eclipse')) +
    `
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 vec3 paint(vec2 p){
   vec3 A=tint,B=accent;
   float t=phase;
   vec2 orbit=vec2(cos(t),sin(t));
   ${body}
 }
 void main(){
   vec2 p=(gl_FragCoord.xy-resolution*.5)/min(resolution.x,resolution.y);
   vec3 c=paint(p-mouse*.05);
   color=vec4(c+.023*(hash(gl_FragCoord.xy)-.5),1.);
 }`
  );
}

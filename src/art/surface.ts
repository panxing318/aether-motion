// Parametric surfaces share a periodic UV grid. The vertex shader computes a
// moving local frame and the fragment shader samples procedural studio lights.
export const vertex = `#version 300 es
precision highp float;
in vec2 uv;
uniform vec2 resolution,mouse;
uniform float phase,power,detail;
uniform highp int mode;
out vec3 point,norm;
out vec2 coord;
const float TAU=6.28318530718;
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 form(vec2 q){
 float u=q.x*TAU,v=q.y*TAU;
 float t=phase;
 vec3 p;
 if(mode==1){
   // Swept, twisted pleats with a breathing clover-shaped spine.
   float bend=3.*u+t;
   float k=sin(2.*u-t)*.5;
   float a=2.*u+.54*sin(bend)+.54*sin(t);
   float pleat=sin(floor(70.*detail+.5)*u+2.*v+t);
   vec2 section=spin(a)*vec2(.315*cos(v),.138*sin(v))*(1.+.14*cos(bend)+.048*pleat);
   float radius=.51+.083*cos(bend)*power+section.x;
   p=vec3(radius*cos(u),radius*sin(u),section.y+.24*sin(bend)*power+.08*k);
   p.yz=spin(.52+.25*sin(t)+.42*mouse.y)*p.yz;
   p.xz=spin(.32*cos(t)+.52*mouse.x)*p.xz;
   p.xy=spin(-.4+.28*sin(t))*p.xy;
 }else{
   // A procession of long beveled slats, each with its own phase.
   float ix=floor(q.x);
   float f=ix/63.-.5;
   float theta=fract(q.x)*TAU;
   float len=.42+.14*cos(f*6.28);
   vec2 cap=vec2(cos(v),sin(v));
   cap=sign(cap)*pow(abs(cap),vec2(.15));
   vec3 blade=vec3(.010*cos(theta),len*cap.x,.085*cap.y+.008*sin(theta));
   blade.yz=spin(7.*f*detail+t+power*sin(f*6.+t))*blade.yz;
   p=blade+vec3(f*1.34,.13*sin(6.*f+t),0.);
   p.xz=spin(-.41+mouse.x*.65)*p.xz;
   p.yz=spin(.4+mouse.y*.5)*p.yz;
   p.xy=spin(.44)*p.xy;
 }
 return p;
}
void main(){
 coord=uv;

 point=form(uv);
 vec2 e=vec2(.00005,0.);
 norm=normalize(cross(form(uv+e.xy)-form(uv-e.xy),form(uv+e.yx)-form(uv-e.yx)));
 vec2 ratio=min(resolution.x,resolution.y)/resolution;
 gl_Position=vec4(point.xy*ratio*(mode==1?vec2(1.04,.89)/(1.+.08*max(0.,power-1.)):vec2(1.04)),-point.z*.24,1.-point.z*.21);
}`;

export const fragment = `#version 300 es
precision highp float;
in vec3 point,norm;
in vec2 coord;
uniform vec2 resolution,mouse;
uniform float phase,power,detail;
uniform vec3 tint,accent;
uniform highp int mode;
out vec4 color;
float strip(float x,float w){return exp(-abs(x)/w);}
vec3 lights(vec3 r){
 float a=r.y+.25*r.x-.24*r.z;
 float b=r.x-.32*r.z;
 return vec3(.035,.043,.076)+
 vec3(.66,.8,1.)*(.68*strip(a-.28,.27)+1.55*strip(a-.38,.026)+.67*strip(b+.85,.07))+
 vec3(1.,.85,.76)*(.82*strip(a+.6,.095)+1.4*strip(b-.77,.042))+
 vec3(.68,.72,1.)*strip(b+.45,.17)*.46;
}
void main(){
 vec3 n=normalize(norm);
 vec3 eye=normalize(vec3(0.,0.,4.)-point);
 if(dot(n,eye)<0.)n=-n;
 vec3 r=reflect(-eye,n);
 float facing=max(0.,dot(n,eye));
 float rim=pow(1.-facing,3.);
 float f=coord.x*6.283185+sin(coord.y*6.283185);
 vec3 film=.51+.49*cos(vec3(0.,2.11,4.22)+4.7*facing+2.8*sin(f+phase)+2.*r.z);
 vec3 base=mix(tint,accent,.5+.5*sin(3.*f-phase));
 vec3 l=lights(r);
 vec3 c;
 if(mode==1){
   vec3 coat=mix(base,film,.56);
   coat.g*=.80;
   float occlusion=smoothstep(-.85,.55,point.z)*.65+.35;
   c=occlusion*(l*(.28+coat)+coat*(.2+.49*rim)+vec3(.65,.85,1.)*.32*rim);
   c+=.14*vec3(.6,.79,1.)*strip(r.x+.8,.32);
 }else{
   c=base*(.32+.68*abs(n.y))+.48*l+rim*accent;
   c*=.61+.5*smoothstep(-.35,.3,point.z);
 }
 color=vec4(c,1.);
}`;

// Temas gölgesi: aracın altında ve tekerlerin dibinde, güneşten bağımsız yumuşak karartı. Güneş gölgesi yana düşer; akşam, gölgede ve
// kapalı havada aracın altı aydınlık kalır, araç uçuyormuş gibi durur. Ölçüler gövdeden türer, doku yoktur.
import * as THREE from 'three';

const TASMA=.5; // gövdenin dışına en çok bu kadar taşar (m)
/** karartının söndüğü uzaklık (m); park edenlerin sade gövdeye geçtiği sınırla birlikte değişir */
const uUz={value:85};
export const temasUzak=m=>{uUz.value=Math.min(m,110)};

const g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1, 1,0,-1, 1,0,1, -1,0,1],3));g.setIndex([0,2,1,0,3,2]);

const M=new Map();
/** o: {x0,x1: arka ve ön uç, w: yarı genişlik, fa,ra: dingiller, tr: tekerin ortadan uzaklığı, tw: teker genişliği} */
export function temasMat(o){const k=[o.x0,o.x1,o.w,o.fa,o.ra,o.tr,o.tw].join();if(M.has(k))return M.get(k);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uUz,uK:{value:new THREE.Vector4((o.x0+o.x1)/2,(o.x1-o.x0)/2,o.w,TASMA)},uT:{value:new THREE.Vector4(o.fa,o.ra,o.tr,o.tw/2)}},
    // alfa kanalı bulanıklık ve yansıma işaretidir (post.js, isik.js): dokunulmaz
    blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
    // Yerden 4 cm yukarıdadır (garajın betonu araziden 5 cm yüksek) ve köşeleri bakış doğrultusunda 10 cm öne çekilir: ekrandaki yeri değişmez, pürüzlü zemine gömülmez. Örgünün y ölçeği karartının gücüdür
    vertexShader:`uniform vec4 uK;uniform float uUz;varying vec2 q;varying float k;
      void main(){q=vec2(uK.x,0.)+position.xz*(uK.yz+uK.w);mat4 m=modelMatrix;
        #ifdef USE_INSTANCING
        m=m*instanceMatrix;
        #endif
        vec4 p=viewMatrix*m*vec4(q.x,.04,q.y,1.);float L=length(p.xyz);k=length(m[1].xyz)*(1.-smoothstep(uUz*.7,uUz,L));p.xyz*=1.-min(.10/L,.5);gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform vec4 uK,uT;varying vec2 q;varying float k;
      float kutu(vec2 p,vec2 h,float r){vec2 d=abs(p)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
      void main(){float a=1.-smoothstep(-.45,uK.w,kutu(q-vec2(uK.x,0.),uK.yz,.5));
        float t=min(kutu(vec2(q.x-uT.x,abs(q.y)-uT.z),vec2(.12,uT.w),.05),kutu(vec2(q.x-uT.y,abs(q.y)-uT.z),vec2(.12,uT.w),.05));t=1.-smoothstep(-.02,.30,t);
        gl_FragColor=vec4(0.,0.,0.,(1.-(1.-.86*a)*(1.-.60*t*t))*min(k,1.));}`});
  M.set(k,m);return m}

const olcu=D=>({x0:D.rear,x1:D.front,w:Math.max(...D.W.map(q=>q[1])),fa:D.fa,ra:D.ra,tr:D.track,tw:D.tw});
export const govdeTemas=D=>temasMat(olcu(D));
/** tek araç için */
export function temasKur(D){const m=new THREE.Mesh(g,govdeTemas(D));m.frustumCulled=false;return m}
/** araç havadayken karartı yerde kalır, yükseldikçe söner. h: yerden yükseklik (m) */
export function temasHava(m,h){m.position.y=-h;m.scale.y=Math.max(.001,1-h/1.4)}
/** başka bir çoklu örgünün yerlerini paylaşan karartı; sayısını sahibi verir */
export function temasCok(scene,mat,asil){const m=new THREE.InstancedMesh(g,mat,1);m.instanceMatrix=asil.instanceMatrix;m.frustumCulled=false;m.count=0;m.visible=false;scene.add(m);return m}

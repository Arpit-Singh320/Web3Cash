"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion } from "motion/react";
import ClickSpark from "@/components/ClickSpark";
import RotatingText from "@/components/RotatingText";
import DecryptedText from "@/components/DecryptedText";

const LIVE_STATS = [
  { value: "$2.4M+", label: "Cashback Paid" },
  { value: "38K+", label: "Active Earners" },
  { value: "240+", label: "Projects Listed" },
  { value: "$18", label: "Avg per User" },
];

export function Web3CashHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0.5, y: 0.5 });

  useEffect(() => {
    if (!canvasRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));

    const fov = camera.fov * (Math.PI / 180);
    const h = camera.position.z * Math.tan(fov / 2) * 2;
    const w = h * camera.aspect;

    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vec4 mp = modelMatrix * vec4(position, 1.0);
        vec4 vp = viewMatrix * mp;
        gl_Position = projectionMatrix * vp;
        vUv = uv;
      }
    `;

    const fragmentShader = `
      varying vec2 vUv;
      uniform vec2 uRes;
      uniform float uTime;
      uniform vec2 uMouse;

      vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
      vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
      float snoise(vec3 v){
        const vec2 C=vec2(1.0/6.0,1.0/3.0);
        const vec4 D=vec4(0.0,0.5,1.0,2.0);
        vec3 i=floor(v+dot(v,C.yyy));
        vec3 x0=v-i+dot(i,C.xxx);
        vec3 g=step(x0.yzx,x0.xyz);
        vec3 l=1.0-g;
        vec3 i1=min(g.xyz,l.zxy);
        vec3 i2=max(g.xyz,l.zxy);
        vec3 x1=x0-i1+1.0*C.xxx;
        vec3 x2=x0-i2+2.0*C.xxx;
        vec3 x3=x0-1.0+3.0*C.xxx;
        i=mod(i,289.0);
        vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
        float n_=1.0/7.0;
        vec3 ns=n_*D.wyz-D.xzx;
        vec4 j=p-49.0*floor(p*ns.z*ns.z);
        vec4 x_=floor(j*ns.z);
        vec4 y_=floor(j-7.0*x_);
        vec4 x=x_*ns.x+ns.yyyy;
        vec4 y=y_*ns.x+ns.yyyy;
        vec4 h=1.0-abs(x)-abs(y);
        vec4 b0=vec4(x.xy,y.xy);
        vec4 b1=vec4(x.zw,y.zw);
        vec4 s0=floor(b0)*2.0+1.0;
        vec4 s1=floor(b1)*2.0+1.0;
        vec4 sh=-step(h,vec4(0.0));
        vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
        vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
        vec3 p0=vec3(a0.xy,h.x);
        vec3 p1=vec3(a0.zw,h.y);
        vec3 p2=vec3(a1.xy,h.z);
        vec3 p3=vec3(a1.zw,h.w);
        vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
        p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
        vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
        m=m*m;
        return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
      }

      void main(){
        vec2 uv=vUv;
        vec2 mouseInfluence=uv-uMouse;
        float mouseDist=length(mouseInfluence);
        float mouseEffect=smoothstep(0.6,0.0,mouseDist)*0.25;

        float n1=snoise(vec3(uv*2.5+mouseInfluence*0.1,uTime*0.08));
        float n2=snoise(vec3(uv*4.0-mouseInfluence*0.12,uTime*0.06));
        float n3=snoise(vec3(uv*1.8+mouseInfluence*0.05,uTime*0.10));
        float noise=n1*0.5+n2*0.3+n3*0.2;

        float wave=sin(noise*6.0+uTime*0.4+mouseEffect*4.0)*0.5+0.5;
        float radial=length(uv-0.5)*2.0;

        // Black & Red color scheme
        float red=0.05+wave*0.55*(1.0-radial*0.5)+mouseEffect*0.3;
        float green=0.0+wave*0.02;
        float blue=0.0+wave*0.03;

        // Add subtle dark purple tinge at edges
        red=mix(red,0.02,radial*0.4);

        gl_FragColor=vec4(red,green,blue,1.0);
      }
    `;

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      },
    });

    const geometry = new THREE.PlaneGeometry(1, 1);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(w, h, 1);
    scene.add(mesh);

    const clock = new THREE.Clock();
    let animId: number;
    const animate = () => {
      material.uniforms.uTime.value = clock.getElapsedTime();
      material.uniforms.uMouse.value.x = mousePosition.x;
      material.uniforms.uMouse.value.y = mousePosition.y;
      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      const nw = window.innerWidth, nh = window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
      const fv = camera.fov * (Math.PI / 180);
      const hh = camera.position.z * Math.tan(fv / 2) * 2;
      const ww = hh * camera.aspect;
      mesh.scale.set(ww, hh, 1);
      material.uniforms.uRes.value.set(nw, nh);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [mousePosition]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: (e.clientX - rect.left) / rect.width,
      y: 1.0 - (e.clientY - rect.top) / rect.height,
    });
  };

  return (
    <section
      className="relative w-full min-h-screen overflow-hidden bg-[#050507]"
      onMouseMove={handleMouseMove}
      id="hero"
    >
      {/* WebGL Background */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-0" />

      {/* Dark overlay for readability */}
      <div className="absolute inset-0 z-1" style={{ background: "linear-gradient(180deg, rgba(5,5,7,0.55) 0%, rgba(5,5,7,0.35) 40%, rgba(5,5,7,0.75) 80%, rgba(5,5,7,1) 100%)" }} />

      {/* Content */}
      <ClickSpark sparkColor="#DC2626" sparkSize={14} sparkRadius={22} sparkCount={10}>
        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center pt-24 pb-16">
          {/* Live badge */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex items-center gap-2 mb-8 px-4 py-1.5 rounded-full glass-red border border-[#DC2626]/30"
          >
            <span className="w-2 h-2 rounded-full bg-[#DC2626] pulse-dot" />
            <span className="text-xs font-medium text-[#EF4444]">Live on Ethereum · BNB Chain · Polygon</span>
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-[0.95] tracking-tight max-w-5xl mx-auto mb-6"
            style={{ fontFamily: "'Quadrillion', sans-serif" }}
          >
            <span className="text-white">Earn Real Cash</span>
            <br />
            <span className="gradient-red-white text-glow-red">From Web3.</span>
          </motion.h1>

          {/* Decrypted subtitle */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="text-lg sm:text-xl md:text-2xl text-zinc-400 max-w-xl mx-auto mb-4 font-light"
          >
            <DecryptedText
              text="Complete quests. Get paid in USDC."
              animateOn="view"
              speed={60}
              sequential
              revealDirection="center"
              className="text-zinc-400"
              encryptedClassName="text-[#DC2626]/60"
            />
          </motion.div>

          {/* Rotating value props */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.9 }}
            className="flex items-center gap-2 text-zinc-500 text-sm mb-12"
          >
            <span>The performance network for</span>
            <RotatingText
              texts={["dApp installs", "DeFi protocols", "NFT projects", "GameFi launches", "Web3 startups"]}
              mainClassName="text-[#EF4444] font-semibold inline-flex items-center"
              rotationInterval={2500}
              staggerDuration={0.02}
              transition={{ type: "spring", damping: 20, stiffness: 400 }}
            />
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.1 }}
            className="flex flex-col sm:flex-row gap-4 items-center justify-center"
          >
            <a
              href="#quests"
              id="get-started"
              className="px-8 py-4 rounded-xl bg-[#DC2626] hover:bg-[#EF4444] text-white font-bold text-base transition-all duration-200 glow-red hover:glow-red-strong hover:scale-105 active:scale-95"
            >
              Start Earning → Free
            </a>
            <a
              href="#launch"
              className="px-8 py-4 rounded-xl glass border border-white/12 text-white font-medium text-base transition-all duration-200 hover:border-[#DC2626]/50 hover:bg-white/5"
            >
              List Your Project
            </a>
          </motion.div>

          {/* Trust line */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
            className="text-xs text-zinc-600 mt-5"
          >
            No subscriptions · Withdraw anytime · 10% referral bonus lifetime
          </motion.p>

          {/* Live Stats */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.6 }}
            className="mt-20 grid grid-cols-2 sm:grid-cols-4 gap-px rounded-2xl overflow-hidden border border-white/8"
            style={{ background: "rgba(14,14,18,0.7)", backdropFilter: "blur(16px)" }}
          >
            {LIVE_STATS.map((stat, i) => (
              <div key={i} className="flex flex-col items-center py-6 px-8 border-r border-white/6 last:border-r-0">
                <span className="text-2xl sm:text-3xl font-black text-white mb-1" style={{ fontFamily: "'Quadrillion', sans-serif" }}>
                  {stat.value}
                </span>
                <span className="text-xs text-zinc-500 font-medium uppercase tracking-wide">{stat.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </ClickSpark>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-zinc-600 uppercase tracking-widest">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="w-px h-8 bg-gradient-to-b from-[#DC2626]/60 to-transparent"
        />
      </motion.div>
    </section>
  );
}

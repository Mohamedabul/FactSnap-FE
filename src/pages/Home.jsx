import React, { useEffect, useRef, useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// NOTE: SplitText is a GSAP bonus plugin. We load it dynamically if available.
// If not, we fall back to a tiny custom splitter so this page still works.

gsap.registerPlugin(ScrollTrigger)

function useSplitWords(target) {
  useEffect(() => {
    let cleanup = () => {}

    const run = async () => {
      try {
        const mod = await import('gsap/SplitText')
        const SplitText = mod.SplitText || mod.default
        // @ts-ignore
        const split = new SplitText(target.current, { type: 'words' })
        gsap.from(split.words, {
          opacity: 0,
          y: 30,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.06,
        })
        cleanup = () => split.revert()
      } catch (e) {
        // Fallback: minimal splitter
        const el = target.current
        if (!el) return
        const words = el.textContent?.split(' ') || []
        el.innerHTML = words.map(w => `<span class="inline-block will-change-transform">${w}</span>`).join(' ')
        gsap.from(el.querySelectorAll('span'), {
          opacity: 0,
          y: 30,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.06,
        })
      }
    }

    run()
    return () => cleanup()
  }, [target])
}

export default function Home() {
  const containerRef = useRef(null)
  const heroRef = useRef(null)
  const titleRef = useRef(null)
  const particlesRef = useRef(null)
  const featuresRef = useRef(null)
  const featuresParticlesRef = useRef(null)
  const stepsRef = useRef(null)
  const stepsParticlesRef = useRef(null)
  const footerRef = useRef(null)

  // Title motion disabled per request

useLayoutEffect(() => {
    // Scope all animations to this component and make StrictMode-safe
    const ctx = gsap.context(() => {
      // Hero background parallax/pulse
      const tlHero = gsap.timeline({ defaults: { ease: 'power2.out' } })
      tlHero.from('.hero-cta', { opacity: 0, y: 24, duration: 0.8, delay: 0.2, stagger: 0.1 })


      // Parallax on gradient glows
      gsap.to('.glow1', {
        yPercent: -8,
        scrollTrigger: { trigger: heroRef.current, start: 'top top', scrub: true }
      })
      gsap.to('.glow2', {
        yPercent: 8,
        scrollTrigger: { trigger: heroRef.current, start: 'top top', scrub: true }
      })

      // Floating neon particles
      const nodes = Array.from(particlesRef.current?.querySelectorAll('.p') || [])
      nodes.forEach((n, i) => {
        const x = gsap.utils.random(-40, 40)
        const y = gsap.utils.random(-30, 30)
        const d = gsap.utils.random(4, 8)
        gsap.to(n, {
          x, y, opacity: gsap.utils.random(0.4, 0.9),
          duration: d, yoyo: true, repeat: -1, ease: 'sine.inOut',
          delay: i * 0.2,
        })
      })

      // Local particles for features section
      const fNodes = Array.from(featuresParticlesRef.current?.querySelectorAll('.pf') || [])
      fNodes.forEach((n, i) => {
        gsap.to(n, {
          x: gsap.utils.random(-40, 40),
          y: gsap.utils.random(-30, 30),
          opacity: gsap.utils.random(0.2, 0.5),
          duration: gsap.utils.random(5, 9),
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
          delay: i * 0.25,
        })
      })

      // Features cards reveal — prevent hidden state before scroll in dev
      gsap.from(featuresRef.current?.querySelectorAll('.feature-card'), {
        opacity: 0, y: 60, duration: 0.8, ease: 'power3.out', stagger: 0.12,
        immediateRender: false,
        scrollTrigger: {
          trigger: featuresRef.current,
          start: 'top 80%'
        }
      })

      // Local particles for steps section
      const sNodes = Array.from(stepsParticlesRef.current?.querySelectorAll('.ps') || [])
      sNodes.forEach((n, i) => {
        gsap.to(n, {
          x: gsap.utils.random(-30, 30),
          y: gsap.utils.random(-20, 20),
          opacity: gsap.utils.random(0.2, 0.5),
          duration: gsap.utils.random(5, 10),
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
          delay: i * 0.2,
        })
      })

      // Steps (timeline) slide-in
      gsap.from(stepsRef.current?.querySelectorAll('.step'), {
        opacity: 0, y: 40, duration: 0.8, ease: 'power3.out', stagger: 0.15,
        immediateRender: false,
        scrollTrigger: {
          trigger: stepsRef.current,
          start: 'top 85%'
        }
      })

      // Animate underlines
      gsap.from('.title-underline', {
        width: 0,
        duration: 0.8,
        ease: 'power3.out',
        immediateRender: false,
        scrollTrigger: { trigger: featuresRef.current, start: 'top 85%' }
      })

      // Footer CTA lift
      gsap.from(footerRef.current, {
        opacity: 0, y: 40, duration: 0.9, ease: 'power3.out',
        immediateRender: false,
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top 90%'
        }
      })

      // Hover float for feature cards via GSAP
      const cards = gsap.utils.toArray('.feature-card')
      const onEnter = (c) => gsap.to(c, { y: -6, scale: 1.02, duration: 0.3, ease: 'power3.out', boxShadow: '0 10px 30px rgba(255,0,51,0.25)' })
      const onLeave = (c) => gsap.to(c, { y: 0, scale: 1, duration: 0.4, ease: 'power3.out', boxShadow: '0 0 0 rgba(0,0,0,0)' })
      const handlerMap = new Map()
      cards.forEach((c) => {
        const enter = () => onEnter(c)
        const leave = () => onLeave(c)
        handlerMap.set(c, { enter, leave })
        c.addEventListener('mouseenter', enter)
        c.addEventListener('mouseleave', leave)
      })

      // Refresh after creating all triggers
      ScrollTrigger.refresh()

      // Cleanup listeners when unmounting
      return () => {
        cards.forEach((c) => {
          const h = handlerMap.get(c)
          if (h) {
            c.removeEventListener('mouseenter', h.enter)
            c.removeEventListener('mouseleave', h.leave)
          }
        })
      }
    }, containerRef)

    return () => ctx.revert()
  }, [])

  // Hover glow loop for CTA buttons & parallax follow
  useEffect(() => {
    const btns = gsap.utils.toArray('.glow-btn')
    btns.forEach((b) => {
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 })
      tl.to(b, { boxShadow: '0 0 20px rgba(255,0,51,0.6), 0 0 40px rgba(255,0,51,0.3)', duration: 0.8 })
        .to(b, { boxShadow: '0 0 0 rgba(0,0,0,0)', duration: 0.8 })
    })

    // mouse parallax on hero
    const el = heroRef.current
    if (!el) return
    const move = (e) => {
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = (e.clientX - cx) / rect.width
      const dy = (e.clientY - cy) / rect.height
      gsap.to('.glow1', { x: -dx * 60, y: -dy * 40, duration: 0.6, ease: 'power2.out' })
      gsap.to('.glow2', { x: dx * 60, y: dy * 40, duration: 0.6, ease: 'power2.out' })
    }
    el.addEventListener('mousemove', move)
    return () => el.removeEventListener('mousemove', move)
  }, [])

  return (
    <main ref={containerRef} className="relative text-white">
      {/* Subtle black gradients top/bottom for readability */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 to-transparent z-0" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 to-transparent z-0" aria-hidden />
      {/* 1️⃣ Hero Section */}
      <section ref={heroRef} className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Animated gradient + glow */}
        <div className="absolute inset-0" aria-hidden>
          <div className="glow1 absolute -top-40 -left-40 w-[60vw] h-[60vw] rounded-full bg-[#FF0033] opacity-[0.16] blur-[120px]" />
          <div className="glow2 absolute -bottom-48 -right-48 w-[50vw] h-[50vw] rounded-full bg-[#FF0033] opacity-[0.12] blur-[120px]" />
        </div>

        {/* Red particles */}
        <div ref={particlesRef} className="pointer-events-none absolute inset-0" aria-hidden>
          {[...Array(12)].map((_, i) => (
            <span key={i} className="p absolute w-2 h-2 rounded-full" style={{
              left: `${gsap.utils.random(10, 90)}%`,
              top: `${gsap.utils.random(10, 90)}%`,
              background: '#FF0033', opacity: 0.5
            }} />
          ))}
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 md:px-10 grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-7">
            <h1 className="font-montserrat font-extrabold uppercase tracking-[0.08em] whitespace-nowrap text-gradient-red drop-shadow-[0_0_22px_rgba(255,0,51,0.35)]" style={{
              fontSize: 'clamp(40px, 8.2vw, 120px)',
              lineHeight: 1.05,
            }}>
              FACT SNAP - V
            </h1>
            <p className="mt-3 text-lg text-[#B3B3B3]">Uncover, summarize, and simplify information — instantly.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/upload" className="glow-ring px-7 py-3 rounded-2xl bg-[hsl(0,84%,60%)] text-white font-medium">
                Get Started
              </Link>
              <Link to="/text" className="glow-ring px-7 py-3 rounded-2xl border border-[hsl(0,84%,60%)] text-white/90">
                Try Text Mode
              </Link>
            </div>
          </div>

          {/* About the Project (replaces terminal preview) */}
          {/* <div className="md:col-span-5">
            <div className="bg-black/40 border border-[#FF0033]/30 rounded-xl p-6 shadow-[0_0_24px_rgba(255,0,51,0.2)]">
              <h3 className="text-xl font-semibold mb-3">What is FactSnap‑V?</h3>
              <p className="text-[#B3B3B3] text-sm">FactSnap‑V is a cinematic AI toolkit that analyzes speech and video for emotions, detects bias, and optionally verifies factual claims. Built for creators, journalists, and teams who need quick, visual insights.</p>
              <ul className="mt-4 space-y-2 text-sm text-[#E5E5E5]">
                <li className="flex items-start gap-2"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="#FF0033" strokeWidth="2"/><path d="M8 12h8" stroke="#FF0033" strokeWidth="2"/></svg><span>Emotion intelligence with confidence scores.</span></li>
                <li className="flex items-start gap-2"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 12l4 4L19 6" stroke="#FF0033" strokeWidth="2"/></svg><span>Bias and safety checks for inclusive content.</span></li>
                <li className="flex items-start gap-2"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="6" stroke="#FF0033" strokeWidth="2"/><path d="M20 20l-3-3" stroke="#FF0033" strokeWidth="2"/></svg><span>Optional fact verification using LangGraph workflows.</span></li>
              </ul>
              <div className="mt-4 text-xs text-[#B3B3B3]">Tech: React + Vite • GSAP animations • Tailwind CSS • Python backend</div>
            </div>
          </div> */}
        </div>
      </section>

      {/* New: About the Project Grid */}
      <section className="mx-auto w-full px-6 md:px-10 py-16">
        <div className="mb-6">
          <h2 className="text-3xl md:text-4xl font-bold font-montserrat">About FactSnap‑V</h2>
          <div className="title-underline w-24 h-1 mt-3 bg-[hsl(0,84%,60%)] shadow-[0_0_12px_rgba(255,0,51,0.6)]" />
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="card-gradient hover-lift"><div className="card-inner p-6 rounded-xl">
            <h3 className="font-semibold font-montserrat">What is it?</h3>
            <p className="text-[#B3B3B3] text-sm mt-2">FactSnap‑V extracts insights from audio/video or text by analyzing emotions, detecting bias, and optionally verifying factual claims.</p>
          </div></div>
          <div className="card-gradient hover-lift"><div className="card-inner p-6 rounded-xl">
            <h3 className="font-semibold font-montserrat">Core Capabilities</h3>
            <ul className="list-disc pl-5 text-[#B3B3B3] text-sm mt-2 space-y-1">
              <li>Emotion distribution and confidence</li>
              <li>Bias scoring with safety indicators</li>
              <li>Fact claims extraction + verification</li>
            </ul>
          </div></div>
          <div className="card-gradient hover-lift"><div className="card-inner p-6 rounded-xl">
            <h3 className="font-semibold font-montserrat">Pipeline</h3>
            <p className="text-[#B3B3B3] text-sm mt-2">Transcribe → Segment → Run emotion/bias/fact models → Aggregate summaries → Visualize in dashboards.</p>
          </div></div>
          <div className="card-gradient hover-lift"><div className="card-inner p-6 rounded-xl">
            <h3 className="font-semibold font-montserrat">Tech Stack</h3>
            <p className="text-[#B3B3B3] text-sm mt-2">React + Vite, Tailwind, GSAP, Zustand; Python backend; optional Three.js visuals.</p>
          </div></div>
          <div className="card-gradient hover-lift"><div className="card-inner p-6 rounded-xl">
            <h3 className="font-semibold font-montserrat">Privacy</h3>
            <p className="text-[#B3B3B3] text-sm mt-2">Local-first development with controllable data flows. No analytics by default during dev.</p>
          </div></div>
          <div className="card-gradient hover-lift"><div className="card-inner p-6 rounded-xl">
            <h3 className="font-semibold font-montserrat">Use Cases</h3>
            <p className="text-[#B3B3B3] text-sm mt-2">Creators, journalists, educators, and researchers seeking quick, explainable insights.</p>
          </div></div>
        </div>
      </section>

      {/* 2️⃣ Features Section */}
      <section ref={featuresRef} className="relative overflow-hidden w-full px-6 md:px-10 py-20">
        {/* Local animated glow + particles */}
        <div className="absolute inset-0 z-0" aria-hidden>
          <div className="absolute -top-24 -left-24 w-[50vw] h-[50vw] rounded-full bg-[#FF0033] opacity-[0.06] blur-[140px]" />
          <div className="absolute -bottom-24 -right-24 w-[45vw] h-[45vw] rounded-full bg-[#FF0033] opacity-[0.05] blur-[140px]" />
          <div ref={featuresParticlesRef} className="absolute inset-0 pointer-events-none">
            {[...Array(14)].map((_, i) => (
              <span key={i} className="pf absolute w-1.5 h-1.5 rounded-full" style={{
                left: `${(i * 53) % 100}%`,
                top: `${(i * 41) % 100}%`,
                background: '#FF0033', opacity: 0.22
              }} />
            ))}
          </div>
        </div>
        <div className="relative z-10">
          <div className="mb-8">
            <h2 className="text-3xl md:text-4xl font-bold font-montserrat">Why Choose FactSnap‑V?</h2>
            <div className="title-underline w-24 h-1 mt-3 bg-[#FF0033] shadow-[0_0_12px_rgba(255,0,51,0.6)]" />
          </div>
        <div className="grid md:grid-cols-3 gap-6">
          {/* Feature cards with inline SVG icons */}
          <div className="card-gradient hover-lift">
            <div className="card-inner p-6 rounded-xl">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 14v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" stroke="#FF0033" strokeWidth="2"/><rect x="2" y="13" width="5" height="7" rx="1.5" fill="#FF0033"/><rect x="17" y="13" width="5" height="7" rx="1.5" fill="#FF0033"/></svg>
            <h3 className="mt-3 font-semibold text-xl font-montserrat">Emotion Detection</h3>
              <p className="mt-2 text-[#B3B3B3] text-sm">Understand tone and emotion from speech.</p>
            </div>
          </div>
          <div className="card-gradient hover-lift">
            <div className="card-inner p-6 rounded-xl">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3v18M5 8l3 5h-6l3-5Zm11 0l3 5h-6l3-5Z" stroke="#FF0033" strokeWidth="2"/></svg>
            <h3 className="mt-3 font-semibold text-xl font-montserrat">Bias Analysis</h3>
              <p className="mt-2 text-[#B3B3B3] text-sm">Detect and visualize implicit bias in dialogue.</p>
            </div>
          </div>
          <div className="card-gradient hover-lift">
            <div className="card-inner p-6 rounded-xl">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="6" stroke="#FF0033" strokeWidth="2"/><path d="M20 20l-3-3" stroke="#FF0033" strokeWidth="2"/></svg>
            <h3 className="mt-3 font-semibold text-xl font-montserrat">Fact Verification</h3>
              <p className="mt-2 text-[#B3B3B3] text-sm">Validate factual claims with real-time accuracy.</p>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* 3️⃣ How It Works Section */}
      <section ref={stepsRef} className="relative overflow-hidden w-full px-6 md:px-10 pb-20">
        {/* Local animated glow + particles */}
        <div className="absolute inset-0 z-0" aria-hidden>
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[60vw] h-[60vw] rounded-full bg-[#FF0033] opacity-[0.05] blur-[140px]" />
          <div ref={stepsParticlesRef} className="absolute inset-0 pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <span key={i} className="ps absolute w-1.5 h-1.5 rounded-full" style={{
                left: `${(i * 47) % 100}%`,
                top: `${(i * 29) % 100}%`,
                background: '#FF0033', opacity: 0.2
              }} />
            ))}
          </div>
        </div>
        <div className="relative z-10">
          <div className="mb-8">
            <h2 className="text-3xl md:text-4xl font-bold font-montserrat">How It Works</h2>
            <div className="title-underline w-24 h-1 mt-3 bg-[#FF0033] shadow-[0_0_12px_rgba(255,0,51,0.6)]" />
          </div>
          <div className="relative grid md:grid-cols-3 gap-6 items-start">
            <div className="hidden md:block absolute top-10 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#FF0033]/40 to-transparent" aria-hidden />

            <div className="step card-gradient hover-lift">
              <div className="card-inner p-6 rounded-xl">
                <div className="mb-2">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" stroke="#FF0033" strokeWidth="2"/>
                    <path d="M12 3v12" stroke="#FF0033" strokeWidth="2"/>
                    <path d="M8 9l4-4 4 4" stroke="#FF0033" strokeWidth="2"/>
                  </svg>
                </div>
            <h4 className="font-semibold font-montserrat">Upload or Stream media</h4>
                <p className="text-[#B3B3B3] text-sm mt-1">Use file upload or go live from your mic.</p>
              </div>
            </div>

            <div className="step card-gradient hover-lift">
              <div className="card-inner p-6 rounded-xl">
                <div className="mb-2">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="8" stroke="#FF0033" strokeWidth="2"/>
                    <path d="M9 9c2 0 2 2 3 2s1-2 3-2" stroke="#FF0033" strokeWidth="2"/>
                    <path d="M8 13c3 2 5 2 8 0" stroke="#FF0033" strokeWidth="2"/>
                  </svg>
                </div>
            <h4 className="font-semibold font-montserrat">AI Analyzes Audio</h4>
                <p className="text-[#B3B3B3] text-sm mt-1">Speech-to-text + emotions + bias + optional facts.</p>
              </div>
            </div>

            <div className="step card-gradient hover-lift">
              <div className="card-inner p-6 rounded-xl">
                <div className="mb-2">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M13 2L3 14h6l-2 8 10-12h-6l2-8Z" fill="#FF0033"/>
                  </svg>
                </div>
            <h4 className="font-semibold font-montserrat">Get Insights Instantly</h4>
                <p className="text-[#B3B3B3] text-sm mt-1">Visual dashboards with shareable exports.</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4️⃣ Footer CTA Section */}
      <section ref={footerRef} className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute bottom-[-30%] left-1/2 -translate-x-1/2 w-[80vw] h-[80vw] rounded-full bg-[#FF0033] opacity-[0.12] blur-[140px]" />
        </div>
        <div className="max-w-screen-2xl mx-auto px-8 py-16 text-center">
          <h3 className="text-2xl md:text-3xl font-semibold">Experience the Power of AI‑Driven Media Intelligence.</h3>
          <p className="text-[#B3B3B3] mt-2">Start in seconds — upload a file or try text mode.</p>
          <div className="mt-6 flex justify-center">
            <Link to="/upload" className="glow-ring px-8 py-3 rounded-2xl bg-[hsl(0,84%,60%)] text-white font-medium">Get Started Now</Link>
          </div>
        </div>
      </section>
    </main>
  )
}

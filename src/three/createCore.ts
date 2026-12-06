import * as THREE from 'three'

/*
 * The Digital Core, built entirely in code (no model or texture files).
 *
 * Every part exists twice: a "built" surface and an "imagined" wireframe.
 * A single horizontal scan line (uScan) decides which one each pixel shows,
 * so switching views reads as the object being constructed.
 */

const VIOLET = new THREE.Color('#6557FF')
const ICE = new THREE.Color('#29B6F6')
const SILVER = new THREE.Color('#E9EDF5')
const SCAN_RANGE = 2.6

type Uniform = { value: number }

/** Clips a standard material against the world-space scan line. */
function scanClip(material: THREE.Material, scan: Uniform) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uScan = scan
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vWorldY;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWorldY = (modelMatrix * vec4(transformed, 1.0)).y;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uScan;\nvarying float vWorldY;')
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        if (vWorldY > uScan) discard;
        gl_FragColor.rgb += vec3(0.16, 0.71, 0.96) * smoothstep(0.07, 0.0, uScan - vWorldY);`,
      )
  }
}

function wireMaterial(color: THREE.Color, opacity: number, scan: Uniform) {
  return new THREE.ShaderMaterial({
    uniforms: { uScan: scan, uColor: { value: color }, uOpacity: { value: opacity } },
    vertexShader: `
      varying float vWorldY;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorldY = world.y;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `
      uniform float uScan; uniform vec3 uColor; uniform float uOpacity;
      varying float vWorldY;
      void main() {
        if (vWorldY <= uScan) discard;
        gl_FragColor = vec4(uColor, uOpacity);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
  })
}

/** Studio lighting baked into an environment map: what the chrome reflects. */
function makeEnvironment(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#0b1020')
  const panel = (color: THREE.Color, intensity: number, w: number, h: number, pos: [number, number, number]) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(intensity), side: THREE.DoubleSide }),
    )
    mesh.position.set(...pos)
    mesh.lookAt(0, 0, 0)
    scene.add(mesh)
  }
  panel(SILVER, 4, 6, 2, [0, 6, 3])
  panel(VIOLET, 5, 3, 8, [-7, 0, 1])
  panel(ICE, 4, 3, 8, [7, -1, 0])
  panel(SILVER, 2, 1, 7, [3, 1, 7])
  panel(VIOLET, 2, 8, 2, [0, -6, -2])
  const pmrem = new THREE.PMREMGenerator(renderer)
  const target = pmrem.fromScene(scene, 0.03)
  pmrem.dispose()
  scene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose()
      ;(o.material as THREE.Material).dispose()
    }
  })
  return target
}

function glowTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.2, 'rgba(255,255,255,0.45)')
  g.addColorStop(0.5, 'rgba(255,255,255,0.1)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(canvas)
}

export interface CoreHandle {
  setBuilt(built: boolean): void
  dispose(): void
}

export function createCore(
  host: HTMLElement,
  options: { built: boolean; reducedMotion: boolean; onFail: () => void },
): CoreHandle {
  const { reducedMotion, onFail } = options
  const small = window.matchMedia('(max-width: 860px)').matches
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.setClearColor(0x000000, 0)
  host.appendChild(renderer.domElement)
  renderer.domElement.setAttribute('aria-hidden', 'true')

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50)
  camera.position.z = 8.4
  const environment = makeEnvironment(renderer)
  scene.environment = environment.texture

  const scan: Uniform = { value: -SCAN_RANGE }
  const time: Uniform = { value: 0 }
  const rig = new THREE.Group()
  scene.add(rig)

  // Glowing centre: faceted, with slow bands of violet and ice moving over it.
  const heart = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.62, 5),
    new THREE.ShaderMaterial({
      uniforms: { uScan: scan, uTime: time, uA: { value: VIOLET }, uB: { value: ICE } },
      vertexShader: `
        uniform float uTime; varying vec3 vN; varying vec3 vP; varying float vWorldY; varying vec3 vView;
        void main() {
          vec3 p = position * (1.0 + 0.045 * sin(position.x * 7.0 + uTime) * sin(position.y * 6.0 - uTime * 0.8));
          vP = position; vN = normalize(normalMatrix * normal);
          vec4 world = modelMatrix * vec4(p, 1.0); vWorldY = world.y;
          vec4 mv = viewMatrix * world; vView = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform float uScan; uniform float uTime; uniform vec3 uA; uniform vec3 uB;
        varying vec3 vN; varying vec3 vP; varying float vWorldY; varying vec3 vView;
        void main() {
          if (vWorldY > uScan) discard;
          float band = sin(vP.y * 9.0 + sin(vP.x * 5.0 + uTime * 0.7) * 2.0 + uTime * 0.6) * 0.5 + 0.5;
          float facing = abs(dot(normalize(vN), normalize(vView)));
          vec3 color = mix(uA, uB, band * 0.85);
          color += vec3(0.9) * pow(facing, 5.0) * 0.55 + uB * pow(1.0 - facing, 2.0);
          gl_FragColor = vec4(color, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  )
  rig.add(heart)

  const glowMap = glowTexture()
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowMap, color: VIOLET, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
  )
  halo.scale.setScalar(4.2)
  rig.add(halo)

  // Glass shell: a fresnel rim plus two soft highlights, far cheaper than real refraction.
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 64, 48),
    new THREE.ShaderMaterial({
      uniforms: { uScan: scan, uA: { value: VIOLET }, uB: { value: ICE } },
      vertexShader: `
        varying vec3 vN; varying vec3 vView; varying float vWorldY;
        void main() {
          vec4 world = modelMatrix * vec4(position, 1.0); vWorldY = world.y;
          vec4 mv = viewMatrix * world; vView = -mv.xyz;
          vN = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform float uScan; uniform vec3 uA; uniform vec3 uB;
        varying vec3 vN; varying vec3 vView; varying float vWorldY;
        void main() {
          if (vWorldY > uScan) discard;
          vec3 n = normalize(vN); vec3 v = normalize(vView);
          float rim = pow(1.0 - abs(dot(n, v)), 2.6);
          vec3 r = reflect(-v, n);
          float key = pow(max(dot(r, normalize(vec3(-0.5, 0.7, 0.5))), 0.0), 30.0);
          float fill = pow(max(dot(r, normalize(vec3(0.7, -0.4, 0.4))), 0.0), 14.0);
          vec3 color = mix(uA, uB, n.x * 0.5 + 0.5) * rim * 1.4 + vec3(key) + uB * fill * 0.45;
          float edge = smoothstep(0.06, 0.0, uScan - vWorldY);
          gl_FragColor = vec4(color + uB * edge, clamp(rim + key + fill * 0.35 + edge, 0.0, 1.0));
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  rig.add(shell)

  const shellWire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.2, 2)), wireMaterial(ICE, 0.45, scan))
  rig.add(shellWire)
  const heartWire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.62, 1), 1), wireMaterial(VIOLET, 0.95, scan))
  rig.add(heartWire)

  // Three interlocking rings, each with a travelling point and its light trail.
  const chrome = new THREE.MeshStandardMaterial({ color: SILVER, metalness: 1, roughness: 0.14, envMapIntensity: 1.35 })
  scanClip(chrome, scan)
  const ringSpecs = [
    { radius: 1.65, tube: 0.052, tilt: [1.22, -0.3, 0.1], speed: 0.55, color: ICE },
    { radius: 1.95, tube: 0.032, tilt: [1.35, 0.72, -0.5], speed: -0.4, color: VIOLET },
    { radius: 2.25, tube: 0.018, tilt: [0.42, -0.95, 0.35], speed: 0.28, color: SILVER },
  ] as const

  const rings = ringSpecs.map((spec, i) => {
    const group = new THREE.Group()
    group.rotation.set(...(spec.tilt as unknown as [number, number, number]))
    group.add(new THREE.Mesh(new THREE.TorusGeometry(spec.radius, spec.tube, 24, 200), chrome))
    group.add(
      new THREE.LineSegments(
        new THREE.WireframeGeometry(new THREE.TorusGeometry(spec.radius, Math.max(spec.tube, 0.035), 4, 72)),
        wireMaterial(i === 1 ? VIOLET : ICE, 0.4, scan),
      ),
    )

    const orbit = new THREE.Group()
    const steps = 60
    const arc = 1.5
    const positions = new Float32Array(steps * 3)
    const colors = new Float32Array(steps * 3)
    for (let s = 0; s < steps; s++) {
      const f = s / (steps - 1)
      const a = -arc * (1 - f) * Math.sign(spec.speed)
      positions.set([Math.cos(a) * spec.radius, Math.sin(a) * spec.radius, 0], s * 3)
      colors.set([spec.color.r * f * f, spec.color.g * f * f, spec.color.b * f * f], s * 3)
    }
    const trail = new THREE.BufferGeometry()
    trail.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    trail.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    orbit.add(new THREE.Line(trail, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })))
    const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color: spec.color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }))
    spark.position.x = spec.radius
    spark.scale.setScalar(0.34)
    orbit.add(spark)
    orbit.rotation.z = i * 2.1
    group.add(orbit)
    rig.add(group)
    return { group, orbit, speed: spec.speed }
  })

  // Dust in a loose shell around the object.
  const count = small ? 220 : 520
  const dust = new Float32Array(count * 3)
  const v = new THREE.Vector3()
  for (let i = 0; i < count; i++) {
    v.randomDirection().multiplyScalar(1.6 + Math.random() * 1.2)
    dust.set([v.x, v.y, v.z], i * 3)
  }
  const dustGeometry = new THREE.BufferGeometry()
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dust, 3))
  const points = new THREE.Points(
    dustGeometry,
    new THREE.PointsMaterial({ map: glowMap, color: ICE, size: 0.06, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  rig.add(points)

  // ---- state and loop -------------------------------------------------------
  let target = options.built ? SCAN_RANGE : -SCAN_RANGE
  // With motion allowed, the entrance starts as a wireframe and gets built.
  scan.value = reducedMotion ? target : -SCAN_RANGE
  const pointer = { x: 0, y: 0 }
  const eased = { x: 0, y: 0 }
  let raf = 0
  let onScreen = true
  let last = 0
  let delay = reducedMotion ? 0 : 0.9

  const render = () => {
    const built = THREE.MathUtils.clamp((scan.value + 1.2) / 2.4, 0, 1)
    halo.material.opacity = 0.12 + built * 0.62
    renderer.render(scene, camera)
  }

  const step = (dt: number) => {
    time.value += dt
    if (delay > 0) delay -= dt
    else {
      const move = dt * 2.4
      scan.value += THREE.MathUtils.clamp(target - scan.value, -move, move)
    }
    eased.x += (pointer.x - eased.x) * Math.min(dt * 4, 1)
    eased.y += (pointer.y - eased.y) * Math.min(dt * 4, 1)
    rig.rotation.y = eased.x * 0.45 + Math.sin(time.value * 0.18) * 0.25
    rig.rotation.x = eased.y * 0.3 + Math.sin(time.value * 0.23) * 0.07
    rig.position.y = Math.sin(time.value * 0.7) * 0.05
    for (const ring of rings) {
      ring.orbit.rotation.z += ring.speed * dt
      ring.group.rotation.y += ring.speed * dt * 0.12
    }
    heart.rotation.y += dt * 0.25
    heartWire.rotation.copy(heart.rotation)
    shellWire.rotation.y -= dt * 0.1
    points.rotation.y += dt * 0.03
  }

  const loop = (t: number) => {
    const dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016
    last = t
    step(dt)
    render()
    raf = requestAnimationFrame(loop)
  }

  const play = () => {
    cancelAnimationFrame(raf)
    last = 0
    if (reducedMotion) render()
    else if (onScreen && !document.hidden) raf = requestAnimationFrame(loop)
  }

  const resize = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Keep the widest ring in frame in narrow containers.
    camera.position.z = camera.aspect < 1 ? 8.4 / camera.aspect : 8.4
    camera.updateProjectionMatrix()
    render()
  }

  const onPointer = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }
  const onLost = (e: Event) => {
    e.preventDefault()
    onFail()
  }

  const ro = new ResizeObserver(resize)
  ro.observe(host)
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    play()
  })
  io.observe(host)
  document.addEventListener('visibilitychange', play)
  renderer.domElement.addEventListener('webglcontextlost', onLost)
  if (!reducedMotion) window.addEventListener('pointermove', onPointer, { passive: true })
  rig.rotation.set(0.05, -0.15, 0)
  resize()
  play()

  return {
    setBuilt(built) {
      target = built ? SCAN_RANGE : -SCAN_RANGE
      delay = 0
      if (reducedMotion) {
        scan.value = target
        render()
      }
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', play)
      window.removeEventListener('pointermove', onPointer)
      renderer.domElement.removeEventListener('webglcontextlost', onLost)
      scene.traverse((o) => {
        const part = o as Partial<THREE.Mesh>
        // Sprites share one internal geometry that three.js owns.
        if (!(o instanceof THREE.Sprite)) part.geometry?.dispose()
        ;([] as THREE.Material[]).concat(part.material ?? []).forEach((m) => m.dispose())
      })
      glowMap.dispose()
      environment.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}

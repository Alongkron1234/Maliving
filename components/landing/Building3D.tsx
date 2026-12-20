'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { buildBuilding, ROOMS } from './buildingModel'

export interface Building3DProps {
  room: number | null
  onRoom: (room: number) => void
  onReady: () => void
  onFail: () => void
}

export default function Building3D({ room, onRoom, onReady, onFail }: Building3DProps) {
  const host = useRef<HTMLDivElement>(null)
  const labels = useRef(new Map<number, HTMLButtonElement>())
  const highlight = useRef<{ mesh: THREE.Mesh; render: () => void } | null>(null)

  useEffect(() => {
    const element = host.current
    if (!element) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      onFail() // เครื่องไม่รองรับ WebGL: ใช้ภาพนิ่งแทน
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    const canvas = renderer.domElement
    canvas.className = 'absolute inset-0 size-full cursor-grab active:cursor-grabbing'
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', 'โมเดล 3 มิติตึกหอพักมาลี ลิฟวิ่ง 2 ชั้น 8 ห้อง บันไดอยู่ด้านซ้าย ลากเพื่อหมุนดู')
    element.prepend(canvas)

    const scene = new THREE.Scene()
    const building = buildBuilding()
    scene.add(building)
    // จุดขอบของทุกชิ้นในโมเดล ใช้ย่อ/ขยายภาพให้พอดีกรอบทุกมุมหมุน ไม่ให้โดนตัด
    building.updateMatrixWorld(true)
    const outline: THREE.Vector3[] = []
    for (const part of building.children) {
      const { min, max } = new THREE.Box3().setFromObject(part)
      for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) outline.push(new THREE.Vector3(x, y, z))
    }
    scene.add(new THREE.HemisphereLight('#fffaf2', '#e6d8bf', 2.3))
    const sun = new THREE.DirectionalLight('#fff0d8', 1.7)
    sun.position.set(-6, 9, 15)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 50 })
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.03
    scene.add(sun)

    const mark = new THREE.Mesh(
      new THREE.PlaneGeometry(2.75, 2.45),
      new THREE.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0.38, depthWrite: false }),
    )
    mark.visible = false
    scene.add(mark)

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200)
    const target = new THREE.Vector3(0, 2.9, 0)
    const controls = new OrbitControls(camera, canvas)
    controls.target.copy(target)
    controls.enableZoom = false // ไม่แย่งการเลื่อนหน้าเว็บ
    controls.enablePan = false
    controls.minPolarAngle = 0.95
    controls.maxPolarAngle = 1.5
    controls.minAzimuthAngle = -1.35
    controls.maxAzimuthAngle = 1.1
    canvas.style.touchAction = 'pan-y' // ปัดขึ้นลงบนมือถือยังเลื่อนหน้าได้

    const point = new THREE.Vector3()
    const fit = () => {
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const bounds = new THREE.Box2()
      const corner = new THREE.Vector2()
      for (const vertex of outline) {
        point.copy(vertex).project(camera)
        bounds.expandByPoint(corner.set(point.x, point.y))
      }
      const size = bounds.getSize(new THREE.Vector2())
      const center = bounds.getCenter(new THREE.Vector2())
      const scale = Math.min(1.94 / size.x, 1.94 / size.y)
      camera.projectionMatrix.premultiply(
        new THREE.Matrix4().set(scale, 0, 0, -scale * center.x, 0, scale, 0, -scale * center.y, 0, 0, 1, 0, 0, 0, 0, 1),
      )
    }
    const render = () => {
      fit()
      renderer.render(scene, camera)
      for (const r of ROOMS) {
        const label = labels.current.get(r.room)
        if (!label) continue
        point.set(r.x, r.base + 1.75, 0.3).project(camera)
        label.style.left = `${(point.x + 1) * 50}%`
        label.style.top = `${(1 - point.y) * 50}%`
      }
    }

    let placed = false
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = element
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      const spherical = placed
        ? new THREE.Spherical().setFromVector3(camera.position.clone().sub(target))
        : new THREE.Spherical(46, 1.45, 0.6)
      camera.position.setFromSpherical(spherical).add(target)
      placed = true
      controls.update()
      render()
    }
    controls.addEventListener('change', render)
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    resize()
    highlight.current = { mesh: mark, render }
    onReady()

    return () => {
      highlight.current = null
      observer.disconnect()
      controls.dispose()
      scene.traverse(o => {
        const mesh = o as THREE.Mesh
        mesh.geometry?.dispose()
        for (const material of [mesh.material].flat()) {
          (material as THREE.MeshLambertMaterial | undefined)?.map?.dispose()
          material?.dispose()
        }
      })
      renderer.dispose()
      canvas.remove()
    }
  }, [onReady, onFail])

  useEffect(() => {
    const current = highlight.current
    if (!current) return
    const selected = ROOMS.find(r => r.room === room)
    current.mesh.visible = !!selected
    if (selected) current.mesh.position.set(selected.x, selected.base + 1.3, 0.2)
    current.render()
  }, [room])

  return (
    <div ref={host} className="absolute inset-0">
      {ROOMS.map(r => (
        <button
          key={r.room}
          ref={el => {
            if (el) labels.current.set(r.room, el)
            else labels.current.delete(r.room)
          }}
          type="button"
          aria-label={`ห้อง ${r.room} ชั้น ${r.floor}`}
          aria-pressed={room === r.room}
          onClick={() => onRoom(r.room)}
          className={`absolute grid size-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border text-[11px] font-bold shadow-lp transition-colors after:absolute after:-inset-1.5 sm:size-6 sm:text-xs border-white bg-lp-orange-strong text-white aria-pressed:bg-lp-ink`}
        >
          {r.room}
        </button>
      ))}
    </div>
  )
}

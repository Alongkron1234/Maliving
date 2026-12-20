// โมเดล 3 มิติของตึกหอพัก ปั้นด้วยรูปทรงพื้นฐานจากรูปถ่ายจริง
// หน่วยประมาณเป็นเมตร: x ซ้าย→ขวา (มองจากถนน), y ขึ้น, z ออกมาหาถนน
import * as THREE from 'three'
import { ROOMS_BY_FLOOR } from './rooms3d'

const BAY = 3
const LEFT = -6
const RIGHT = 6
const UPPER = 3 // ระดับพื้นชั้น 2

export const ROOMS = [2, 1].flatMap(floor =>
  ROOMS_BY_FLOOR[floor].map((room, i) => ({ room, floor, x: LEFT + BAY / 2 + i * BAY, base: floor === 2 ? UPPER : 0 })),
)

function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

export function buildBuilding() {
  const group = new THREE.Group()
  const materials = new Map<string, THREE.MeshLambertMaterial>()
  const mat = (color: string) => {
    let m = materials.get(color)
    if (!m) materials.set(color, (m = new THREE.MeshLambertMaterial({ color })))
    return m
  }

  const wall = '#f6ead2'
  const white = '#fbf8f1'
  const orange = '#d9773f'
  const tile = '#a9432f'
  const door = '#70808f'
  const dark = '#3d454d'

  const add = <T extends THREE.Object3D>(object: T, x: number, y: number, z: number) => {
    object.position.set(x, y, z)
    object.traverse(o => { o.castShadow = o.receiveShadow = true })
    group.add(object)
    return object
  }
  const boxGeometry = new THREE.BoxGeometry(1, 1, 1)
  // กล่องกำหนดด้วยจุดกึ่งกลาง
  const box = (w: number, h: number, d: number, color: string, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(boxGeometry, mat(color))
    mesh.scale.set(w, h, d)
    return add(mesh, x, y, z)
  }
  const instances = (geometry: THREE.BufferGeometry, color: string, points: [number, number, number][], rotationX = 0, scaleY = 1) => {
    const mesh = new THREE.InstancedMesh(geometry, mat(color), points.length)
    const dummy = new THREE.Object3D()
    points.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z)
      dummy.rotation.x = rotationX
      dummy.scale.set(1, scaleY, 1)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  }

  // ---------- ฐานโมเดลมุมมน ----------
  const slab = (halfWidth: number, halfDepth: number, radius: number, height: number, color: string, top: number) => {
    const shape = new THREE.Shape()
    shape.moveTo(-halfWidth + radius, -halfDepth)
    shape.lineTo(halfWidth - radius, -halfDepth)
    shape.quadraticCurveTo(halfWidth, -halfDepth, halfWidth, -halfDepth + radius)
    shape.lineTo(halfWidth, halfDepth - radius)
    shape.quadraticCurveTo(halfWidth, halfDepth, halfWidth - radius, halfDepth)
    shape.lineTo(-halfWidth + radius, halfDepth)
    shape.quadraticCurveTo(-halfWidth, halfDepth, -halfWidth, halfDepth - radius)
    shape.lineTo(-halfWidth, -halfDepth + radius)
    shape.quadraticCurveTo(-halfWidth, -halfDepth, -halfWidth + radius, -halfDepth)
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 10 })
    geometry.rotateX(-Math.PI / 2)
    add(new THREE.Mesh(geometry, mat(color)), 0, top - height, -0.3)
  }
  slab(10.2, 4.6, 2.6, 0.25, '#e4dccb', -0.005)
  slab(10.2, 4.6, 2.6, 0.3, '#c9a988', -0.255)

  // ---------- ตัวตึก ----------
  box(12, 5.8, 4, wall, 0, 2.9, -2)
  for (const x of [LEFT - 0.02, RIGHT + 0.02]) {
    box(0.04, 5.8, 3.98, white, x, 2.9, -2)
    for (const z of [-0.08, -1.4, -2.7, -3.92]) box(0.08, 5.8, 0.09, orange, x, 2.9, z)
    box(0.1, 0.34, 4, orange, x, UPPER - 0.1, -2)
  }

  // ---------- ประตู หน้าต่าง ----------
  for (const { x, base } of ROOMS) {
    const doorX = x - 0.75
    box(1.06, 2.2, 0.06, '#e9dcc0', doorX, base + 1.1, 0.03)
    box(0.92, 2.1, 0.08, door, doorX, base + 1.05, 0.05)
    box(0.07, 0.07, 0.07, '#e6c46a', doorX + 0.32, base + 1.05, 0.11)
    const winX = x + 0.55
    box(1.46, 1.22, 0.06, '#8d949a', winX, base + 1.55, 0.03)
    box(1.34, 1.1, 0.07, dark, winX, base + 1.55, 0.04)
    for (let i = 0; i < 6; i++) box(1.34, 0.07, 0.06, '#8fa3ad', winX, base + 1.09 + i * 0.185, 0.1)
    box(0.05, 1.1, 0.04, '#8d949a', winX, base + 1.55, 0.14)
    box(0.22, 0.3, 0.14, '#b9b3a6', x - 0.08, base + 2.25, 0.08) // มิเตอร์
  }
  for (let i = 0; i <= 4; i++) box(0.2, 2.75, 0.14, orange, LEFT + i * BAY, 1.375, 0.05)

  // ---------- ระเบียงชั้น 2 ----------
  const balconyLeft = LEFT - 1.25
  const balconyWidth = RIGHT - balconyLeft + 0.1
  const balconyCenter = balconyLeft + balconyWidth / 2
  box(balconyWidth, 0.5, 1.4, orange, balconyCenter, UPPER - 0.2, 0.7)
  box(balconyWidth - 0.1, 0.05, 1.3, '#cfc6b5', balconyCenter, UPPER + 0.07, 0.68)

  const baluster = new THREE.LatheGeometry(
    [[0.045, 0], [0.04, 0.08], [0.085, 0.24], [0.035, 0.46], [0.05, 0.62], [0.045, 0.68]].map(([r, y]) => new THREE.Vector2(r, y)),
    8,
  )
  const front: [number, number, number][] = []
  for (let x = balconyLeft + 0.2; x < RIGHT; x += 0.25) front.push([x, UPPER + 0.08, 1.3])
  for (let z = 0.2; z < 1.2; z += 0.25) front.push([RIGHT, UPPER + 0.08, z], [balconyLeft + 0.08, UPPER + 0.08, z])
  instances(baluster, white, front)
  box(balconyWidth, 0.13, 0.16, orange, balconyCenter, UPPER + 0.82, 1.3)
  for (const x of [balconyLeft + 0.08, RIGHT]) box(0.16, 0.13, 1.3, orange, x, UPPER + 0.82, 0.66)

  // ---------- เสาและซุ้มโค้ง ----------
  for (let i = 0; i <= 4; i++) box(0.17, 2.75, 0.17, orange, LEFT + i * BAY, UPPER + 1.4, 1.27)

  const arch = (width: number) => {
    const s = width / BAY
    const curve = new THREE.Path()
    curve.moveTo(0, 4.55)
    curve.quadraticCurveTo(0.3 * s, 4.58, 0.32 * s, 4.95)
    curve.quadraticCurveTo(0.55 * s, 4.98, 0.62 * s, 5.14)
    curve.quadraticCurveTo(1.0 * s, 5.5, 1.5 * s, 5.52)
    curve.quadraticCurveTo(2.0 * s, 5.5, 2.38 * s, 5.14)
    curve.quadraticCurveTo(2.45 * s, 4.98, 2.68 * s, 4.95)
    curve.quadraticCurveTo(2.7 * s, 4.58, width, 4.55)
    const points = curve.getPoints(10)
    const shape = new THREE.Shape([new THREE.Vector2(0, 5.8), ...points, new THREE.Vector2(width, 5.8)])
    const panel = new THREE.Group()
    panel.add(new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false }), mat(white)))
    const line = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p.x, p.y, 0.11)), false, 'catmullrom', 0.1)
    panel.add(new THREE.Mesh(new THREE.TubeGeometry(line, 80, 0.04, 6), mat(orange)))
    return panel
  }
  for (let i = 0; i < 4; i++) add(arch(BAY), LEFT + i * BAY, 0, 1.24)
  const sideArch = add(arch(1.3), RIGHT - 0.05, 0, 1.33)
  sideArch.rotation.y = Math.PI / 2

  // ---------- หลังคา ----------
  const eaveY = 5.82
  const ridgeY = 7.05
  const ridgeZ = -1.35
  const roofWidth = 12.9
  for (const eaveZ of [1.75, -4.45]) {
    const run = eaveZ - ridgeZ
    const length = Math.hypot(run, ridgeY - eaveY)
    const angle = Math.atan2(ridgeY - eaveY, run)
    const midY = (ridgeY + eaveY) / 2
    const midZ = (ridgeZ + eaveZ) / 2
    box(roofWidth, 0.1, length, tile, 0, midY, midZ).rotation.x = angle
    const ridges: [number, number, number][] = []
    for (let x = -roofWidth / 2 + 0.12; x < roofWidth / 2; x += 0.27) ridges.push([x, midY + 0.07, midZ])
    const rib = new THREE.CylinderGeometry(0.06, 0.06, length, 6)
    rib.rotateX(Math.PI / 2)
    instances(rib, '#bd533a', ridges, angle)
    box(roofWidth, 0.2, 0.08, '#b98a58', 0, eaveY - 0.08, eaveZ)
  }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, roofWidth, 8), mat('#8f3626'))
  ridge.rotation.z = Math.PI / 2
  add(ridge, 0, ridgeY + 0.08, ridgeZ)
  // หน้าจั่วด้านข้าง
  const gable = new THREE.Shape([new THREE.Vector2(-1.75, eaveY - 0.05), new THREE.Vector2(4.45, eaveY - 0.05), new THREE.Vector2(-ridgeZ, ridgeY - 0.05)])
  for (const x of [LEFT, RIGHT - 0.06]) {
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(gable, { depth: 0.06, bevelEnabled: false }), mat(white))
    mesh.rotation.y = Math.PI / 2 // shape x → -z
    add(mesh, x, 0, 0)
  }
  box(12.4, 0.06, 1.6, '#e8c9a0', 0, 5.8, 0.75) // ฝ้าชายคา

  // ---------- บันไดข้างซ้าย: ขึ้นจากหลังตึกมาหน้าระเบียง ----------
  const stairX = LEFT - 0.65
  const steps = 14
  const run = 3.8
  for (let i = 0; i < steps; i++) {
    box(1.15, 0.1, run / steps + 0.03, '#cfc6b5', stairX, ((i + 1) / steps) * UPPER - 0.04, -run + (i + 0.5) * (run / steps))
  }
  const slope = Math.atan2(UPPER, run)
  const slant = Math.hypot(run, UPPER)
  box(1.15, 0.16, slant, wall, stairX, UPPER / 2 - 0.2, -run / 2).rotation.x = -slope
  box(0.08, 0.3, slant, orange, stairX - 0.6, UPPER / 2 - 0.08, -run / 2).rotation.x = -slope
  box(0.1, 0.1, slant, orange, stairX - 0.6, UPPER / 2 + 0.82, -run / 2).rotation.x = -slope
  const rail: [number, number, number][] = []
  for (let i = 0; i < steps; i++) rail.push([stairX - 0.6, ((i + 0.5) / steps) * UPPER + 0.08, -run + (i + 0.5) * (run / steps)])
  instances(baluster, white, rail)

  // ---------- รั้วบล็อกช่องลม ----------
  const lattice = canvasTexture(64, g => {
    g.strokeStyle = '#eee9dd'
    g.lineWidth = 9
    g.strokeRect(0, 0, 64, 64)
    g.beginPath()
    g.moveTo(32, 0); g.lineTo(64, 32); g.lineTo(32, 64); g.lineTo(0, 32); g.closePath()
    g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64)
    g.stroke()
  })
  const breeze = (length: number, x: number, z: number, turn = 0) => {
    const map = lattice.clone()
    map.repeat.set(Math.round(length / 0.33), 2)
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(length, 0.66),
      new THREE.MeshLambertMaterial({ map, alphaTest: 0.4, side: THREE.DoubleSide }),
    )
    add(panel, x, 0.44, z).rotation.y = turn
    const beam = box(length, 0.12, 0.2, white, x, 0.82, z)
    beam.rotation.y = turn
    box(length, 0.14, 0.2, '#d7d0c0', x, 0.07, z).rotation.y = turn
  }
  breeze(9.6, -1.2, 2.9)
  for (const x of [-6, -3.6, -1.2, 1.2, 3.6]) box(0.18, 0.95, 0.24, white, x, 0.47, 2.9)
  breeze(5.6, -8.9, 0.2, Math.PI / 2)
  // ม้านั่งข้างซ้าย
  box(0.55, 0.08, 1.4, '#a9713f', -8.45, 0.45, 1)
  for (const z of [0.4, 1.6]) box(0.45, 0.42, 0.08, '#8b5a30', -8.45, 0.21, z)

  // ---------- ประตูรั้วเหล็กและเสาขวา ----------
  const iron = '#3f4d63'
  for (let x = RIGHT + 0.25; x < 8.8; x += 0.2) box(0.04, 1.75, 0.04, iron, x, 0.9, 0.5)
  for (const y of [0.2, 1.35, 1.75]) box(2.75, 0.07, 0.07, iron, RIGHT + 1.45, y, 0.5)
  for (const x of [RIGHT + 0.8, RIGHT + 2.1]) {
    add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 6, 20, Math.PI), mat(iron)), x, 1.75, 0.5)
  }
  box(0.42, 2.2, 0.42, white, 9.05, 1.1, 0.5)
  add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat(white)), 9.05, 2.38, 0.5)

  // ---------- ผ้าตาก กระถาง ต้นไม้ ----------
  const cloth: [string, number, number][] = [['#e58aa6', -4.1, 0.75], ['#c23b3b', -3.6, 0.6], ['#5a7fb5', 1.9, 0.7], ['#efe9dc', 2.35, 0.55], ['#4f9d8c', 4.6, 0.65]]
  box(2, 0.03, 0.03, '#9aa0a6', -3.8, 5.02, 0.55)
  box(1.4, 0.03, 0.03, '#9aa0a6', 2.1, 5.02, 0.55)
  box(0.9, 0.03, 0.03, '#9aa0a6', 4.6, 5.02, 0.55)
  for (const [color, x, h] of cloth) box(0.36, h, 0.05, color, x, 5 - h / 2, 0.55)

  const leaf = new THREE.IcosahedronGeometry(1, 0)
  const blob = (color: string, r: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(leaf, mat(color))
    mesh.scale.setScalar(r)
    mesh.rotation.set(x * 2, y * 3, z)
    add(mesh, x, y, z)
  }
  for (const x of [-4.9, -4.2, -0.6, 0.1, 0.8]) {
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.28, 8), mat('#b5653f')), x, 0.14, 3.3)
    blob('#4f8a3c', 0.24, x, 0.46, 3.3)
  }
  // ต้นโพธิ์วางไว้สองมุม ไม่ให้บังห้อง
  for (const [x, z, s] of [[-8.6, 2.6, 1], [8.7, 2.5, 0.85]]) {
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.28 * s, 2 * s, 7), mat('#7a5a3c')), x, s, z)
    const crown: [string, number, number, number, number][] = [
      ['#5f9a41', 0.95, 0, 2.5, 0], ['#6fac4b', 0.7, -0.7, 2.1, 0.2], ['#4f8a3c', 0.75, 0.65, 2.3, -0.2], ['#79b552', 0.6, 0.2, 3.25, 0.15],
    ]
    for (const [color, r, dx, y, dz] of crown) blob(color, r * s, x + dx * s, y * s, z + dz * s)
  }
  // ต้นกล้วยมุมซ้ายหลัง
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 2.4, 7), mat('#8aa35a')), -8.8, 1.2, -2.4)
  for (let i = 0; i < 6; i++) {
    const frond = new THREE.Group()
    const blade = new THREE.Mesh(leaf, mat(i % 2 ? '#5b9a45' : '#73b355'))
    blade.scale.set(1, 0.05, 0.32)
    blade.position.x = 0.85
    frond.add(blade)
    add(frond, -8.8, 2.4, -2.4).rotation.set(0, (i / 6) * Math.PI * 2, 0.35)
  }

  return group
}

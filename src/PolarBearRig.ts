import * as THREE from 'three'

/** Order: front left, front right, hind left, hind right. */
export type PolarBearBones = [THREE.Bone, THREE.Bone, THREE.Bone, THREE.Bone]

export interface PolarBearRig {
  /** Already scaled and lifted so that the paws rest on the parent's y = 0 plane. */
  model: THREE.Group
  head: THREE.Bone
  legs: PolarBearBones
  knees: PolarBearBones
  /** Height of the model group's origin above the floor, in world units. */
  baseLift: number
  /** Phase in radians, amount from 0 (still) to 1 (walking). */
  poseWalk: (phase: number, amount: number) => void
  /** Releases only the cloned geometry and skeleton; GLTF textures remain cached. */
  dispose: () => void
}

const smoothstep = (start: number, end: number, value: number) => {
  const t = THREE.MathUtils.clamp((value - start) / (end - start), 0, 1)
  return t * t * (3 - 2 * t)
}

/**
 * Adds a small, local skin to Mint's static polar bear. The input has one mesh,
 * faces +Z, and is centred vertically around y = 0. No GLTF object is mutated.
 */
export function createPolarBearRig(source: THREE.Object3D, targetHeight = 1.22): PolarBearRig {
  if (!Number.isFinite(targetHeight) || targetHeight <= 0) {
    throw new Error('Polar bear targetHeight must be a positive number')
  }

  let original: THREE.Mesh | undefined
  source.updateWorldMatrix(true, true)
  source.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      if (original) throw new Error('Mint polar bear rig expects a single mesh')
      original = object
    }
  })
  if (!original) throw new Error('Mint polar bear mesh was not found')

  // Bake the source node transform into a private geometry. The original GLTF
  // scene, geometry, material and embedded textures can still be used elsewhere.
  const geometry = original.geometry.clone()
  geometry.applyMatrix4(original.matrixWorld)
  geometry.computeBoundingBox()
  const bounds = geometry.boundingBox
  const position = geometry.getAttribute('position')
  if (!bounds || !position || position.itemSize !== 3) {
    geometry.dispose()
    throw new Error('Mint polar bear has no usable position data')
  }

  const root = new THREE.Bone()
  root.name = 'Body'
  const head = new THREE.Bone()
  head.name = 'Head'
  head.position.set(0, 0.25, 0.37)
  root.add(head)
  const legs = [] as unknown as PolarBearBones
  const knees = [] as unknown as PolarBearBones
  const pivots: Array<[number, number, number]> = [
    [-0.34, 0.08, 0.1],
    [0.34, 0.08, 0.1],
    [-0.27, 0.11, -0.7],
    [0.27, 0.11, -0.7],
  ]
  const names = ['FrontLeft', 'FrontRight', 'HindLeft', 'HindRight']

  for (let leg = 0; leg < 4; leg += 1) {
    const upper = new THREE.Bone()
    upper.name = `${names[leg]}Upper`
    upper.position.set(...pivots[leg])
    const lower = new THREE.Bone()
    lower.name = `${names[leg]}Lower`
    lower.position.y = leg < 2 ? -0.47 : -0.49
    root.add(upper)
    upper.add(lower)
    legs[leg] = upper
    knees[leg] = lower
  }

  const skinIndices = new Uint16Array(position.count * 4)
  const skinWeights = new Float32Array(position.count * 4)
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const front = 1 - smoothstep(0.25, 0.46, Math.abs(z - 0.09))
    const hind = 1 - smoothstep(0.22, 0.42, Math.abs(z + 0.71))
    const isFront = front >= hind
    const leg = (isFront ? 0 : 2) + (x >= 0 ? 1 : 0)
    const axial = Math.max(front, hind)

    // The head and upper body stay on the root. Side and height gates prevent
    // the underside of the torso from being pulled by a passing leg.
    const shoulderHeight = smoothstep(-0.67, -0.28, y)
    const side = smoothstep(
      0.035 + 0.075 * shoulderHeight,
      0.145 + 0.105 * shoulderHeight,
      Math.abs(x),
    )
    const vertical = 1 - smoothstep(isFront ? -0.28 : -0.3, isFront ? 0.16 : 0.19, y)
    const headKeep = 1 - smoothstep(0.34, 0.43, z)
    const legWeight = THREE.MathUtils.clamp(axial * side * vertical * headKeep, 0, 1)
    const headWeight =
      (1 - legWeight) * smoothstep(0.24, 0.53, z) * smoothstep(-0.2, 0.1, y)
    const lowerWeight = 1 - smoothstep(-0.64, -0.31, y)
    const offset = i * 4
    skinIndices[offset] = 0
    skinIndices[offset + 1] = 1 + leg * 2
    skinIndices[offset + 2] = 2 + leg * 2
    skinIndices[offset + 3] = 9
    skinWeights[offset] = 1 - legWeight - headWeight
    skinWeights[offset + 1] = legWeight * (1 - lowerWeight)
    skinWeights[offset + 2] = legWeight * lowerWeight
    skinWeights[offset + 3] = headWeight
  }
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4))
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4))

  const skinnedMesh = new THREE.SkinnedMesh(geometry, original.material)
  skinnedMesh.name = 'PolarBearMintSkinned'
  skinnedMesh.castShadow = true
  skinnedMesh.receiveShadow = true
  skinnedMesh.frustumCulled = false
  skinnedMesh.add(root)

  const model = new THREE.Group()
  model.name = 'PolarBearMintRig'
  const sourceHeight = bounds.max.y - bounds.min.y
  if (sourceHeight <= 0) {
    geometry.dispose()
    throw new Error('Mint polar bear has zero height')
  }
  const scale = targetHeight / sourceHeight
  const baseLift = -bounds.min.y * scale
  model.scale.setScalar(scale)
  model.position.y = baseLift
  model.add(skinnedMesh)
  model.updateMatrixWorld(true)
  const skeleton = new THREE.Skeleton([root, ...legs.flatMap((upper, i) => [upper, knees[i]]), head])
  skinnedMesh.bind(skeleton)
  skinnedMesh.normalizeSkinWeights()

  const phases = [0, Math.PI, Math.PI * 1.5, Math.PI * 0.5]
  function poseWalk(phase: number, amount: number) {
    const stride = THREE.MathUtils.clamp(amount, 0, 1)
    for (let i = 0; i < 4; i += 1) {
      const cycle = phase + phases[i]
      const swing = Math.sin(cycle)
      legs[i].rotation.x = stride * 0.24 * swing
      knees[i].rotation.x = stride * (i < 2 ? -0.12 : 0.12) * Math.max(0, Math.cos(cycle))
    }
  }

  return {
    model,
    head,
    legs,
    knees,
    baseLift,
    poseWalk,
    dispose() {
      skinnedMesh.skeleton.dispose()
      geometry.dispose()
      model.remove(skinnedMesh)
    },
  }
}

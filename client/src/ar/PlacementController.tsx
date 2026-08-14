import { type RefObject, useEffect, useRef } from 'react'
import { useScene, useXrExperience } from 'reactylon'
import {
  Color3,
  ImportMeshAsync,
  Mesh,
  MeshBuilder,
  PointerEventTypes,
  Quaternion,
  StandardMaterial,
  Vector3,
  WebXRDomOverlay,
  WebXRHitTest,
  type IWebXRHitResult,
} from '@babylonjs/core'

type Props = {
  modelUrl: string
  rotationDegrees: number
  overlayRef: RefObject<HTMLDivElement | null>
}

function setMeshVisible(mesh: Mesh, visible: boolean) {
  mesh.setEnabled(visible)
  mesh.isVisible = visible
  mesh.getChildMeshes(false).forEach((child) => {
    child.setEnabled(visible)
    child.isVisible = visible
  })
}

function setMeshTranslucent(mesh: Mesh, visibility: number) {
  mesh.visibility = visibility
  mesh.getChildMeshes(false).forEach((child) => {
    child.visibility = visibility
  })
}

export function PlacementController({ modelUrl, rotationDegrees, overlayRef }: Props) {
  const scene = useScene()
  const xr = useXrExperience()

  const lastHitRef = useRef<IWebXRHitResult | null>(null)
  const rotationRadRef = useRef(0)
  const templatesRef = useRef<Map<string, Mesh>>(new Map())
  const currentTemplateRef = useRef<Mesh | null>(null)
  const ghostRef = useRef<Mesh | null>(null)

  // La rotación elegida se guarda en un ref: el observable de hit-test la
  // lee en cada frame sin necesidad de recrear ningún efecto.
  useEffect(() => {
    rotationRadRef.current = (rotationDegrees * Math.PI) / 180
  }, [rotationDegrees])

  // DOM overlay: hace visible el HTML de React (carrusel + slider) encima
  // de la cámara mientras dura la sesión AR. Solo soportado por navegadores
  // compatibles (p. ej. Chrome en Android); por eso se marca como opcional.
  useEffect(() => {
    if (!overlayRef.current) return

    const featuresManager = xr.baseExperience.featuresManager
    featuresManager.enableFeature(
      WebXRDomOverlay.Name,
      'latest',
      { element: overlayRef.current },
      undefined,
      false,
    )

    return () => {
      void featuresManager.disableFeature(WebXRDomOverlay.Name)
    }
  }, [xr, overlayRef])

  // Carga (con caché por url) la plantilla del modelo seleccionado y arma
  // un fantasma translúcido a partir de ella.
  useEffect(() => {
    let cancelled = false

    async function loadTemplate() {
      let template = templatesRef.current.get(modelUrl) ?? null

      if (!template) {
        const result = await ImportMeshAsync(modelUrl, scene)
        if (cancelled) {
          result.meshes.forEach((mesh) => mesh.dispose())
          return
        }
        template = result.meshes[0] as Mesh
        template.rotationQuaternion ??= new Quaternion()
        setMeshVisible(template, false)
        templatesRef.current.set(modelUrl, template)
      }

      if (cancelled) return
      currentTemplateRef.current = template

      ghostRef.current?.dispose()
      const ghost = template.clone('ghost-preview', null)
      if (!ghost) return
      ghost.rotationQuaternion ??= new Quaternion()
      setMeshTranslucent(ghost, 0.35)
      ghost.setEnabled(false)
      ghostRef.current = ghost
    }

    void loadTemplate()

    return () => {
      cancelled = true
    }
  }, [scene, modelUrl])

  // Limpieza general al desmontar
  useEffect(() => {
    return () => {
      ghostRef.current?.dispose()
      templatesRef.current.forEach((mesh) => mesh.dispose())
      templatesRef.current.clear()
    }
  }, [])

  // Hit-test + retículo + actualización del fantasma cada frame
  useEffect(() => {
    const featuresManager = xr.baseExperience.featuresManager
    const hitTest = featuresManager.enableFeature(WebXRHitTest, 'latest') as WebXRHitTest

    const reticle = MeshBuilder.CreateDisc('reticle', { radius: 0.08 }, scene)
    reticle.rotation.x = Math.PI / 2
    const mat = new StandardMaterial('reticle-mat', scene)
    mat.diffuseColor = Color3.FromHexString('#3b82f6')
    mat.alpha = 0.6
    reticle.material = mat
    reticle.setEnabled(false)

    const obs = hitTest.onHitTestResultObservable.add((results) => {
      const hit = results[0] ?? null
      lastHitRef.current = hit
      reticle.setEnabled(!!hit)

      const ghost = ghostRef.current
      if (!hit) {
        ghost?.setEnabled(false)
        return
      }

      hit.transformationMatrix.getTranslationToRef(reticle.position)

      if (ghost) {
        const surfaceRotation = new Quaternion()
        ghost.setEnabled(true)
        hit.transformationMatrix.decompose(undefined, surfaceRotation, ghost.position)
        const yaw = Quaternion.RotationAxis(Vector3.Up(), rotationRadRef.current)
        ghost.rotationQuaternion = surfaceRotation.multiply(yaw)
        ghost.scaling.setAll(0.3)
      }
    })

    return () => {
      hitTest.onHitTestResultObservable.remove(obs)
      reticle.dispose()
      void featuresManager.disableFeature(WebXRHitTest.Name)
    }
  }, [scene, xr])

  // Tap para colocar: clona la plantilla actual con la rotación elegida
  useEffect(() => {
    const obs = scene.onPointerObservable.add((pointerInfo) => {
      if (pointerInfo.type !== PointerEventTypes.POINTERTAP) return

      const hit = lastHitRef.current
      const template = currentTemplateRef.current
      if (!hit || !template) return

      const position = new Vector3()
      const surfaceRotation = new Quaternion()
      hit.transformationMatrix.decompose(undefined, surfaceRotation, position)
      const yaw = Quaternion.RotationAxis(Vector3.Up(), rotationRadRef.current)

      const clone = template.clone(`${template.name}-instance`, null)
      if (!clone) return

      setMeshVisible(clone, true)
      clone.position = position
      clone.rotationQuaternion = surfaceRotation.multiply(yaw)
      clone.scaling.setAll(0.3)
    }, PointerEventTypes.POINTERTAP)

    return () => {
      scene.onPointerObservable.remove(obs)
    }
  }, [scene])

  return null
}
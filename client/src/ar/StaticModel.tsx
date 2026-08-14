import { useEffect } from 'react'
import { type Mesh, type Quaternion, type Vector3 } from '@babylonjs/core'

type Props = {
  template: Mesh
  position: Vector3
  rotationQuaternion: Quaternion
}

export function StaticModel({ template, position, rotationQuaternion }: Props) {
  useEffect(() => {
    // Clonar crea una jerarquía de mallas totalmente independiente
    // (transform propio), compartiendo solo geometría/material con
    // la plantilla — así el resto de instancias ya colocadas no se ven
    // afectadas.
    const clone = template.clone(`${template.name}-instance`, null)
    if (!clone) return

    clone.setEnabled(true)
    clone.position = position
    clone.rotationQuaternion = rotationQuaternion
    clone.scaling.setAll(0.3)

    return () => {
      clone.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [template])

  return null
}
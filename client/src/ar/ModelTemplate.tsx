import { Suspense, type MutableRefObject } from 'react'
import { useModel } from 'reactylon'
import { Mesh } from '@babylonjs/core'

type Props = {
  modelUrl: string
  templateRef: MutableRefObject<Mesh | null>
}

function ModelTemplateContent({ modelUrl, templateRef }: Props) {
  useModel(modelUrl, undefined, (model) => {
    const root = model.meshes[0] as Mesh
    // La plantilla nunca se muestra directamente: queda oculta y sirve
    // como origen para clonar cada instancia colocada en AR.
    root.setEnabled(false)
    templateRef.current = root
  })
  return null
}

export function ModelTemplate(props: Props) {
  return (
    <Suspense fallback={null}>
      <ModelTemplateContent {...props} />
    </Suspense>
  )
}
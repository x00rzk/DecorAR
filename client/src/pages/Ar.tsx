import { useRef, useState } from 'react'
import { Engine } from 'reactylon/web'
import { Scene } from 'reactylon'
import { Vector3 } from '@babylonjs/core'
import { PlacementController } from '../ar/PlacementController'
import { MODEL_OPTIONS } from '../ar/models'
import { ModelCarousel } from '../components/ModelCarousel'
import { RotationSlider } from '../components/RotationSlider'

function Ar() {
    const [selectedId, setSelectedId] = useState(MODEL_OPTIONS[0].id)
    const [rotationDegrees, setRotationDegrees] = useState(0)
    const overlayRef = useRef<HTMLDivElement>(null)

    const selectedModel = MODEL_OPTIONS.find((m) => m.id === selectedId) ?? MODEL_OPTIONS[0]

    return (
        <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
            <Engine forceWebGL>
                <Scene
                    xrDefaultExperienceOptions={{
                        uiOptions: {
                            sessionMode: 'immersive-ar',
                            referenceSpaceType: 'local-floor',
                        },
                        optionalFeatures: true,
                    }}
                >
                    <hemisphericLight name="light" direction={new Vector3(0, 1, 0)} />
                    <PlacementController
                        modelUrl={selectedModel.url}
                        rotationDegrees={rotationDegrees}
                        overlayRef={overlayRef}
                    />
                </Scene>
            </Engine>

            <div
                ref={overlayRef}
                className="pointer-events-none absolute w-full h-dvh flex flex-col justify-end gap-9"
            >
                <RotationSlider onChange={(e => setRotationDegrees(parseInt(e.target.value)))} />
                <ModelCarousel models={MODEL_OPTIONS} selectedId={selectedId} onSelect={setSelectedId} />
                <ModelCarousel models={MODEL_OPTIONS} selectedId={selectedId} onSelect={setSelectedId} />


            </div>
        </div>
    )
}

export default Ar
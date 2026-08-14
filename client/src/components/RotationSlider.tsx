import { type ChangeEvent } from "react"

type Props = {
  onChange?: (e:ChangeEvent<HTMLInputElement, HTMLInputElement>) => void
}

export function RotationSlider({ onChange }: Props) {
  return (<div className="pointer-events-auto w-full px-6 flex flex-col gap-4">
    <div className="w-full flex justify-between text-gray-50">
      <span>-180°</span>
      <span>0°</span>
      <span>180°</span>
    </div>
    <input type="range" min={-180} max={180} step={10} className="w-full accent-gray-600" onChange={onChange}/>
  </div>)
}

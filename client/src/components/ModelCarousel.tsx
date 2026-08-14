import type { ModelOption } from '../ar/models'

type Props = {
  models: ModelOption[]
  selectedId: string
  onSelect: (id: string) => void
}

export function ModelCarousel({ models, selectedId, onSelect }: Props) {
  return (
    <div className="pointer-events-auto gap-3 overflow-x-auto flex min-w-full">
      {models.map((model) => {
        const isSelected = model.id === selectedId
        return (
          <button
            key={model.id}
            onClick={() => onSelect(model.id)}
            className={`flex h-24 w-24 items-center justify-center rounded-xl shrink-0 bg-black/40 transition ${
              isSelected ? 'bg-black/25' : 'bg-black/40'}`}
          >
          <img src={model.thumbnail} alt={model.name} className="h-20 w-20 object-contain" />
          </button>
        )
      })}
    </div>
  )
}
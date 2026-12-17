import { Step } from '../../lib/types'
import RenderIf from '../RenderIf'
import { StepImagesGrid } from './StepImagesGrid'
import StepVideosGrid from './StepVideosGrid.tsx'
import { formatDurationToMinutesSeconds } from '../../lib/videoUtils'
import { StepsVizSnapshotCard } from './StepsVizSnapshotCard'
import { useCamera } from '../../lib/contexts/CameraContext'
import { useSinglePass } from '../../lib/contexts/SinglePassContext'

export const StepsGrid = () => {
  const {
    pass,
    passFiles,
    areImagesLoaded,
    areVideosLoaded,
    areSnapshotsLoaded,
  } = useSinglePass()

  const { selectedCamera } = useCamera()

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3">
      <RenderIf condition={selectedCamera !== ''}>
        <StepImagesGrid />
      </RenderIf>

      {pass.steps.map((step: Step) => {
        return (
          <div
            key={step.name}
            className="flex flex-col gap-1.5 min-w-[250px] max-w-[400px] p-4 bg-panel border border-line"
          >
            <div className="text-sm font-medium text-fg text-center mb-2">
              {step.name}
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col gap-1 whitespace-nowrap">
                <span className="eyebrow">Start</span>
                <span className="font-mono tabular-nums text-xs text-fg whitespace-nowrap">
                  {step.start.toLocaleTimeString()}
                </span>
              </div>
              <div className="shrink-0 px-1 text-base text-fg-subtle">→</div>
              <div className="flex flex-col gap-1 whitespace-nowrap">
                <span className="eyebrow">End</span>
                <span className="font-mono tabular-nums text-xs text-fg whitespace-nowrap">
                  {step.end.toLocaleTimeString()}
                </span>
              </div>
            </div>
            <div className="font-mono tabular-nums text-xs text-fg-muted text-center px-2 py-1 bg-ground rounded-xs">
              {formatDurationToMinutesSeconds(step.start, step.end)}
            </div>

            <StepVideosGrid step={step} />
          </div>
        )
      })}

      <StepsVizSnapshotCard />

      <RenderIf
        condition={!areImagesLoaded || !areVideosLoaded || !areSnapshotsLoaded}
      >
        <div
          className="flex flex-col gap-1.5 min-w-[250px] max-w-[400px] p-4 bg-panel border border-line animate-pulse"
          style={{ order: 1000 }}
        >
          <div className="text-sm font-medium text-fg text-center mb-2">
            Loading pass files
          </div>
          <div className="text-fg-muted py-18 text-center">
            {passFiles.length} files downloaded
          </div>
        </div>
      </RenderIf>
    </div>
  )
}

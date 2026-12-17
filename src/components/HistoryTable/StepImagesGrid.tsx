import { getBeforeAfterImages } from '../../lib/passUtils'
import { formatTimeDifference } from '../../lib/videoUtils'
import ImageDisplay from '../ImageDisplay'
import { useCamera } from '../../lib/contexts/CameraContext'
import { useModal, ModalType } from '../../lib/contexts/ModalContext'
import { useEffect, useState } from 'react'
import { useSinglePass } from '../../lib/contexts/SinglePassContext'
import { BinaryDataFile } from '../../lib/BinaryDataFile'

export const StepImagesGrid = () => {
  const { pass, images, areImagesLoaded } = useSinglePass()
  const { selectedCamera } = useCamera()
  const { openModal } = useModal()

  const [before, setBefore] = useState<BinaryDataFile | null>(null)
  const [after, setAfter] = useState<BinaryDataFile | null>(null)

  useEffect(() => {
    const { beforeImage, afterImage } = getBeforeAfterImages(
      pass,
      images,
      selectedCamera
    )

    if (beforeImage && !before) {
      setBefore(beforeImage)
    }

    if (afterImage && !after) {
      setAfter(afterImage)
    }
  }, [pass, images, selectedCamera, before, after])

  if (!before && !after && areImagesLoaded) {
    return (
      <div className="flex flex-col gap-1.5 min-w-[250px] max-w-[400px] p-4 bg-panel border border-line order-none">
        <div className="flex h-full items-center justify-center bg-ground rounded-xs p-3 text-fg-subtle text-sm">
          No images captured during this pass
        </div>
      </div>
    )
  }

  return (
    <>
      {before && (
        <div className="flex flex-col gap-1.5 min-w-[250px] max-w-[400px] p-4 bg-panel border border-line -order-1">
          <div className="text-sm font-medium text-fg text-center mb-2">
            Start Image
          </div>
          <div className="font-mono tabular-nums text-xs text-fg-muted text-center px-2 py-1 bg-ground rounded-xs">
            {before.timeRequested?.toLocaleTimeString()}
            <span className="text-xs text-fg-subtle ml-2">
              (
              {formatTimeDifference(
                before.timeRequested?.getTime() || pass.start.getTime(),
                pass.start.getTime()
              )}{' '}
              from start)
            </span>
          </div>

          <div
            className="flex items-center gap-1 mt-3 w-full overflow-hidden cursor-pointer rounded-sm transition-opacity hover:opacity-85"
            onClick={() =>
              openModal({
                type: ModalType.BEFORE_AFTER,
                beforeImage: before,
                afterImage: after,
              })
            }
          >
            <ImageDisplay binaryData={before} />
          </div>
        </div>
      )}

      {after && after !== before && (
        <div className="flex flex-col gap-1.5 min-w-[250px] max-w-[400px] p-4 bg-panel border border-line order-[999]">
          <div className="text-sm font-medium text-fg text-center mb-2">
            End Image
          </div>
          <div className="font-mono tabular-nums text-xs text-fg-muted text-center px-2 py-1 bg-ground rounded-xs">
            {after.timeRequested?.toLocaleTimeString()}
            <span className="text-xs text-fg-subtle ml-2">
              (
              {formatTimeDifference(
                pass.end.getTime(),
                after.timeRequested?.getTime() || pass.end.getTime()
              )}{' '}
              before end)
            </span>
          </div>

          <div
            className="flex items-center gap-1 mt-3 w-full overflow-hidden cursor-pointer rounded-sm transition-opacity hover:opacity-85"
            onClick={() =>
              openModal({
                type: ModalType.BEFORE_AFTER,
                beforeImage: before,
                afterImage: after,
              })
            }
          >
            <ImageDisplay binaryData={after} />
          </div>
        </div>
      )}
    </>
  )
}

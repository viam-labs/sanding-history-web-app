import React from 'react'
import { BinaryDataFile } from '../lib/BinaryDataFile'
import ImageDisplay from './ImageDisplay'
import { ModalCloseButton, ModalOverlay } from './Modal'

interface BeforeAfterModalProps {
  beforeImage: BinaryDataFile | null
  afterImage: BinaryDataFile | null
  onClose: () => void
}

const BeforeAfterModal: React.FC<BeforeAfterModalProps> = ({
  beforeImage,
  afterImage,
  onClose,
}) => {
  React.useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [])

  if (!beforeImage && !afterImage) {
    return null
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div className="flex w-[95%] max-w-[1200px] max-h-[90vh] flex-col overflow-hidden rounded-xs border border-line bg-panel">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="m-0 text-lg font-medium text-fg">
            Before & After Comparison
          </h3>
          <ModalCloseButton onClick={onClose} />
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid h-full grid-cols-1 gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-3">
              <h4 className="eyebrow m-0 pb-2 text-center">Before</h4>
              {beforeImage ? (
                <div className="flex flex-1 flex-col gap-3">
                  <ImageDisplay
                    binaryData={beforeImage}
                    className="w-full max-h-[400px]! cursor-pointer rounded-sm border border-line object-contain"
                    alt="Before image"
                  />
                  <div className="rounded-xs border border-line bg-ground px-3 py-2 font-mono text-[13px] tabular-nums text-fg-muted">
                    <p>{beforeImage.timeRequested?.toLocaleString()}</p>
                  </div>
                </div>
              ) : (
                <div className="flex h-[300px] w-full items-center justify-center rounded-xs border border-dashed border-line bg-ground">
                  <div className="text-center text-sm text-fg-subtle">
                    No before image available
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="eyebrow m-0 pb-2 text-center">After</h4>
              {afterImage ? (
                <div className="flex flex-1 flex-col gap-3">
                  <ImageDisplay
                    binaryData={afterImage}
                    className="w-full max-h-[400px]! cursor-pointer rounded-sm border border-line object-contain"
                    alt="After image"
                  />
                  <div className="rounded-xs border border-line bg-ground px-3 py-2 font-mono text-[13px] tabular-nums text-fg-muted">
                    <p>{afterImage.timeRequested?.toLocaleString()}</p>
                  </div>
                </div>
              ) : (
                <div className="flex h-[300px] w-full items-center justify-center rounded-xs border border-dashed border-line bg-ground">
                  <div className="text-center text-sm text-fg-subtle">
                    No after image available
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ModalOverlay>
  )
}

export default BeforeAfterModal

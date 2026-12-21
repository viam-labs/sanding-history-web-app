import React, { useRef, useState, useEffect } from 'react'

import { useViamClients } from '../lib/contexts/ViamClientContext'
import VideoShareButtons from './VideoShareButtons'
import { BinaryDataFile } from '../lib/BinaryDataFile'
import { ModalCloseButton, ModalOverlay } from './Modal'
import Spinner from './Spinner'

interface VideoModalProps {
  selectedVideo: BinaryDataFile | null
  onClose: () => void
}

const VideoModal: React.FC<VideoModalProps> = ({ selectedVideo, onClose }) => {
  const { viamClient } = useViamClients()

  const videoRef = useRef<HTMLVideoElement>(null)

  const [modalVideoUrl, setModalVideoUrl] = useState<string | null>(null)
  const [loadingModalVideo, setLoadingModalVideo] = useState(false)

  const videoPageURL = React.useMemo(() => {
    if (!selectedVideo) {
      return ''
    }

    const videoId = selectedVideo.binaryDataId.split('/').pop()
    const fileName = selectedVideo.fileName
    const baseUrl = `${window.location.origin}${window.location.pathname}`

    return `${baseUrl}#/videos/${videoId}?name=${encodeURIComponent(fileName)}`
  }, [selectedVideo])

  const closeVideoModal = () => {
    setModalVideoUrl(null)
    onClose()
  }

  // Fetch video when selectedVideo changes
  useEffect(() => {
    if (selectedVideo) {
      const fetchVideoURL = async () => {
        setLoadingModalVideo(true)
        try {
          console.log(
            'creating signed URL for video',
            selectedVideo.binaryDataId
          )
          const url = await viamClient.dataClient.createBinaryDataSignedURL(
            selectedVideo.binaryDataId,
            60
          )
          setModalVideoUrl(url)
        } catch (error) {
          console.error('Error creating signed URL for video:', error)
        } finally {
          setLoadingModalVideo(false)
        }
      }

      fetchVideoURL()
    }
  }, [selectedVideo, viamClient])

  if (!selectedVideo) {
    return null
  }

  return (
    <ModalOverlay onClose={closeVideoModal}>
      <div className="w-[90%] max-w-[600px] max-h-[90vh] overflow-hidden rounded-xs border border-line bg-panel">
        <div className="flex items-center justify-end border-b border-line px-5 py-4">
          <ModalCloseButton onClick={closeVideoModal} />
        </div>

        <div className="p-5">
          <div className="relative mb-5 flex h-[300px] flex-col items-center justify-center overflow-hidden rounded-sm bg-black text-fg-muted">
            {loadingModalVideo ? (
              <>
                <div className="mb-2.5">
                  <Spinner size="32px" />
                </div>
                <p>Loading video...</p>
              </>
            ) : modalVideoUrl ? (
              <video
                ref={videoRef}
                controls
                autoPlay
                src={modalVideoUrl}
                className="h-full w-full rounded-sm object-contain"
                onError={(e) => {
                  console.error('Video playback error:', e)
                  alert('Error playing video')
                }}
              />
            ) : (
              <>
                <div className="mb-2.5">
                  <Spinner size="32px" />
                </div>
                <p>Loading video...</p>
              </>
            )}
          </div>

          <div className="flex flex-col gap-3 text-sm text-fg-muted">
            <VideoShareButtons baseUrl={videoPageURL} videoRef={videoRef}>
              <a
                href={videoPageURL}
                className="text-accent hover:text-accent-hover"
                target="_blank"
                title="Go to the video's detail page"
                rel="noreferrer"
              >
                Go to video
              </a>
            </VideoShareButtons>

            <p>
              <strong className="font-medium text-fg">File:</strong>{' '}
              {selectedVideo.uri ? (
                <a
                  href={selectedVideo.uri}
                  download={
                    selectedVideo.fileName?.split('/').pop() || 'video.mp4'
                  }
                  className="cursor-pointer font-mono text-accent underline underline-offset-2 hover:text-accent-hover"
                >
                  {selectedVideo.fileName || 'Unknown'}
                </a>
              ) : (
                selectedVideo.fileName || 'Unknown'
              )}
            </p>
          </div>
        </div>
      </div>
    </ModalOverlay>
  )
}

export default VideoModal

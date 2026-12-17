import React, { useRef, useState, useEffect } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'

import { useViamClients } from './lib/contexts/ViamClientContext'
import VideoShareButtons from './components/VideoShareButtons'

function VideoDetailPage() {
  const { videoId } = useParams<{ videoId: string }>()
  const [searchParams] = useSearchParams()
  const { locationId, machineName, organizationId, viamClient } =
    useViamClients()

  const videoRef = useRef<HTMLVideoElement>(null)

  const [signedUrl, setSignedUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fileName = searchParams.get('name')
  const videoStartingLocation = searchParams.get('loc')

  useEffect(() => {
    const fetchSignedUrl = async () => {
      try {
        if (!videoId) {
          setError('Video ID is required')
          return
        }
        setLoading(true)
        const urlPath = `${organizationId}/${locationId}/${videoId}`
        const url = await viamClient.dataClient.createBinaryDataSignedURL(
          urlPath,
          60
        )
        setSignedUrl(url)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load video')
        console.error('Error fetching signed URL:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchSignedUrl()
  }, [viamClient, videoId, locationId, organizationId])

  const setVideoStartingLocation = () => {
    if (videoStartingLocation && videoRef.current) {
      const timestamp = parseFloat(videoStartingLocation)
      if (!isNaN(timestamp)) {
        videoRef.current.currentTime = timestamp
      }
    }
  }

  useEffect(setVideoStartingLocation, [videoStartingLocation])

  return (
    <div className="p-5 w-full h-full flex flex-col gap-2">
      <Link to="/" className="text-accent hover:text-accent-hover">
        Go to sanding history
      </Link>

      <h2 className="mt-2 text-2xl text-fg">Sanding video</h2>
      <p>
        <span className="font-medium text-fg-muted">Location:</span>{' '}
        <span className="font-mono">{locationId}</span>
      </p>
      <p>
        <span className="font-medium text-fg-muted">Machine:</span>{' '}
        <span className="font-mono">{machineName}</span>
      </p>
      {fileName ? (
        <p>
          <span className="font-medium text-fg-muted">File name:</span>{' '}
          <span className="font-mono">{fileName}</span>
        </p>
      ) : (
        <p>
          <span className="font-medium text-fg-muted">File ID:</span>{' '}
          <span className="font-mono">{videoId}</span>
        </p>
      )}

      {loading && <p className="text-fg-muted">Loading video...</p>}
      {error && <p className="text-danger">Error: {error}</p>}

      {signedUrl && !loading && !error && (
        <React.Fragment>
          <video
            ref={videoRef}
            src={signedUrl}
            controls
            className="w-full max-w-[1000px] aspect-video rounded-sm bg-black"
            onLoadedMetadata={setVideoStartingLocation}
          />

          <div className="mt-2">
            <VideoShareButtons
              baseUrl={window.location.href}
              videoRef={videoRef}
            />
          </div>
        </React.Fragment>
      )}
    </div>
  )
}

export default VideoDetailPage

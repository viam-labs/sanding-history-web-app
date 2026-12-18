import { useViamClients } from '../lib/contexts/ViamClientContext'
import VideoStoreSelector from './VideoStoreSelector'
import { useCamera } from '../lib/contexts/CameraContext'
import { useVideoStore } from '../lib/contexts/VideoStoreContext'
import { SyncDelayIndicator } from './SyncDelayIndicator'

export const ResourceSelection: React.FC = () => {
  const { robotClient, machineName } = useViamClients()
  const { selectedCamera, cameraComponentNames, setSelectedCamera } =
    useCamera()
  const { setVideoStoreClient } = useVideoStore()
  return (
    <div className="flex gap-8">
      {machineName && (
        <div className="mb-4">
          <div className="eyebrow mb-2">Machine name</div>
          <div>
            <span className="inline-block border border-line bg-panel px-3 py-2 rounded-xs font-mono text-[13px] leading-5 text-fg">
              {machineName}
            </span>
          </div>
        </div>
      )}

      <VideoStoreSelector onVideoStoreSelected={setVideoStoreClient} />

      <div className="mb-4">
        <label htmlFor="camera-select" className="eyebrow mb-2 block">
          Select camera resource
        </label>
        {!robotClient ? (
          <div className="flex items-center h-[38px] text-sm text-fg-subtle">
            Connect to a robot to select a camera
          </div>
        ) : cameraComponentNames.length > 0 ? (
          <select
            id="camera-select"
            value={selectedCamera}
            onChange={(e) => {
              setSelectedCamera(e.target.value)
              localStorage.setItem('selectedCamera', e.target.value)
            }}
            className="field"
          >
            <option value="">Select a camera resource</option>
            {cameraComponentNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        ) : (
          <div className="flex items-center h-[38px] text-sm text-fg-subtle">
            No camera resources found
          </div>
        )}
      </div>

      <div className="ml-auto">
        <SyncDelayIndicator />
      </div>
    </div>
  )
}

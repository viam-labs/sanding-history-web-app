import { useEffect, useMemo, useState } from 'react'
import { Pass, RobotConfigMetadata } from '../../lib/types'
import { getExecutionTimeMs } from '../../lib/passUtils'
import {
  CONFIG_HISTORY_ENABLED,
  downloadRobotConfig,
  getPassConfigComparison,
  getRobotConfigAtTime,
} from '../../lib/configUtils'
import { usePass } from '../../lib/contexts/PassContext'
import { useViamClients } from '../../lib/contexts/ViamClientContext'
import { usePagination } from '../../lib/contexts/PaginationContext'
import { useSinglePass } from '../../lib/contexts/SinglePassContext.tsx'
import { SandingSpeed } from './SandingSpeed'

export interface PassInfoProps {
  configMetadata: Map<string, RobotConfigMetadata>
  loadingConfigMetadata: boolean
  setConfigMetadata: React.Dispatch<
    React.SetStateAction<Map<string, RobotConfigMetadata>>
  >
  fetchConfigMetadata: (pass: Pass, prevPass: Pass) => void
}

export const PassInfo: React.FC<PassInfoProps> = ({
  configMetadata,
  setConfigMetadata,
  loadingConfigMetadata,
  fetchConfigMetadata,
}: PassInfoProps) => {
  const { pass } = useSinglePass()
  const { groupedPasses } = usePagination()
  const {
    build_info: buildInfo,
    pass_mode: passMode,
    sanding_distance_mm: sandingDistanceMm,
  } = pass
  const { partId } = usePass()
  const { viamClient, machineId } = useViamClients()

  // Compute config comparison outside of render
  const { prevPass, configChanged } = useMemo(() => {
    const flatPasses = Object.values(groupedPasses).flat()
    return getPassConfigComparison(pass, flatPasses, configMetadata)
  }, [pass, groupedPasses, configMetadata])

  const [downloadingConfig, setDownloadingConfig] = useState<boolean>(false)

  const handleDownloadConfig = async (pass: Pass) => {
    if (!partId) {
      alert('Unable to download config: missing required information')
      return
    }

    const passId = pass.pass_id

    // Add to downloading state
    setDownloadingConfig(true)

    try {
      // Fetch the config that was active at the pass start time
      const result = await getRobotConfigAtTime(viamClient, partId, pass.start)

      if (!result) {
        alert('No configuration found for this time period')
        return
      }

      // Store metadata for display (if not already stored)
      if (!configMetadata.has(passId)) {
        setConfigMetadata((prev) => new Map(prev).set(passId, result.metadata))
      }

      // Download the config
      downloadRobotConfig(
        result.config,
        passId,
        result.metadata.configTimestamp,
        machineId
      )
    } catch (error) {
      console.error('Error downloading config:', error)
      alert('Failed to download configuration. Please try again.')
    } finally {
      // Remove from downloading state
      setDownloadingConfig(false)
    }
  }

  // Trigger fetch in useEffect instead of during render
  useEffect(() => {
    if (
      prevPass &&
      !configMetadata.has(prevPass.pass_id) &&
      !loadingConfigMetadata
    ) {
      fetchConfigMetadata(pass, prevPass)
    }
  }, [
    prevPass,
    configMetadata,
    loadingConfigMetadata,
    fetchConfigMetadata,
    pass,
  ])

  return (
    <div className="flex gap-8">
      <div>
        <div className="flex items-center mb-3">
          <h4 className="m-0 text-sm font-medium text-fg">Pass details</h4>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {passMode !== undefined && (
            <div className="flex flex-col gap-1.5">
              <span className="eyebrow">Mode</span>
              <span className="inline-block px-2 py-1 border border-line rounded-xs font-mono tabular-nums text-xs text-fg break-all">
                {passMode}
              </span>
            </div>
          )}

          {sandingDistanceMm !== undefined && (
            <div className="flex flex-col gap-1.5">
              <span className="eyebrow">Sanding Distance</span>
              <span className="inline-block px-2 py-1 border border-line rounded-xs font-mono tabular-nums text-xs text-fg break-all">
                {sandingDistanceMm >= 1000
                  ? `${(sandingDistanceMm / 1000).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 })} m`
                  : `${sandingDistanceMm.toFixed(1)} mm`}
              </span>
            </div>
          )}

          <SandingSpeed
            execMs={getExecutionTimeMs(pass)}
            sandingDistanceMm={sandingDistanceMm}
          />
        </div>
      </div>
      <div>
        <div className="flex items-center mb-3">
          <h4 className="m-0 text-sm font-medium text-fg">Build information</h4>
        </div>

        {buildInfo?.version ||
        buildInfo?.git_revision ||
        buildInfo?.date_compiled ? (
          <div className="flex flex-wrap items-end gap-2">
            {buildInfo?.version && (
              <div className="flex flex-col gap-1.5">
                <span className="eyebrow">Version</span>
                <span className="inline-block px-2 py-1 border border-line rounded-xs font-mono tabular-nums text-xs text-fg break-all">
                  {buildInfo?.version}
                </span>
              </div>
            )}

            {buildInfo?.git_revision && (
              <div className="flex flex-col gap-1.5">
                <span className="eyebrow">Git revision</span>
                <span className="inline-block px-2 py-1 border border-line rounded-xs font-mono tabular-nums text-xs text-fg break-all">
                  {buildInfo?.git_revision}
                </span>
              </div>
            )}

            {buildInfo?.date_compiled && (
              <div className="flex flex-col gap-1.5">
                <span className="eyebrow">Date compiled</span>
                <span className="inline-block px-2 py-1 border border-line rounded-xs font-mono tabular-nums text-xs text-fg break-all">
                  {buildInfo?.date_compiled}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-xs text-fg-muted py-1">
            Build information not available for this run.
          </div>
        )}
      </div>
      {CONFIG_HISTORY_ENABLED && (
        <div>
          <div className="flex items-center mb-3">
            <h4 className="m-0 text-sm font-medium text-fg">
              Config information
            </h4>
            {configChanged && (
              <div className="ml-3 text-xs text-info bg-info/10 border border-info/30 px-2 py-0.5 rounded-xs font-medium">
                Config changed since last run
              </div>
            )}
          </div>

          {loadingConfigMetadata ? (
            <div className="flex items-center gap-2 mb-3 text-fg-muted text-sm">
              <div className="w-4 h-4 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
              Loading config info...
            </div>
          ) : configMetadata.has(pass.pass_id) ? (
            <div className="flex flex-wrap items-end gap-2 mb-3">
              {(() => {
                const metadata = configMetadata.get(pass.pass_id)!
                return (
                  <>
                    <div className="flex flex-col gap-1.5">
                      <span className="eyebrow">Timestamp</span>
                      <span className="inline-block px-2 py-1 border border-line rounded-xs font-mono tabular-nums text-xs text-fg break-all">
                        {metadata.configTimestamp.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <button
                        onClick={() => handleDownloadConfig(pass)}
                        disabled={downloadingConfig}
                        className={`px-3 py-1.5 text-xs rounded-xs transition-colors duration-200 flex items-center gap-1.5 ${
                          downloadingConfig
                            ? 'border border-line bg-panel text-fg-subtle cursor-not-allowed'
                            : 'border border-line bg-panel text-fg hover:border-accent hover:text-accent cursor-pointer'
                        }`}
                      >
                        {downloadingConfig ? (
                          <>
                            <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            Downloading...
                          </>
                        ) : (
                          <>Download config</>
                        )}
                      </button>
                    </div>
                  </>
                )
              })()}
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}

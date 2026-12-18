import './AppInterface.css'
import { useParams, Link } from 'react-router-dom'
import { useState, useEffect, useCallback } from 'react'
import { usePass } from './lib/contexts/PassContext'
import { useViamClients } from './lib/contexts/ViamClientContext'
import { CameraProvider } from './lib/contexts/CameraContext'
import { VideoStoreProvider } from './lib/contexts/VideoStoreContext'
import {
  SinglePassProvider,
  useSinglePass,
} from './lib/contexts/SinglePassContext'
import { PassInfo } from './components/HistoryTable/PassInfo'
import { StepsGrid } from './components/HistoryTable/StepsGrid'
import { Diagnosis } from './components/HistoryTable/Diagnosis'
import { PassFiles } from './components/HistoryTable/PassFiles'
import RenderIf from './components/RenderIf'
import { StatusBadge } from './components/StatusBadge'
import {
  CONFIG_HISTORY_ENABLED,
  getRobotConfigAtTime,
  getPassConfigComparison,
} from './lib/configUtils'
import { Pass, RobotConfigMetadata } from './lib/types'
import { ResourceSelection } from './components/ResouceSelection'

function SinglePassPageContent() {
  const { pass, fetchStepFiles, fetchAllPassFiles } = useSinglePass()
  const { partId, passSummaries } = usePass()
  const { viamClient } = useViamClients()

  const [configMetadata, setConfigMetadata] = useState<
    Map<string, RobotConfigMetadata>
  >(new Map())
  const [loadingConfigMetadata, setLoadingConfigMetadata] = useState<
    Set<string>
  >(new Set())

  //TODO: move fetching config metadata into a context so the function can be used by the Row and SinglePassPage components
  const fetchConfigMetadata = useCallback(
    async (currentPass: Pass, prevPass: Pass | null) => {
      if (!partId || !CONFIG_HISTORY_ENABLED) return

      const passId = currentPass.pass_id
      const prevPassId = prevPass?.pass_id
      const idsToLoad = [passId]
      if (prevPassId && !configMetadata.has(prevPassId)) {
        idsToLoad.push(prevPassId)
      }

      setLoadingConfigMetadata((prev) => new Set([...prev, ...idsToLoad]))

      try {
        const promises = [
          getRobotConfigAtTime(viamClient, partId, currentPass.start),
        ]
        if (prevPass) {
          promises.push(
            getRobotConfigAtTime(viamClient, partId, prevPass.start)
          )
        }

        const results = await Promise.all(promises)

        const newMetadatas = new Map<string, RobotConfigMetadata>()
        if (results[0]) {
          newMetadatas.set(passId, results[0].metadata)
        }
        if (prevPassId && results[1]) {
          newMetadatas.set(prevPassId, results[1].metadata)
        }

        if (newMetadatas.size > 0) {
          setConfigMetadata((prev) => new Map([...prev, ...newMetadatas]))
        }
      } catch (error) {
        console.error('Error fetching config metadata:', error)
      } finally {
        setLoadingConfigMetadata((prev) => {
          const newSet = new Set(prev)
          idsToLoad.forEach((id) => newSet.delete(id))
          return newSet
        })
      }
    },
    [partId, viamClient]
  )

  useEffect(() => {
    fetchStepFiles()
    fetchAllPassFiles()

    if (partId) {
      const { prevPass } = getPassConfigComparison(
        pass,
        passSummaries,
        new Map()
      )
      fetchConfigMetadata(pass, prevPass)
    }
    // Run once when the pass or partId changes
  }, [pass.pass_id, partId])

  return (
    <div>
      <div className="flex flex-col gap-4 p-4">
        <RenderIf condition={pass.build_info !== undefined}>
          <PassInfo
            configMetadata={configMetadata}
            loadingConfigMetadata={loadingConfigMetadata.has(pass.pass_id)}
            setConfigMetadata={setConfigMetadata}
            fetchConfigMetadata={fetchConfigMetadata}
          />
        </RenderIf>
        <StepsGrid />

        <Diagnosis />

        <div className="flex">
          <div className="flex-[2_1_0%] min-w-0">
            <PassFiles />
          </div>
        </div>
      </div>
    </div>
  )
}

function SinglePassPage() {
  const { passId } = useParams<{ passId: string }>()
  const { passSummaries } = usePass()

  const pass = passSummaries.find((p) => p.pass_id === passId)

  if (!pass) {
    return (
      <div className="p-5 w-full">
        <Link to="/" className="text-accent hover:text-accent-hover text-sm">
          ← Back to sanding history
        </Link>
        {passSummaries.length === 0 ? (
          <div className="mt-4 text-fg-muted">Loading pass data...</div>
        ) : (
          <div className="mt-4 text-danger">
            Pass not found: <code>{passId}</code>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center gap-4 flex-wrap sticky top-0 z-10 px-6 h-14 border-b border-line bg-ground/90 backdrop-blur">
        <Link
          to="/"
          className="font-mono text-[12px] uppercase tracking-[0.12em] text-accent hover:text-accent-hover shrink-0"
        >
          ← Sanding history
        </Link>
        <span className="h-5 w-px bg-line" aria-hidden="true" />
        <div className="font-mono text-sm text-fg">
          Pass {pass.pass_id.substring(0, 8)}
        </div>
        <StatusBadge pass={pass} isIncomplete={false} />
        <div className="font-mono tabular-nums text-xs text-fg-muted">
          {pass.start.toLocaleString()} – {pass.end.toLocaleTimeString()}
        </div>
      </header>

      <main className="w-full min-w-0 max-w-[1920px] mx-auto px-2 sm:px-4 md:px-6 lg:px-8 pt-6 flex flex-col gap-6">
        <CameraProvider>
          <VideoStoreProvider>
            <SinglePassProvider pass={pass} isIncomplete={false}>
              <ResourceSelection />
              <SinglePassPageContent />
            </SinglePassProvider>
          </VideoStoreProvider>
        </CameraProvider>
      </main>
    </div>
  )
}

export default SinglePassPage

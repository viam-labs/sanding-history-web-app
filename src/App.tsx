import './AppInterface.css'
import { CameraProvider } from './lib/contexts/CameraContext'
import { VideoStoreProvider } from './lib/contexts/VideoStoreContext'
import { lazy } from 'react'
import { ResourceSelection } from './components/ResouceSelection'
import { Pagination } from './components/HistoryTable/Pagination'

const HistoryTable = lazy(() => import('./components/HistoryTable'))

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center gap-4 flex-wrap sticky top-0 z-10 px-6 h-14 border-b border-line bg-ground/90 backdrop-blur">
        <div className="flex items-center gap-3 font-mono text-[13px] uppercase tracking-[0.12em] text-fg">
          <span className="size-2 bg-accent" aria-hidden="true" />
          Sanding history
        </div>
      </header>

      <main className="w-full min-w-0 max-w-[1920px] mx-auto px-2 sm:px-4 md:px-6 lg:px-8 pt-6">
        <section className="flex flex-col gap-6">
          <CameraProvider>
            <VideoStoreProvider>
              <ResourceSelection />
              <HistoryTable />
            </VideoStoreProvider>
          </CameraProvider>
        </section>
      </main>

      <Pagination />
    </div>
  )
}

export default App

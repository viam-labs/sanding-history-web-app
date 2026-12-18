import { usePagination } from '../../lib/contexts/PaginationContext'

export const Pagination: React.FC = () => {
  const { currentPage, totalPages, changePage, currentPassSummaries } =
    usePagination()
  if (currentPassSummaries.length === 0) {
    return null
  }
  return (
    <div className="flex justify-center px-4 pt-8 pb-12">
      <div className="flex flex-wrap justify-center gap-1">
        <button
          className="min-w-9 h-9 px-3 border border-line bg-panel font-mono text-xs text-fg-muted transition-colors duration-150 enabled:hover:text-fg enabled:hover:border-fg-subtle disabled:opacity-40 disabled:cursor-not-allowed"
          disabled={currentPage === 1}
          onClick={() => changePage(1)}
        >
          &laquo; First
        </button>
        <button
          className="min-w-9 h-9 px-3 border border-line bg-panel font-mono text-xs text-fg-muted transition-colors duration-150 enabled:hover:text-fg enabled:hover:border-fg-subtle disabled:opacity-40 disabled:cursor-not-allowed"
          disabled={currentPage === 1}
          onClick={() => changePage(currentPage - 1)}
        >
          &lt; Prev
        </button>

        {(() => {
          const pages = []
          const maxVisible = 5
          let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2))
          const endPage = Math.min(totalPages, startPage + maxVisible - 1)

          if (endPage - startPage + 1 < maxVisible) {
            startPage = Math.max(1, endPage - maxVisible + 1)
          }

          for (let i = startPage; i <= endPage; i++) {
            pages.push(
              <button
                key={i}
                className={
                  currentPage === i
                    ? 'min-w-9 h-9 px-3 border border-accent bg-accent font-mono text-xs text-on-accent'
                    : 'min-w-9 h-9 px-3 border border-line bg-panel font-mono text-xs text-fg-muted transition-colors duration-150 enabled:hover:text-fg enabled:hover:border-fg-subtle disabled:opacity-40 disabled:cursor-not-allowed'
                }
                aria-current={currentPage === i ? 'page' : undefined}
                onClick={() => changePage(i)}
              >
                {i}
              </button>
            )
          }
          return pages
        })()}

        <button
          className="min-w-9 h-9 px-3 border border-line bg-panel font-mono text-xs text-fg-muted transition-colors duration-150 enabled:hover:text-fg enabled:hover:border-fg-subtle disabled:opacity-40 disabled:cursor-not-allowed"
          disabled={currentPage === totalPages}
          onClick={() => changePage(currentPage + 1)}
        >
          Next &gt;
        </button>
        <button
          className="min-w-9 h-9 px-3 border border-line bg-panel font-mono text-xs text-fg-muted transition-colors duration-150 enabled:hover:text-fg enabled:hover:border-fg-subtle disabled:opacity-40 disabled:cursor-not-allowed"
          disabled={currentPage === totalPages}
          onClick={() => changePage(totalPages)}
        >
          Last &raquo;
        </button>
      </div>
    </div>
  )
}

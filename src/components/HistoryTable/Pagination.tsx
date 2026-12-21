import { usePagination } from '../../lib/contexts/PaginationContext'

const PAGE_BUTTON = 'min-w-9 h-9 px-3 font-mono text-xs'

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
          className={`${PAGE_BUTTON} btn-secondary`}
          disabled={currentPage === 1}
          onClick={() => changePage(1)}
        >
          &laquo; First
        </button>
        <button
          className={`${PAGE_BUTTON} btn-secondary`}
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
                className={`${PAGE_BUTTON} ${currentPage === i ? 'btn-primary' : 'btn-secondary'}`}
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
          className={`${PAGE_BUTTON} btn-secondary`}
          disabled={currentPage === totalPages}
          onClick={() => changePage(currentPage + 1)}
        >
          Next &gt;
        </button>
        <button
          className={`${PAGE_BUTTON} btn-secondary`}
          disabled={currentPage === totalPages}
          onClick={() => changePage(totalPages)}
        >
          Last &raquo;
        </button>
      </div>
    </div>
  )
}

const Spinner = ({ size = '28px' }: { size?: string }) => (
  <span
    className="inline-block rounded-full border-2 border-line border-t-accent animate-spin"
    style={{ width: size, height: size }}
  />
)

export default Spinner

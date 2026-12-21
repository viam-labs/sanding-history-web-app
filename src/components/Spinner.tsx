const TONES = {
  accent: 'border-line border-t-accent',
  current: 'border-current border-t-transparent',
}

const Spinner = ({
  size = '28px',
  tone = 'accent',
}: {
  size?: string
  tone?: keyof typeof TONES
}) => (
  <span
    className={`inline-block shrink-0 rounded-full border-2 animate-spin ${TONES[tone]}`}
    style={{ width: size, height: size }}
  />
)

export default Spinner

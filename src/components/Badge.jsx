// Cover art, drawn per provider. Each pattern takes [name, main, second, dark].
// Give a course an `image` to show a real badge file instead.

const wrap = (text, max) => {
  const lines = ['']
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1]
    if (last && (last + ' ' + word).length > max) lines.push(word)
    else lines[lines.length - 1] = last ? `${last} ${word}` : word
  }
  if (lines.length > 4) return [...lines.slice(0, 3), `${lines[3]}…`]
  return lines
}

const FONT = { fontFamily: "'Roboto Variable', sans-serif" }

function Lines({ text, x, y, size = 24, max = 17, fill = '#fff', anchor = 'start', up = false, weight = 400 }) {
  const lines = wrap(text, max)
  const top = up ? y - (lines.length - 1) * size * 1.16 : y
  return (
    <text x={x} y={top} fill={fill} fontSize={size} textAnchor={anchor} fontWeight={weight} style={FONT}>
      {lines.map((l, i) => <tspan key={i} x={x} dy={i ? size * 1.16 : 0}>{l}</tspan>)}
    </text>
  )
}

const range = (n) => Array.from({ length: n }, (_, i) => i)

const PATTERNS = {
  wave: ({ a, b, d, title, short }, id) => (
    <>
      <defs><clipPath id={id}><rect x="10" y="66" width="248" height="192" rx="16" /></clipPath></defs>
      <rect width="268" height="268" fill={a} />
      <text x="16" y="45" fontSize="30" fontWeight="800" fill={d} style={FONT}>{short}</text>
      <g clipPath={`url(#${id})`}>
        <rect x="10" y="66" width="248" height="192" fill={b} />
        <path d="M10 66H214C180 92 120 104 10 98Z" fill={d} />
        <path d="M10 112C80 104 120 150 170 118S230 74 258 78V112C220 108 200 150 160 158S70 134 10 146Z" fill="#fff" opacity=".68" />
        <path d="M10 146C80 134 120 160 160 158S220 124 258 130V164C210 154 170 196 120 190S50 176 10 186Z" fill={a} />
        <path d="M10 146C80 134 120 160 160 158S220 124 258 130V164C210 154 170 196 120 190S50 176 10 186Z" fill="#fff" opacity=".34" />
        <path d="M10 214C80 176 180 172 258 196V258H10Z" fill="#f2faff" />
      </g>
      <text x="24" y="86" fontSize="16" fontWeight="700" fill="#fff" style={FONT}>Free</text>
      <Lines text={title} x={246} y={246} size={title.length > 30 ? 16 : 19} max={title.length > 30 ? 25 : 20} anchor="end" fill="#07235c" up />
    </>
  ),
  blocks: ({ a, b, d, title, provider }) => (
    <>
      <rect width="268" height="268" fill={a} />
      <rect y="170" width="268" height="34" fill={b} />
      <rect y="170" width="70" height="18" fill={d} /><rect x="70" y="188" width="116" height="16" fill={d} opacity=".6" />
      <rect x="236" y="170" width="16" height="17" fill={a} opacity=".75" /><rect x="252" y="187" width="16" height="17" fill="#fff" opacity=".7" />
      <rect y="204" width="268" height="64" fill={d} /><rect y="204" width="66" height="64" fill={b} />
      <path d="M33 214l15 6v14c0 10-7 16-15 20-8-4-15-10-15-20v-14z" fill="none" stroke="#fff" strokeWidth="2" /><circle cx="33" cy="233" r="6" fill="none" stroke="#fff" strokeWidth="2" />
      <Lines text={title} x={16} y={36} size={23} max={20} fill="#111" />
      <text x="16" y="150" fontSize="14" fontWeight="700" fill="#111" style={FONT}>{provider}</text>
    </>
  ),
  grid: ({ a, b, d, title, short }) => (
    <>
      <rect width="268" height="268" fill={a} />
      <path d="M0 268L268 90V268Z" fill={b} opacity=".55" />
      <g fill={d} opacity=".5">{range(9).map((i) => <rect key={i} x={112 + (i % 3) * 48} y={128 + Math.floor(i / 3) * 44} width="42" height="38" rx={i % 2 ? 2 : 9} />)}</g>
      <text x="20" y="46" fontSize="28" fontWeight="800" fill="#fff" letterSpacing="1" style={FONT}>{short.toUpperCase()}</text>
      <rect y="62" width="112" height="4" fill="#fff" />
      <Lines text={title} x={20} y={102} size={27} max={15} weight={500} />
    </>
  ),
  prompt: ({ a, b, d, title, short }) => (
    <>
      <rect width="268" height="268" fill="#eaf4f4" /><rect x="20" y="20" width="228" height="228" fill={a} />
      <rect x="20" y="20" width="228" height="26" fill={b} /><g fill="#fff" opacity=".7"><circle cx="35" cy="33" r="4" /><circle cx="49" cy="33" r="4" /><circle cx="63" cy="33" r="4" /></g>
      <path d="M96 78c-26 26-26 62 0 88M172 78c26 26 26 62 0 88" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      <path d="M112 100l24 22-24 22M144 146h22" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="20" y="186" width="228" height="62" fill={d} opacity=".5" />
      <text x="134" y="211" textAnchor="middle" fontSize="20" fill="#fff" style={{ fontFamily: "'Roboto Mono Variable', monospace" }}>{short}</text>
      <text x="134" y="233" textAnchor="middle" fontSize="13" fill="#fff" style={{ fontFamily: "'Roboto Mono Variable', monospace" }}>{title === short ? 'learn by doing' : title}</text>
    </>
  ),
  shield: ({ a, b, d, title, short }) => (
    <>
      <rect width="268" height="268" fill={a} /><rect y="196" width="268" height="72" fill={d} />
      <path d="M134 60l58 20v50c0 38-26 58-58 72-32-14-58-34-58-72V80z" fill="#fff" /><path d="M134 74l45 15v42c0 28-20 44-45 56z" fill={b} />
      <path d="M98 112h28M98 126h28M98 140h28" stroke={a} strokeWidth="6" /><path d="M142 112h26M142 126h26M142 140h24" stroke="#fff" strokeWidth="6" />
      <text x="18" y="42" fontSize="26" fontWeight="800" fill="#fff" style={FONT}>{short}</text><Lines text={title} x={18} y={250} size={18} max={26} up />
    </>
  ),
  rings: ({ a, b, d, title, short }) => (
    <>
      <rect width="268" height="268" fill={a} />
      <g fill="none" stroke={b}>{range(7).map((i) => <circle key={i} cx="220" cy="84" r={18 + i * 25} strokeWidth={13 - i * 1.5} opacity={1 - i * 0.1} />)}</g>
      <rect y="168" width="268" height="100" fill={d} />
      <text x="18" y="42" fontSize="24" fontWeight="800" fill="#fff" style={FONT}>{short}</text><Lines text={title} x={18} y={250} size={20} max={24} up />
    </>
  ),
  tiles: ({ a, b, d, title, short }) => (
    <>
      <rect width="268" height="268" fill={d} />
      <rect x="0" y="0" width="131" height="131" fill={a} /><rect x="137" y="0" width="131" height="64" fill={b} /><rect x="137" y="70" width="61" height="61" fill={a} /><rect x="204" y="70" width="64" height="61" fill="#fff" />
      <path d="M44 70a22 22 0 0 1 44 0v10h6v34H38V80h6zM54 80h24V70a12 12 0 0 0-24 0z" fill="#fff" fillRule="evenodd" />
      <text x="16" y="166" fontSize="22" fontWeight="800" fill={b} style={FONT}>{short}</text><Lines text={title} x={16} y={250} size={19} max={25} up />
    </>
  ),
  radar: ({ a, b, d, title, short }) => (
    <>
      <rect width="268" height="268" fill={a} />
      <g stroke={b} fill="none" strokeWidth="2"><circle cx="134" cy="112" r="34" /><circle cx="134" cy="112" r="64" /><circle cx="134" cy="112" r="94" /><path d="M134 10v204M32 112h204" opacity=".6" /></g>
      <path d="M134 112L206 52A94 94 0 0 1 228 112Z" fill={b} opacity=".75" /><circle cx="98" cy="78" r="7" fill="#fff" /><circle cx="162" cy="152" r="5" fill="#fff" />
      <rect y="178" width="268" height="90" fill={d} /><text x="18" y="38" fontSize="22" fontWeight="800" fill="#fff" style={FONT}>{short}</text><Lines text={title} x={18} y={250} size={20} max={24} up />
    </>
  ),
  signal: ({ a, b, d, title, short }) => (
    <>
      <rect width="268" height="268" fill={a} />
      <path d="M0 126h52l14-34 22 80 24-116 24 104 16-34h116" fill="none" stroke={b} strokeWidth="8" strokeLinejoin="round" />
      <rect y="196" width="268" height="72" fill={b} /><text x="18" y="42" fontSize="26" fontWeight="800" fill="#fff" style={FONT}>{short}</text><Lines text={title} x={18} y={242} size={27} max={20} fill={d} weight={700} />
    </>
  ),
  matrix: ({ a, b, d, title, short }) => (
    <>
      <rect width="268" height="268" fill={a} />
      <g>{range(48).map((i) => <rect key={i} x={18 + (i % 8) * 29.5} y={58 + Math.floor(i / 8) * 19} width="25" height="14" fill={[3, 9, 12, 20, 21, 30, 37, 43].includes(i) ? '#fff' : b} opacity={(i * 7) % 5 ? 0.55 : 0.95} />)}</g>
      <rect y="178" width="268" height="90" fill={d} /><text x="18" y="40" fontSize="25" fontWeight="800" fill="#fff" style={FONT}>{short}</text><Lines text={title} x={18} y={250} size={18} max={26} up />
    </>
  ),
  bolt: ({ a, b, d, title, short }) => (
    <>
      <rect width="268" height="268" fill={a} /><path d="M268 0V178H96Z" fill={b} opacity=".35" />
      <path d="M160 50L96 134h40l-22 62 74-90h-42z" fill={b} /><rect y="200" width="268" height="68" fill={d} />
      <text x="18" y="40" fontSize="24" fontWeight="800" fill="#fff" style={FONT}>{short}</text><Lines text={title === short ? 'Exploit school' : title} x={18} y={242} size={22} max={24} />
    </>
  ),
  braces: ({ a, b, d, title, short }) => (
    <>
      <rect width="268" height="268" fill={a} />
      <path d="M104 62c-26 0-20 18-20 32s-4 18-18 20c14 2 18 6 18 20s-6 32 20 32M164 62c26 0 20 18 20 32s4 18 18 20c-14 2-18 6-18 20s6 32-20 32" fill="none" stroke={b} strokeWidth="11" strokeLinecap="round" />
      <g fill="#fff"><circle cx="112" cy="114" r="6" /><circle cx="134" cy="114" r="6" /><circle cx="156" cy="114" r="6" /></g>
      <rect y="186" width="268" height="82" fill={d} /><text x="18" y="40" fontSize="24" fontWeight="800" fill="#fff" style={FONT}>{short}</text><Lines text={title} x={18} y={250} size={19} max={24} up />
    </>
  ),
  steps: ({ a, b, d, title, short }) => (
    <>
      <rect width="268" height="268" fill={a} />
      {range(6).map((i) => <rect key={i} x={i * 45} y={156 - i * 19} width="45" height={120} fill={b} opacity={0.3 + i * 0.13} />)}
      <rect y="176" width="268" height="92" fill={d} /><text x="18" y="38" fontSize="22" fontWeight="800" fill="#fff" style={FONT}>{short}</text><Lines text={title} x={18} y={250} size={19} max={25} up />
    </>
  ),
}

export default function Badge({ course, className = '' }) {
  if (course.image) return <img className={`badge ${className}`} src={course.image} alt="" />
  const [name, a, b, d] = course.art
  return (
    <svg className={`badge ${className}`} viewBox="0 0 268 268" aria-hidden="true">
      {PATTERNS[name]({ ...course, a, b, d }, `clip-${course.id}`)}
    </svg>
  )
}

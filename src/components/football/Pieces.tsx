/** A football, 22 units across and centred on 0,0. */
export function Ball() {
  return (
    <>
      <circle r="11" fill="var(--paper)" stroke="var(--fg)" strokeWidth="1.4" />
      <g fill="var(--fg)" stroke="var(--fg)">
        <path d="M0-4.4 4.2-1.4 2.6 3.6H-2.6L-4.2-1.4Z" />
        <path
          d="M0-4.4V-8.5M4.2-1.4 8.2-2.6M2.6 3.6 5 7M-2.6 3.6-5 7M-4.2-1.4-8.2-2.6"
          fill="none"
        />
        <path d="M-2.8-10.4 0-8.5 2.8-10.4ZM9-5.9 8.2-2.6 10.8-.5ZM8.3 6.8 5 7 4.1 10ZM-8.3 6.8-5 7-4.1 10ZM-9-5.9-8.2-2.6-10.8-.5Z" />
      </g>
    </>
  )
}

/** A numbered shirt, 28 units wide and centred on 0,0. */
export function Shirt({ number, fill = "var(--fg)" }: { number: number; fill?: string }) {
  return (
    <>
      <path
        d="M-5-11-14-6.5-11 .5-7.5-1V11H7.5V-1L11 .5 14-6.5 5-11Q0-7-5-11Z"
        fill={fill}
        stroke={fill}
        strokeLinejoin="round"
      />
      <text y="6" textAnchor="middle" className="shirt-number">
        {number}
      </text>
    </>
  )
}

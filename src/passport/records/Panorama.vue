<template>
  <svg
    aria-hidden="true"
    viewBox="0 0 270 54"
    preserveAspectRatio="xMidYMax slice"
    shape-rendering="crispEdges"
  >
    <path fill="#8adbef" d="M0 0H270V54H0Z" />
    <path fill="#c7f5eb" d="M0 18H270V48H0Z" />
    <path
      fill="#fff5a8"
      d="M131 7h8v2h3v3h2v7h-2v3h-3v2h-8v-2h-3v-3h-2v-7h2V9h3Z"
    />
    <path fill="#ffce4d" d="M131 9h8v2h2v9h-3v2h-7v-2h-3v-9h3Z" />
    <path
      fill="#fffef0"
      d="M6 17h4v-3h5v-2h3V9h7v3h4v4h5v3H6Zm73-7h4V8h4V5h7v2h4v3h4v2H79Zm32 10h8v-4h5v-2h4v3h7v2h4v2h-28Zm65-8h8V9h4V6h7v3h4v3h5v2h-28Zm57 2h7v-4h4V8h4v2h4v3h6v3h-25Z"
    />
    <path
      fill="#6399b0"
      d="M0 13h8v4h4v2h3v2h8v4h11v4h21v-4h8v-4h4v-5h7v4h4v3h6v4h4v3h14v-3h9v-3h4v-4h5v4h5v2h4v3h10v-4h4v-3h4v-4h4v-4h4v3h4v3h4v3h4v4h30v-6h7v-5h7v-4h5v4h5v4h6v5h5v4h25v-4h8v-3h8v32H0Z"
    />
    <path
      fill="#e1fff7"
      d="M145 23v-2h3v-3h3v-4h4v3h4v3h3v4h-5v-2h-4v-2h-3v3ZM205 20v-4h6v-4h5v4h5v4h-6v-2h-3v3Z"
    />
    <path
      fill="#26887f"
      d="M0 20h8v4h4v3h4v4h4v-3h3v4h5v2h18v-3h7v3h11v-3h6v-4h8v5h14v-3h8v-3h5v-2h4v3h4v2h5v3h5v3h22v-3h5v-4h6v-2h4v-2h4v3h5v2h7v2h15v-3h9v2h16v-3h6v-3h8v4h12v-4h9v-3h6v-4h7v-4h7v38H0Z"
    />
    <path fill="#63c6d6" d="M0 35H270v17H0Z" />
    <path
      fill="#fffbc5"
      d="M120 37h15v1h-15Zm8 2h14v1h-14Zm9 3h7v1h-7Zm-18 2h18v2h-18Zm32-8h8v1h-8Z"
    />
    <path
      fill="#73b947"
      d="M0 31h15v5h18v4h38v-4h18v3h20v3h14v5h17v-2h9v-3h19v-4h32v3h14v-3h23v-4h13v-3h10v-4h10v27H0Z"
    />
    <path
      fill="#b9dd5b"
      d="M0 40h19v4h65v-2h13v5h25v4h19v-3h17v-2h13v-4h22v3h32v-2h27v-4h18v15H0Z"
    />
    <g
      v-for="i in 28"
      :key="i"
      :transform="`translate(${(i * 73) % 270} ${46 + ((i * 29) % 7)})`"
    >
      <path
        :fill="i % 3 === 0 ? '#f97660' : '#fffad1'"
        d="M0 0h1v-1h1v1h1v2H2v1H1V2H0Z"
      />
      <path fill="#ffae35" d="M1 1h1v1H1Z" />
    </g>
    <path
      fill="#275b76"
      d="M149 6h2v1h2V6h2v1h-1v1h-4V7h-1Zm6-3h2v1h2V3h2v1h-1v1h-4V4h-1Z"
    />
  </svg>
</template>

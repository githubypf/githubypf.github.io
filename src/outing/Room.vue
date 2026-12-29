<template>
  <svg aria-hidden="true" viewBox="0 0 320 128" shape-rendering="crispEdges">
    <!-- Wallpaper, wainscot and floorboards -->
    <path fill="#ffe4ab" d="M0 0H320V128H0Z" />
    <g
      v-for="i in 20"
      :key="i"
      :transform="'translate(' + (i - 1) * 16 + ' 0)'"
    >
      <path fill="#ffefc2" d="M0 0h8v79H0Z" />
      <path
        v-for="y in [5, 23, 41, 59]"
        :key="y"
        :transform="'translate(9 ' + y + ')'"
        fill="#edb984"
        d="M2 0h2v2h2v2H4v2H2V4H0V2h2Z"
      />
    </g>
    <path fill="#ba6b42" d="M0 70H320V128H0Z" />
    <path fill="#86472c" d="M0 70H320V73H0ZM0 85H320V90H0Z" />
    <path fill="#eea059" d="M0 72H320V74H0ZM0 85H320V87H0Z" />
    <path
      v-for="i in 20"
      :key="i"
      :transform="'translate(' + (i - 1) * 16 + ' 0)'"
      fill="#dd8850"
      d="M1 76H16V84H1Z"
    />
    <g
      v-for="y in [90, 100, 110, 120]"
      :key="y"
      :transform="'translate(0 ' + y + ')'"
    >
      <path fill="#ecaa6c" d="M0 0H320V9H0Z" />
      <path fill="#ffc985" d="M0 0H320V2H0Z" />
      <g
        v-for="i in 6"
        :key="i"
        :transform="'translate(' + ((i - 2) * 72 + (y % 20) * 3) + ' 0)'"
      >
        <path fill="#c37e48" d="M20 0h1v9h-1Zm4 7h8v1h-8Zm24-3h17v1H48Z" />
        <path fill="#ffca82" d="M27 5h16v1H27Z" />
      </g>
    </g>
    <!-- Mountain view and checked curtains -->
    <path fill="#9b5633" d="M83 3H237V65H83Z" />
    <path fill="#d88a4a" d="M86 5H234V62H86Z" />
    <path fill="#82d8fa" d="M89 8h142v52H89Z" />
    <path fill="#bff0ff" d="M89 27H231V46H89Z" />
    <path
      fill="#fff19b"
      d="M171 12h8v2h3v3h2v6h-3v3h-10v-2h-3v-4h-1v-4h2v-2h2Z"
    />
    <path
      fill="#fffdf3"
      d="M103 20h8v-3h5v-4h12v3h4v4h9v4h-38Zm84 4h6v-4h7v-4h10v4h5v4h8v4h-36Z"
    />
    <path
      fill="#699dc9"
      d="M90 29h14v4h11v4h8v3h11v-4h7v-4h6v-4h7v-4h7v2h5v5h5v5h9v-3h7v-3h9v4h8v4h26v19H90Z"
    />
    <path
      fill="#70b58c"
      d="M90 36h18v2h10v4h11v3h16v-4h11v-4h18v4h7v4h10v-4h13v-3h26v21H90Z"
    />
    <path
      fill="#a5d956"
      d="M90 46h24v4h15v3h18v-3h19v-3h21v3h13v-4h30v14H90Z"
    />
    <path fill="#ad6137" d="M157 6h6v55h-6ZM88 33h144v4H88Z" />
    <path fill="#f3af6a" d="M159 6h3v55h-3ZM88 34h144v2H88Z" />
    <path fill="#ffd691" d="M80 60h160v3H80Z" />
    <g
      v-for="side in [1, -1]"
      :key="side"
      :transform="side === -1 ? 'translate(320) scale(-1 1)' : ''"
    >
      <path
        fill="#99503a"
        d="M78 4h36v6h-3v8h-4v8h-3v6h-4v6h-4v6h3v9h3v8h-4v4H75v-5h-3v-8h3V42h3Z"
      />
      <path
        fill="#e86b51"
        d="M80 5h31v5h-3v8h-4v7h-3v6h-4v5h-3v9h3v9h2v6h-6v3H77v-4h-2v-6h2V43h3Z"
      />
      <path
        fill="#ffa16f"
        d="M82 5h4v32h-4Zm9 0h6v13h-2v8h-2v6h-2Zm12 0h4v7h-4ZM81 45h4v14h-6v-7h2Zm7 0h4v7h2v9h-6Z"
      />
      <path
        fill="#ffd89a"
        d="M80 11h27v2H80Zm0 10h23v2H80Zm0 10h16v2H80ZM78 51h18v2H78ZM78 38h19v6H78Z"
      />
      <path fill="#9d4432" d="M72 2h48v3H72Z" />
    </g>
    <!-- Books, clock and little framed print -->
    <g transform="translate(6 10)">
      <path fill="#995335" d="M0 22h58v6h-5v5h-4v-5H9v5H5v-5H0Z" />
      <path fill="#f29851" d="M0 22h58v3H0Z" />
      <path fill="#bc4c38" d="M5 6h6v16H5Zm11-4h7v20h-7Z" />
      <path
        fill="#548492"
        d="M11 3h5v19h-5Zm14 5h6v4h2v5h2v5h-6v-5h-2v-5h-2Z"
      />
      <path
        fill="#ffd792"
        d="M6 9h4v1H6Zm6 8h3v2h-3ZM17 6h5v1h-5Zm0 2h5v1h-5Z"
      />
      <path fill="#4a8f53" d="M45 15v-5h-6V6h5v2h2V1h4v9h2V6h5v5h-6v5Z" />
      <path fill="#fffef0" d="M40 14h14v3h-2v5H42v-5h-2Z" />
    </g>
    <g transform="translate(280 22)">
      <circle r="16" fill="#844537" />
      <circle r="14" fill="#ce7851" />
      <circle r="11" fill="#fffbda" />
      <path fill="#63402c" d="M-1 0v-7h2v6h6v2h-8Z" />
    </g>
    <path fill="#b87243" d="M251 38h24v23h-24Z" />
    <path fill="#fff4d8" d="M253 40h20v19h-20Z" />
    <path fill="#6ba77b" d="M255 54h3v-5h3v-4h3v6h3v-2h2v4h2v4h-16Z" />
    <path fill="#ffaf4f" d="M266 43h4v4h-4Z" />
    <!-- Rug and cushions -->
    <path
      fill="#b66d40"
      d="M63 86h190v4h22v8h8v14h-7v6h-17v4H57v-4H43v-7h-8V99h10v-8h18Z"
    />
    <path
      fill="#3c8582"
      d="M64 85h189v4h21v8h7v13h-7v6h-16v4H58v-4H44v-7h-7V99h10v-8h17Z"
    />
    <path
      fill="#9ed7ae"
      d="M65 87h186v4h20v8h7v9h-7v6h-15v4H60v-4H47v-7h-7v-7h10v-7h15Z"
    />
    <path
      fill="#ffefbe"
      d="M80 89h157v5h28v5h7v8h-7v5h-28v4H79v-4H54v-5h-7v-7h8v-6h25Z"
    />
    <path
      fill="#73b9a2"
      d="M84 91h151v5h27v4h6v6h-6v4h-27v4H81v-4H56v-4h-5v-5h6v-5h27Z"
    />
    <path fill="#508575" d="M78 101h67v6H78Zm97 0h67v6h-67Z" />
    <path fill="#b45336" d="M3 73h8v-7h37v6h7v9h5v15h-5v5H7v-4H3Z" />
    <path fill="#ff925b" d="M5 74h9v-5h31v6h7v12h5v7h-5v4H8v-5H5Z" />
    <path fill="#ffcd75" d="M9 85h8v-5h23v4h8v5h-6v4H14v-3H9Z" />
    <path fill="#a45b3a" d="M284 78h26v9h-4v12h-17V87h-5Z" />
    <path fill="#ed804f" d="M286 80h22v5h-22Zm5 8h13v9h-13Z" />
    <path
      fill="#377651"
      d="M295 79V69h-13v-4h-4V55h10v3h6V46h4v-6h8v16h-5v13h4v-7h10v11h-8v4h-6v2Z"
    />
    <path
      fill="#8abc53"
      d="M280 57h7v3h5v5h-7v-4h-5Zm17-9h3v-6h4v10h-4v4h-3Zm9 19h6v-3h2v6h-8Z"
    />
  </svg>
</template>

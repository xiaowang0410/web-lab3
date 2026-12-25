// 用不同高度的山脊和松树画出进度栏右侧的风景。
function Pines({points, color}: {points: [number, number, number][]; color:string}) {
  return <g fill={color}>{points.map(([x,y,h])=><use key={x} href="#pine" transform={'translate('+x+' '+y+') scale('+h/100+')'}/>)}</g>;
}
export default function Landscape() {
  return <svg viewBox="0 0 720 170" className="landscape" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="haze">
        <stop stopColor="var(--mist)"/><stop offset="0.58" stopColor="var(--mist)" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#a7dfd3"/><stop offset=".67" stopColor="#fef5d8"/><stop offset="1" stopColor="#9cddc8"/></linearGradient>
      <linearGradient id="far" x2="0" y2="1"><stop stopColor="#76bbbb"/><stop offset="1" stopColor="#cee9cf"/></linearGradient>
      <linearGradient id="near" x2=".9" y2=".2"><stop stopColor="#6fb9a3"/><stop offset="1" stopColor="#136961"/></linearGradient>
      <path id="pine" d="M0 0L-5 -1 -3 -8 -23 -5 -13 -16 -18 -15 -9 -27 -20 -24 -7 -40 -16 -37 -6 -53 -12 -51 -4 -68 -8 -66 0 -100 8 -67 4 -68 12 -54 6 -55 15 -40 7 -43 19 -25 10 -28 20 -15 13 -17 24 -4 3 -9 4 0Z"/>
    </defs>
    <path fill="url(#sky)" d="M0 0H720V170H0z"/>
    <circle cx="518" cy="55" r="40" fill="#fff8d9" opacity=".3"/><circle cx="518" cy="55" r="30" fill="#ffdc8a"/>
    <path fill="#fffdf0" opacity=".8" d="M216 53h106q-20 -3 -23 -6t-18 -3q-12 -11 -28 1 -15 -1 -15 4zM472 61h118q-10 -2 -28 -3 -10 -8 -19 -4 -12 0 -14 4zM560 26h90q-13 -3 -20 -3 -12 -11 -27 -2 -12 -3 -14 2z"/>
    <path fill="url(#far)" d="M0 120L200 70 244 82 283 67 305 73 331 70 358 77 391 59 405 57 421 53 438 60 450 61 463 69 481 76 505 85 521 80 551 60 562 61 595 43 617 47 648 36 669 40 713 17 720 19V170H0z"/>
    <path fill="#7fbab0" d="M52 150L186 70 230 76 262 70 289 80 314 82 347 97 376 92 399 88 411 84 437 76 467 89 484 92 504 97 536 87 569 76 590 67 603 69 644 53 662 48 720 58V170H55z"/>
    <path fill="#589e96" d="M283 149Q309 99 398 101L440 110Q473 102 486 105L518 102 558 90 586 88 618 68 640 65 715 40 720 48V149z"/>
    <path fill="#c3e4cf" d="M233 108 Q420 114 586 108L720 170H176z"/>
    <path fill="#fdf2c6" d="M468 112l96 -1 -37 3 15 2 -77 1 35 -2zm-9 9h58l-24 2 12 2 -66 -1zm-28 9h44l-13 2 -50 1zm75 -1h28l-11 2z"/>
    <path fill="#3b9288" d="M720 42Q660 57 615 83T519 115L720 119z"/>
    <path fill="#5fa696" d="M0 70L174 79 206 91 268 87 302 93 345 101 412 110 446 118 332 127 319 170H0z"/>
    <Pines color="#408a7a" points={[[260,121,33],[280,120,49],[303,123,31],[323,136,45],[337,130,35],[354,131,17],[370,131,29],[393,134,17],[581,119,21],[594,121,34],[611,122,41],[622,116,30],[636,123,37],[651,117,66],[680,117,75]]}/>
    <path fill="url(#near)" d="M0 165Q213 88 306 118T475 170H0zM396 170Q463 131 511 129T613 105L720 63V170z"/>
    <Pines color="#156d63" points={[[495,163,28],[511,160,36],[527,154,23],[552,151,46],[568,136,28],[583,144,47],[602,144,39],[621,141,64],[642,122,47],[680,143,87],[702,120,79],[717,106,75]]}/>
    <path fill="#0c5c56" d="M455 170Q523 149 562 151T617 127L720 86V170z"/>
    <Pines color="#0b504b" points={[[590,174,55],[616,172,40],[640,165,78],[666,157,55],[692,143,120],[713,141,72]]}/>
    <path fill="#0b504b" d="M555 170L720 129V170z"/>
    <g stroke="#275f58" strokeWidth="2.1" strokeLinecap="round" fill="none">
      <path d="M434 32q7 -1 11 5 2 -7 10 -9M395 24q4 0 7 4 2 -5 7 -6M464 22q5 0 7 3 0 -4 5 -5"/>
    </g>
    <path fill="url(#haze)" d="M0 0H720V170H0z"/>
  </svg>;
}

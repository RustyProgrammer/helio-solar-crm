export function SolarScene({ variant = 0 }: { variant?: number }) {
  return (
    <svg
      className={`solar-scene scene-${variant}`}
      viewBox="0 0 900 700"
      role="img"
      aria-label="Ilustrație arhitecturală: casă modernă cu panouri fotovoltaice, într-o grădină"
    >
      <defs>
        <linearGradient id={`sky${variant}`} x2="0" y2="1">
          <stop stopColor="#c7d8ce" />
          <stop offset="1" stopColor="#edf0dc" />
        </linearGradient>
        <linearGradient id={`roof${variant}`} x2="1" y2="1">
          <stop stopColor="#213f49" />
          <stop offset="1" stopColor="#476b71" />
        </linearGradient>
        <pattern id={`panels${variant}`} width="53" height="38" patternUnits="userSpaceOnUse">
          <rect width="51" height="36" rx="1" fill="#244b60" />
          <path d="M17 0v36M34 0v36M0 12h51M0 24h51" stroke="#7394a0" strokeWidth=".6" />
        </pattern>
        <filter id={`shadow${variant}`}>
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <rect width="900" height="700" fill={`url(#sky${variant})`} />
      <circle cx="716" cy="117" r="66" fill="#f6e5a8" />
      <path d="M0 340Q180 170 360 325T900 260V700H0Z" fill="#aabdad" />
      <path d="M0 410Q250 270 530 386T900 345V700H0Z" fill="#8fa890" />
      <path d="M0 484L900 335V700H0Z" fill="#b1bc95" />
      <ellipse
        cx="470"
        cy="573"
        rx="300"
        ry="51"
        fill="#405f4e"
        opacity=".25"
        filter={`url(#shadow${variant})`}
      />
      <path d="M105 547L549 636L838 505L391 435Z" fill="#d6d1b8" />
      <path d="M230 383L527 451V596L230 525Z" fill="#eeeee1" />
      <path d="M527 451L732 344V491L527 596Z" fill="#c8cbbc" />
      <path d="M214 390L400 230L745 312L541 477Z" fill="#687979" />
      <path d="M214 378L400 218L745 300L541 465Z" fill={`url(#roof${variant})`} />
      <path d="M251 366L405 237L694 307L532 437Z" fill={`url(#panels${variant})`} />
      <path d="M251 366L405 237L694 307L532 437Z" fill="none" stroke="#a1bac1" strokeWidth="3" />
      <path d="M312 382L465 251M382 399L534 268M455 418L609 286" stroke="#aac1c9" strokeWidth="3" />
      <path d="M326 303L614 373" stroke="#a6bec5" strokeWidth="3" />
      <path d="M254 417L323 433V535L254 518Z" fill="#264b4b" />
      <path d="M337 437L482 472V573L337 538Z" fill="#284f4f" />
      <path d="M385 448V549M435 460V561" stroke="#c3c8b7" strokeWidth="4" />
      <path d="M348 450L472 479V499L348 470Z" fill="#81a09c" opacity=".4" />
      <path d="M568 448L624 420V505L568 534Z" fill="#476460" />
      <path d="M649 407L704 379V464L649 492Z" fill="#476460" />
      <path d="M591 437V521M676 393V478" stroke="#a6b3a6" strokeWidth="3" />
      <path d="M220 527L530 601L745 490L745 508L530 620L220 545Z" fill="#aaa58f" />
      <path d="M369 574L405 583L288 700H243Z" fill="#e7e1ca" />
      <g fill="#526f53">
        <ellipse cx="153" cy="450" rx="49" ry="89" />
        <ellipse cx="790" cy="370" rx="43" ry="85" />
        <ellipse cx="95" cy="515" rx="28" ry="43" />
      </g>
      <g stroke="#68755b" strokeWidth="7">
        <path d="M153 457V558M790 380V483" />
      </g>
      <g fill="#7b9266">
        <circle cx="735" cy="560" r="33" />
        <circle cx="777" cy="540" r="27" />
        <circle cx="193" cy="583" r="27" />
      </g>
      <g fill="#dce2c9">
        <path d="M760 580h50l-8 35h-34Z" />
        <path d="M168 595h46l-8 31h-30Z" />
      </g>
      <g fill="#f6f3df" opacity=".7">
        <path d="M83 121h101v2H83ZM132 72h2v101h-2Z" />
        <circle cx="133" cy="122" r="37" fill="none" stroke="#f6f3df" />
      </g>
    </svg>
  );
}

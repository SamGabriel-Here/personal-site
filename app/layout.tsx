import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif, Martian_Mono } from "next/font/google";
import "./globals.css";

// Display and body. The width axis carries the release voice: wide and light
// for titles, normal for reading.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

// The voice: names, headings and the narrated lines. Serif speaks, mono measures.
const serif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

// Captions, credits, filter legends: the small print of an image release.
const martian = Martian_Mono({
  variable: "--font-martian",
  subsets: ["latin"],
  // nothing in the first viewport is set in the mono; don't spend the preload on it
  preload: false,
});

const SITE = "https://samgabriel.vercel.app";
const TITLE = "Sam Gabriel — Machine-learning & software engineer";
const BLURB =
  "Machine-learning and software engineer in Indore, India. A GPU galaxy simulator, an offline planetarium, and six more projects with public source.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: BLURB,
  openGraph: {
    type: "website",
    url: SITE,
    siteName: "Sam Gabriel",
    title: TITLE,
    description: BLURB,
    images: [
      {
        url: `${SITE}/cosmos/cosmic-cliffs.webp`,
        width: 1920,
        height: 1080,
        alt: "The Cosmic Cliffs of the Carina Nebula, imaged by the James Webb Space Telescope",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: BLURB,
    images: [`${SITE}/cosmos/cosmic-cliffs.webp`],
  },
};

export const viewport: Viewport = {
  themeColor: "#05070d",
};

/* The loader: the SG plate punching on a loop while the page gets ready.
   S is 01010011 and G is 01000111; a lit hole is a one (see PlateMark). */
const SG = "0101001101000111";
const STAGGER = 30; // ms between holes, in reading order

/* Runs in <head>, before first paint, so the page never flashes before the
   loader. First visit per tab only, never with reduced motion or a deep link,
   and never for crawlers or no-script (nothing runs, nothing shows). It
   reveals once the page is loaded, the fonts are in and the backdrop can
   play (or after 3.5s at most), always while the plate is fully punched
   (the lit window of its 1.4s cycle), then hands the plate to the header. */
const INTRO = `(function(){var d=document.documentElement;
try{if(sessionStorage.getItem("sg-intro")||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)return;sessionStorage.setItem("sg-intro","1")}catch(e){return}
d.classList.add("sg-loading");
var t0=Date.now(),CYCLE=1400,LIT0=600,LIT1=1060,MIN=1000,MAX=3500,done=false,loaded=false,fonts=false,video=false;
function end(){d.classList.remove("sg-loading","sg-reveal")}
setTimeout(end,MAX+1600);
function reveal(){if(done)return;done=true;try{
var p=document.querySelector(".intro-mark"),h=document.querySelector(".bar .plate-mark");
var a=p.getBoundingClientRect(),cx=a.left+a.width/2,cy=a.top+a.height/2;
d.style.setProperty("--ix",cx+"px");d.style.setProperty("--iy",cy+"px");
if(h){var b=h.getBoundingClientRect();p.style.setProperty("--fx",(b.left+b.width/2-cx)+"px");p.style.setProperty("--fy",(b.top+b.height/2-cy)+"px");p.style.setProperty("--fs",b.width/a.width)}
d.classList.add("sg-reveal");setTimeout(end,950)}catch(e){end()}}
function check(){if(done)return;var t=Date.now()-t0;
if(t>=MAX||(t>=MIN&&loaded&&fonts&&video)){var ph=t%CYCLE;setTimeout(reveal,ph>=LIT0&&ph<=LIT1?0:(CYCLE+LIT0-ph)%CYCLE)}else setTimeout(check,50)}
addEventListener("load",function(){loaded=true});
(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){fonts=true});
document.addEventListener("canplay",function(e){if(e.target.closest&&e.target.closest(".backdrop"))video=true},true);
/* a phone on a light connection never plays the backdrop: do not wait for it */
try{var c=navigator.connection;if(c&&(c.saveData||/(^|-)[23]g$/.test(c.effectiveType||"")))video=true}catch(e){}
setTimeout(check,MIN)})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // the head script may add sg-loading / sg-reveal before hydration
    <html lang="en" className={`${archivo.variable} ${serif.variable} ${martian.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO }} />
      </head>
      <body>
        <div className="intro" aria-hidden="true">
          <div className="intro-veil" />
          <div className="intro-plate">
            <svg className="intro-mark" viewBox="0 0 40 40" width="96" height="96">
              <rect x="2.5" y="2.5" width="35" height="35" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="0.9" />
              {Array.from(SG).map((bit, i) => {
                const cx = 8.5 + (i % 4) * 7.7;
                const cy = 8.5 + Math.floor(i / 4) * 7.7;
                return bit === "1" ? (
                  <circle key={i} className="intro-on" cx={cx} cy={cy} r={2.6} style={{ animationDelay: `${i * STAGGER}ms` }} />
                ) : (
                  <circle key={i} cx={cx} cy={cy} r={1.5} fill="none" stroke="currentColor" strokeOpacity="0.26" strokeWidth="0.8" />
                );
              })}
            </svg>
            {/* the bits being read, each lighting as its hole punches */}
            <p className="intro-bits">
              {[0, 8].map((start, g) => (
                <span key={start} className="intro-byte">
                  <span>
                    {Array.from(SG.slice(start, start + 8)).map((bit, k) => (
                      <i key={k} data-b={bit} style={{ animationDelay: `${(start + k) * STAGGER}ms` }}>
                        {bit}
                      </i>
                    ))}
                  </span>
                  <b>{g ? "G" : "S"}</b>
                </span>
              ))}
            </p>
          </div>
        </div>
        {children}
      </body>
    </html>
  );
}

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { PageRoute } from './Header';
import { playLaughSound } from '../utils/sound';

type MascotPose = 'front' | 'threeQuarter' | 'side' | 'back';

const POSE_SRC: Record<MascotPose, string> = {
  front: './assets/mascot/cat-front.png',
  threeQuarter: './assets/mascot/cat-34.png',
  side: './assets/mascot/cat-side.png',
  back: './assets/mascot/cat-back.png',
};

const PAGE_MESSAGES: Record<PageRoute, string[]> = {
  home: [
    'Hi! How are you today?',
    "Welcome to Prottoy's portfolio!",
    'Tap me for a laugh!',
  ],
  about: [
    'Curious about my journey?',
    'One small step every day!',
    'Coding + photography = fun!',
  ],
  skills: [
    'C, C++, Java, Python & more!',
    'Always learning new tools!',
    'Cybersecurity & AI fan here!',
  ],
  projects: [
    'Try any interactive demo!',
    'Psst... check Campus Nav!',
    'Built with logic & creativity.',
  ],
  education: [
    "Don't miss the real PDF CV!",
    'DIU CSE — Class of 2029!',
    'Learning never stops!',
  ],
  beyond: [
    'Stay playful, stay curious!',
    'Good vibes & quiet nights.',
    'Faith, courage & kindness.',
  ],
  contact: [
    'Say hello to Prottoy!',
    'Got an idea? Send a message!',
    'Always happy to connect!',
  ],
};

const LAUGH_MESSAGES = [
  'Hehehe! That tickles!',
  'Haha! Hello friend!',
  'Hihihi! Tap again anytime!',
  'Heehee! Have a great day!',
];

interface CatMascotProps {
  currentPage: PageRoute;
  visible: boolean;
  onDismiss: () => void;
}

function getBounds(spriteSize: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const minX = 16;
  const maxX = Math.max(minX + 40, vw - spriteSize - 16);
  const minY = 92; // stay cleanly below sticky header
  const maxY = Math.max(minY + 40, vh - spriteSize - 18);
  return { minX, maxX, minY, maxY, vw, vh };
}

function pickNextTarget(
  currX: number,
  currY: number,
  spriteSize: number,
  waypointIndex: number
): { x: number; y: number } {
  const { minX, maxX, minY, maxY } = getBounds(spriteSize);
  const w = maxX - minX;
  const h = maxY - minY;

  // Scenic full-page patrol spots covering corners, sides, middle & top band
  const scenicWaypoints = [
    { x: minX + w * 0.88, y: maxY }, // bottom-right
    { x: minX + w * 0.50, y: maxY - h * 0.08 }, // bottom-center
    { x: minX + w * 0.14, y: maxY - h * 0.02 }, // bottom-left
    { x: minX + w * 0.06, y: minY + h * 0.48 }, // mid-left
    { x: minX + w * 0.22, y: minY + h * 0.14 }, // upper-left
    { x: minX + w * 0.78, y: minY + h * 0.16 }, // upper-right
    { x: minX + w * 0.92, y: minY + h * 0.52 }, // mid-right
    { x: minX + w * 0.62, y: minY + h * 0.66 }, // lower-mid-right
  ];

  // Pick next scenic waypoint with a touch of randomness so it feels organic
  const candidate = scenicWaypoints[waypointIndex % scenicWaypoints.length];
  const jitterX = (Math.random() - 0.5) * Math.min(70, w * 0.08);
  const jitterY = (Math.random() - 0.5) * Math.min(48, h * 0.07);
  const x = Math.min(maxX, Math.max(minX, candidate.x + jitterX));
  const y = Math.min(maxY, Math.max(minY, candidate.y + jitterY));

  if (Math.hypot(x - currX, y - currY) < 60) {
    return scenicWaypoints[(waypointIndex + 2) % scenicWaypoints.length];
  }
  return { x, y };
}

export function CatMascot({ currentPage, visible, onDismiss }: CatMascotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const posRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pauseUntilRef = useRef<number>(0);
  const waypointRef = useRef<number>(1);
  const laughingRef = useRef<boolean>(false);
  const draggingRef = useRef<boolean>(false);

  const [pose, setPose] = useState<MascotPose>('front');
  const [flipX, setFlipX] = useState<boolean>(false);
  const [isWalking, setIsWalking] = useState<boolean>(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const [showBubble, setShowBubble] = useState(true);
  const [laughing, setLaughing] = useState(false);
  const [laughText, setLaughText] = useState('');
  const [sparkleBurst, setSparkleBurst] = useState(0);
  const [bubblePlacement, setBubblePlacement] = useState<{
    vertical: 'top' | 'bottom';
    horizontal: 'left' | 'right';
  }>({ vertical: 'top', horizontal: 'right' });

  // Preload all 4 turnaround PNG sprites once so pose switches have zero flicker
  useEffect(() => {
    Object.values(POSE_SRC).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Reset message cleanly when switching pages
  useEffect(() => {
    setMsgIndex(0);
    setShowBubble(true);
    setLaughing(false);
    laughingRef.current = false;
    setLaughText('');
    // Pause briefly on the new page to greet the visitor facing front
    setPose('front');
    setFlipX(false);
    setIsWalking(false);
    pauseUntilRef.current = performance.now() + 2600;
  }, [currentPage]);

  // Periodically cycle friendly page-specific messages
  useEffect(() => {
    if (!visible) return;
    const msgs = PAGE_MESSAGES[currentPage];
    const timer = window.setInterval(() => {
      if (laughingRef.current) return;
      setShowBubble(false);
      window.setTimeout(() => {
        if (!laughingRef.current) {
          setMsgIndex((prev) => (prev + 1) % msgs.length);
          setShowBubble(true);
        }
      }, 450);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [currentPage, visible]);

  // Full-page autonomous 3D turnaround roaming engine (compositor-only translate3d)
  useEffect(() => {
    if (!visible) return;
    const node = containerRef.current;
    if (!node) return;

    const getSpriteSize = () => (window.innerWidth < 640 ? 82 : 104);
    const spriteSize = getSpriteSize();
    const { maxX, maxY } = getBounds(spriteSize);

    // Initialize starting position near bottom-right corner
    posRef.current = { x: maxX - 10, y: maxY };
    targetRef.current = pickNextTarget(maxX - 10, maxY, spriteSize, waypointRef.current++);
    node.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`;
    pauseUntilRef.current = performance.now() + 2400;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPose('front');
      setFlipX(false);
      setIsWalking(false);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let lastPose: MascotPose = 'front';
    let lastFlip = false;
    let lastWalking = false;
    let lastVert: 'top' | 'bottom' = 'top';
    let lastHoriz: 'left' | 'right' = 'right';

    const setPoseState = (nextPose: MascotPose, nextFlip: boolean, nextWalk: boolean) => {
      if (nextPose !== lastPose) {
        lastPose = nextPose;
        setPose(nextPose);
      }
      if (nextFlip !== lastFlip) {
        lastFlip = nextFlip;
        setFlipX(nextFlip);
      }
      if (nextWalk !== lastWalking) {
        lastWalking = nextWalk;
        setIsWalking(nextWalk);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const size = getSpriteSize();
      const { minX, maxX: bx, minY, maxY: by, vw } = getBounds(size);

      // Keep inside viewport on resize
      posRef.current.x = Math.min(bx, Math.max(minX, posRef.current.x));
      posRef.current.y = Math.min(by, Math.max(minY, posRef.current.y));

      // Keep speech bubble always inside viewport bounds
      const nextVert: 'top' | 'bottom' = posRef.current.y < 165 ? 'bottom' : 'top';
      const nextHoriz: 'left' | 'right' = posRef.current.x < vw * 0.42 ? 'left' : 'right';
      if (nextVert !== lastVert || nextHoriz !== lastHoriz) {
        lastVert = nextVert;
        lastHoriz = nextHoriz;
        setBubblePlacement({ vertical: nextVert, horizontal: nextHoriz });
      }

      if (laughingRef.current || draggingRef.current || now < pauseUntilRef.current) {
        if (!draggingRef.current) {
          setPoseState('front', false, false);
        }
        node.style.transform = `translate3d(${posRef.current.x.toFixed(1)}px, ${posRef.current.y.toFixed(1)}px, 0)`;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dx = targetRef.current.x - posRef.current.x;
      const dy = targetRef.current.y - posRef.current.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 10) {
        // Reached destination: stop, face viewer, wave & pick next roaming target
        posRef.current = { x: targetRef.current.x, y: targetRef.current.y };
        setPoseState('front', false, false);
        pauseUntilRef.current = now + 2600 + Math.random() * 1800;
        targetRef.current = pickNextTarget(
          posRef.current.x,
          posRef.current.y,
          size,
          waypointRef.current++
        );
      } else {
        // Walk speed (~82 px/s desktop, ~62 px/s mobile — relaxed & friendly)
        const speed = window.innerWidth < 640 ? 62 : 84;
        const step = Math.min(dist, speed * dt);
        posRef.current.x += (dx / dist) * step;
        posRef.current.y += (dy / dist) * step;

        // Choose best 3D turnaround pose based on walking direction!
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);

        if (dy < -16 && absY > absX * 0.72) {
          // Walking UP into the page -> adorable BACK view with blue backpack!
          setPoseState('back', false, true);
        } else if (dy > 16 && absY > absX * 0.85) {
          // Walking DOWN toward viewer -> friendly waving 3/4 view!
          setPoseState('threeQuarter', dx > 0, true);
        } else {
          // Walking LEFT / RIGHT across the page -> crisp 3D SIDE profile!
          setPoseState('side', dx > 0, true);
        }
      }

      node.style.transform = `translate3d(${posRef.current.x.toFixed(1)}px, ${posRef.current.y.toFixed(1)}px, 0)`;
      rafId = window.requestAnimationFrame(tick);
    };

    const onResize = () => {
      const size = getSpriteSize();
      const { minX, maxX: bx, minY, maxY: by } = getBounds(size);
      posRef.current.x = Math.min(bx, Math.max(minX, posRef.current.x));
      posRef.current.y = Math.min(by, Math.max(minY, posRef.current.y));
      targetRef.current = pickNextTarget(
        posRef.current.x,
        posRef.current.y,
        size,
        waypointRef.current
      );
    };

    window.addEventListener('resize', onResize, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [visible]);

  if (!visible) return null;

  const triggerLaugh = () => {
    playLaughSound();
    const reply = LAUGH_MESSAGES[Math.floor(Math.random() * LAUGH_MESSAGES.length)];
    setLaughText(reply);
    setLaughing(true);
    laughingRef.current = true;
    setPose('front');
    setFlipX(false);
    setIsWalking(false);
    setShowBubble(true);
    setSparkleBurst((n) => n + 1);
    pauseUntilRef.current = performance.now() + 2600;
    window.setTimeout(() => {
      setLaughing(false);
      laughingRef.current = false;
      setLaughText('');
    }, 1550);
  };

  const activeMessage = laughText || PAGE_MESSAGES[currentPage][msgIndex];

  const bubblePosClass =
    bubblePlacement.vertical === 'top' ? 'bottom-full mb-2' : 'top-full mt-2';
  const bubbleAlignClass =
    bubblePlacement.horizontal === 'left' ? 'left-0' : 'right-0';
  const tailPosClass =
    bubblePlacement.vertical === 'top'
      ? `-bottom-1.5 border-b border-r ${bubblePlacement.horizontal === 'left' ? 'left-7' : 'right-7'}`
      : `-top-1.5 border-t border-l ${bubblePlacement.horizontal === 'left' ? 'left-7' : 'right-7'}`;

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed left-0 top-0 z-40 select-none will-change-transform"
      aria-live="polite"
    >
      <div className="relative h-[82px] w-[82px] sm:h-[104px] sm:w-[104px]">
        {/* Smart-positioned Speech Bubble (never clipped at top or side edges) */}
        {showBubble && (
          <div
            key={`${currentPage}-${laughText || msgIndex}`}
            className={`animate-bubble-pop pointer-events-auto absolute ${bubblePosClass} ${bubbleAlignClass} w-max max-w-[180px] sm:max-w-[210px] rounded-xl border border-[var(--t-line)] bg-[var(--t-surface)]/96 px-3 py-2 text-[11px] sm:text-xs font-medium leading-snug text-[var(--t-ink)] shadow-lg backdrop-blur-sm`}
          >
            <button
              type="button"
              data-sound-ignore="true"
              onClick={(e) => {
                e.stopPropagation();
                onDismiss();
              }}
              aria-label="Hide cat buddy"
              className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-ink-muted)] hover:text-[var(--t-accent)] cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
            <p>{activeMessage}</p>
            <span
              aria-hidden="true"
              className={`absolute h-3 w-3 rotate-45 border-[var(--t-line)] bg-[var(--t-surface)] ${tailPosClass}`}
            />
          </div>
        )}

        {/* Joyful Laugh Sparkles */}
        {sparkleBurst > 0 && laughing && (
          <div
            key={sparkleBurst}
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 flex gap-3 text-[var(--t-accent)] text-sm"
          >
            <span className="animate-sparkle-rise">✦</span>
            <span className="animate-sparkle-rise" style={{ animationDelay: '0.1s' }}>
              ✦
            </span>
            <span className="animate-sparkle-rise" style={{ animationDelay: '0.2s' }}>
              ♪
            </span>
          </div>
        )}

        {/* Soft Ground Contact Shadow so the cat looks grounded walking across the page */}
        <div
          aria-hidden="true"
          className={`pointer-events-none mx-auto absolute bottom-0.5 left-1/2 -translate-x-1/2 h-2.5 w-14 sm:w-[70px] rounded-full bg-black/35 dark:bg-black/60 blur-[3px] ${
            isWalking ? 'animate-mascot-shadow' : ''
          }`}
        />

        {/* Interactive 3D Turnaround Sprite Button */}
        <button
          type="button"
          data-sound-ignore="true"
          onClick={triggerLaugh}
          aria-label="Tap Prottoy's 3D cat buddy to make it laugh"
          title="Tap me!"
          className="pointer-events-auto group relative block h-full w-full cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--t-accent)] active:scale-95 transition-transform"
        >
          <div
            className="h-full w-full transition-transform duration-150"
            style={{ transform: flipX ? 'scaleX(-1)' : 'scaleX(1)' }}
          >
            <img
              src={POSE_SRC[pose]}
              alt="Playful 3D orange cat mascot in red P hoodie"
              draggable={false}
              className={`h-full w-full object-contain object-bottom drop-shadow-[0_6px_12px_rgba(0,0,0,0.28)] ${
                laughing ? 'animate-mascot-laugh' : isWalking ? 'animate-mascot-walk' : ''
              }`}
            />
          </div>
        </button>
      </div>
    </div>
  );
}

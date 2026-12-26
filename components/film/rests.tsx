/** The moments of a scene worth stopping at, from 0 to 1 through it. The page comes to rest there by itself: Lenis lands on them (smooth-scroll.tsx), and on a phone the browser's own snapping does. */
export const Rests = ({ at }: { at: number[] }) => <>{at.map((p) => <i key={p} data-rest style={{ "--at": p } as React.CSSProperties} aria-hidden="true" />)}</>;

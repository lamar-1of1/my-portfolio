import styles from "./Logo.module.css";
import { cn } from "@/lib/utils";

const LEAF =
    "M289 23C264 42 226 47 195 56C141 72 107 113 107 160C107 192 124 215 142 215C170 215 198 176 214 152C217 147 221 145 224 147C228 149 227 154 224 159C208 192 186 220 160 243C143 258 129 266 114 270C105 272 104 278 107 285C110 291 118 292 130 289C148 284 160 269 172 261C176 258 180 259 184 262C198 271 216 276 236 276C296 276 334 222 334 160C334 113 313 72 304 28C303 20 296 18 289 23Z";
const RIPPLES = [
    "M95 224C65 234 44 257 43 281C43 289 53 289 54 281C55 262 72 246 99 234C106 230 102 222 95 224Z",
    "M351 228C376 235 393 251 393 270C393 306 330 329 250 329C215 329 183 324 157 316C149 313 151 305 159 306C210 315 268 312 299 295C315 286 321 277 316 264C313 256 320 252 328 257C340 264 342 275 341 282C341 287 345 288 349 285C360 278 367 268 367 259C367 249 359 241 347 236C341 233 344 226 351 228Z",
    "M100 346C140 359 182 366 225 366C262 366 298 355 324 341C338 333 351 345 341 353C312 374 270 386 226 386C180 386 135 374 98 354C90 349 94 343 100 346Z",
];

/** The logo: a leaf resting on water, in the colour of the text around it. The same drawing is in public/logo.svg. */
export function Logo({ isFloating = false, className }: { isFloating?: boolean; className?: string }) {
    return (
        <svg viewBox="28 12 380 380" fill="currentColor" aria-hidden="true" className={cn(isFloating && styles.floating, className)}>
            <path d={LEAF} className={styles.leaf} />
            {RIPPLES.map((ripple) => (
                <path key={ripple} d={ripple} className={styles.ripple} />
            ))}
        </svg>
    );
}

/** Only the leaf, for places too small for the ripples. */
export function LogoLeaf({ className }: { className?: string }) {
    return (
        <svg viewBox="84 13 270 284" fill="currentColor" aria-hidden="true" className={className}>
            <path d={LEAF} />
        </svg>
    );
}

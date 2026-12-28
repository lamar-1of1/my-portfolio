import styles from "./Mist.module.css";

/**
 * Mist along the foot of every page, in the pond's colours. Three see-through layers drift at
 * different speeds, so it never looks the same twice. Painted by design-samples/page-foot/mist.cjs.
 */
export function Mist() {
    return (
        <div aria-hidden="true" className={styles.mist}>
            <div className={styles.back} />
            <div className={styles.middle} />
            <div className={styles.front} />
        </div>
    );
}

/** Bridgetown: 13.1 degrees north, 59.6 west, four hours behind UTC all year. */
const LATITUDE = (13.1 * Math.PI) / 180;
const SOLAR_NOON = 12 - (60 - 59.6) / 15;

const smooth = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};

export interface BarbadosSky {
    /** 0 by day, 1 once it is fully dark. */
    night: number;
    /** How golden the light is, around sunrise and sunset. */
    gold: number;
    /** The sun showing over the sea. Bathsheba faces east, so only in the morning. */
    sunrise: number;
}

/** The light in Barbados right now. Pass an hour from 0 to 24 to see another time of day. */
export function barbadosSky(now: Date, hour?: number): BarbadosSky {
    const local = new Date(now.getTime() - 4 * 3_600_000);
    const h = hour ?? local.getUTCHours() + local.getUTCMinutes() / 60 + local.getUTCSeconds() / 3600;
    const day = (local.getTime() - Date.UTC(local.getUTCFullYear(), 0, 1)) / 86_400_000;
    const tilt = -0.409 * Math.cos((2 * Math.PI * (day + 10)) / 365);
    const half = (Math.acos(-Math.tan(LATITUDE) * Math.tan(tilt)) * 12) / Math.PI;
    const sunrise = SOLAR_NOON - half;
    const sunset = SOLAR_NOON + half;

    const morning = smooth(sunrise - 0.7, sunrise, h) * (1 - smooth(sunrise + 0.2, sunrise + 1.3, h));
    const evening = smooth(sunset - 1.3, sunset - 0.1, h) * (1 - smooth(sunset + 0.2, sunset + 0.8, h));
    return {
        night: Math.max(1 - smooth(sunrise - 1, sunrise - 0.2, h), smooth(sunset + 0.2, sunset + 1, h)),
        gold: Math.max(morning, evening),
        sunrise: morning,
    };
}

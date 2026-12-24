import type { ReactNode, SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { size?: number }
const I = ({ size = 18, children, ...p }: P & { children: ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" {...p}>{children}</svg>
)
export const Search = (p: P) => <I {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></I>
export const Sun = (p: P) => <I {...p}><circle cx="12" cy="12" r="4.4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" /></I>
export const Moon = (p: P) => <I {...p}><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" /></I>
export const Close = (p: P) => <I {...p}><path d="m6 6 12 12M18 6 6 18" /></I>
export const Arrow = (p: P) => <I {...p}><path d="M5 12h14M13 6l6 6-6 6" /></I>
export const Out = (p: P) => <I {...p}><path d="M7 17 17 7M9 7h8v8" /></I>
export const Check = (p: P) => <I {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></I>
export const Folder = (p: P) => <I {...p}><path d="M3 7.5A2.5 2.5 0 0 1 5.500 5H9l2.500 2.500h7A2.500 2.500 0 0 1 21 10v7.500a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 17.500Z" /><path d="M13.500 12h4" /></I>
export const File = (p: P) => <I {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" /><path d="M14 3v5h5M12 11v6M9.500 14.500 12 17l2.500-2.500" /></I>
export const Person = (p: P) => <I {...p}><circle cx="12" cy="8.500" r="3.700" /><path d="M4.800 19.500c.9-3.600 3.700-5.300 7.200-5.300s6.300 1.700 7.200 5.300" /></I>
export const Briefcase = (p: P) => <I {...p}><rect x="3.500" y="7.500" width="17" height="12" rx="2.500" /><path d="M9 7.500V6a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 6v1.500M3.500 12.500h17" /></I>
export const Grid = (p: P) => <I {...p}><rect x="4" y="4" width="6.500" height="6.500" rx="1.600" /><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.600" /><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.600" /><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.600" /></I>
export const Code = (p: P) => <I {...p}><path d="m8 7.500-4.500 4.500L8 16.500M16 7.500l4.500 4.500-4.500 4.500M13.500 5l-3 14" /></I>
export const Mail = (p: P) => <I {...p}><rect x="3" y="5.500" width="18" height="13" rx="2.500" /><path d="m4 7.500 8 6 8-6" /></I>
export const Chevron = (p: P) => <I {...p} strokeWidth={2.100}><path d="m9.500 5.500 6.500 6.500-6.500 6.500" /></I>
export const Download = (p: P) => <I {...p}><path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 19.500h14" /></I>
export const Controls = (p: P) => <I {...p}><rect x="3" y="4.500" width="18" height="6.500" rx="3.250" /><circle cx="17.700" cy="7.750" r="1.500" fill="currentColor" /><rect x="3" y="13.500" width="18" height="6.500" rx="3.250" /><circle cx="6.300" cy="16.750" r="1.500" fill="currentColor" /></I>
export const Contrast = (p: P) => <I {...p}><circle cx="12" cy="12" r="8.500" /><path d="M12 3.500a8.500 8.500 0 0 1 0 17Z" fill="currentColor" /></I>
export const Bell = (p: P) => <I {...p}><path d="M6 16.500V11a6 6 0 0 1 9-5.200M18 10v6.500M4 16.500h16M10 19.500a2.200 2.200 0 0 0 4 0M4 4l16 16" /></I>
export const Link = (p: P) => <I {...p}><path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1" /></I>
export const Expand = (p: P) => <I {...p}><path d="M14 4h6v6M20 4l-6.500 6.500M10 20H4v-6M4 20l6.500-6.500" /></I>
export const House = (p: P) => <I {...p}><path d="M4 11.500 12 4.500l8 7M6.500 10v9h11v-9" /></I>
export const Rocket = (p: P) => <I {...p}><path d="M5 19 12 5l7 14M7.500 14.500h9" /></I>
export const Picture = (p: P) => <I {...p}><rect x="3.500" y="5" width="17" height="14" rx="2.500" /><circle cx="9" cy="10" r="1.600" /><path d="m5 17 5-4 3 2.500 3-3 4 4" /></I>
export const List = (p: P) => <I {...p}><path d="M8.500 6.500H20M8.500 12H20M8.500 17.500H20M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01" /></I>
export const Lock = (p: P) => <I {...p}><rect x="5.500" y="10.500" width="13" height="9.500" rx="2" fill="currentColor" /><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500" /></I>
export const Plus = (p: P) => <I {...p}><path d="M12 5v14M5 12h14" /></I>
export const Reload = (p: P) => <I {...p}><path d="M19 12a7 7 0 1 1-2.200-5.100M19.500 3.500V8H15" /></I>
export const Laptop = (p: P) => <I {...p}><rect x="5" y="5" width="14" height="10" rx="1.500" /><path d="M2.500 18.500h19" /></I>
export const Phone = (p: P) => <I {...p}><rect x="6.500" y="2.500" width="11" height="19" rx="3" /><path d="M10.500 5.500h3" /></I>
export const Wifi = ({ off, ...p }: P & { off?: boolean }) => <I {...p} strokeWidth={2.200}><path d="M3 9.500a13 13 0 0 1 18 0M6.500 13a8 8 0 0 1 11 0M10 16.500a3 3 0 0 1 4 0" opacity={off ? 0.35 : 1} />{off && <path d="M4 4l16 16" />}</I>
/** level: 0 to 1, or null when the browser does not tell */
export const Battery = ({ level = null, charging, ...p }: P & { level?: number | null; charging?: boolean }) => (
  <I {...p}><rect x="2" y="7.500" width="17" height="9" rx="2.500" />
    <rect x="4" y="9.500" width={Math.max(1, 13 * (level ?? 1))} height="5" rx="1" stroke="none" fill={charging ? '#1fa845' : level !== null && level <= 0.2 ? '#e0403a' : 'currentColor'} opacity={level === null ? 0.4 : 1} />
    <path d="M21.500 11v2" />{charging && <path d="M11.500 5.500 7.500 12.500h5.500l-3.500 6" stroke="currentColor" strokeWidth={1.800} />}</I>
)
export const Github = ({ size = 18, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden {...p}><path d="M8 0C3.580 0 0 3.580 0 8c0 3.540 2.290 6.530 5.470 7.590.4.070.550-.170.550-.380 0-.190-.010-.820-.010-1.490-2.010.370-2.530-.490-2.690-.940-.090-.230-.480-.940-.820-1.130-.280-.150-.680-.520-.010-.530.630-.010 1.080.580 1.230.820.720 1.210 1.870.870 2.330.660.070-.520.280-.870.510-1.070-1.780-.200-3.640-.890-3.640-3.950 0-.870.310-1.590.820-2.150-.080-.200-.360-1.020.080-2.120 0 0 .670-.210 2.200.820A7.600 7.600 0 0 1 8 3.870c.680 0 1.360.090 2 .270 1.530-1.040 2.200-.820 2.200-.820.440 1.100.160 1.920.080 2.120.510.560.820 1.270.820 2.150 0 3.070-1.870 3.750-3.650 3.950.290.250.540.730.540 1.480 0 1.070-.010 1.930-.010 2.200 0 .210.150.460.550.380A8 8 0 0 0 16 8c0-4.420-3.580-8-8-8Z" /></svg>
)
export const LinkedIn = ({ size = 18, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}><circle cx="5" cy="5" r="2.300" /><path d="M3 9h4v12H3zM9.500 9h3.800v1.700C14 9.500 15.300 8.700 17 8.700c3 0 4.300 1.900 4.300 5.200V21h-4v-6.300c0-1.700-.6-2.600-1.900-2.600s-2 .9-2 2.600V21h-3.900z" /></svg>
)
export const XLogo = ({ size = 18, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden {...p}><path d="M5 4h3.500L19 20h-3.500Z" strokeWidth="1.900" /><path d="M19 4 13.200 10.500M10.600 13.400 5 20" strokeWidth="2" /></svg>
)
export const Copy = (p: P) => <I {...p}><rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2.500" /><path d="M15.500 8.500V6.500A2.500 2.500 0 0 0 13 4H6.500A2.500 2.500 0 0 0 4 6.500V13a2.500 2.500 0 0 0 2.500 2.500h2" /></I>
export const Info = (p: P) => <I {...p}><circle cx="12" cy="12" r="8.500" /><path d="M12 11v5M12 8v.1" /></I>
export const Pencil = (p: P) => <I {...p}><path d="m4.500 19.500 1-4L16 5l3 3L8.500 18.500Z" /></I>
export const Trash = (p: P) => <I {...p}><path d="M5 7h14M9.500 7V4.500h5V7M7 7l.8 12.500h8.400L17 7M10.500 10.500v5.500M13.500 10.500v5.500" /></I>
export const Play = (p: P) => <I {...p}><path d="M8 5.500v13l10.500-6.500Z" fill="currentColor" /></I>
export const Pause = (p: P) => <I {...p} strokeWidth={4}><path d="M8.500 6.500v11M15.500 6.500v11" /></I>
export const Skip = (p: P) => <I {...p}><path d="M6 6v12l9-6Z" fill="currentColor" /><path d="M18 6v12" /></I>

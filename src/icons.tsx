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
export const Laptop = (p: P) => <I {...p}><rect x="5" y="5" width="14" height="10" rx="1.500" /><path d="M2.500 18.500h19" /></I>
export const Wifi = (p: P) => <I {...p} strokeWidth={2.200}><path d="M3 9.500a13 13 0 0 1 18 0M6.500 13a8 8 0 0 1 11 0M10 16.500a3 3 0 0 1 4 0" /></I>
export const Battery = (p: P) => <I {...p}><rect x="2" y="7.500" width="17" height="9" rx="2.500" /><rect x="4" y="9.500" width="10" height="5" rx="1" fill="currentColor" stroke="none" /><path d="M21.500 11v2" /></I>
export const Github = ({ size = 18, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden {...p}><path d="M8 0C3.580 0 0 3.580 0 8c0 3.540 2.290 6.530 5.470 7.590.4.070.550-.170.550-.380 0-.190-.010-.820-.010-1.490-2.010.370-2.530-.490-2.690-.940-.090-.230-.480-.940-.820-1.130-.280-.150-.680-.520-.010-.530.630-.010 1.080.580 1.230.820.720 1.210 1.870.870 2.330.660.070-.520.280-.870.510-1.070-1.780-.200-3.640-.890-3.640-3.950 0-.870.310-1.590.820-2.150-.080-.200-.360-1.020.080-2.120 0 0 .670-.210 2.200.820A7.600 7.600 0 0 1 8 3.870c.680 0 1.360.090 2 .270 1.530-1.040 2.200-.820 2.200-.820.440 1.100.160 1.920.080 2.120.510.560.820 1.270.820 2.150 0 3.070-1.870 3.750-3.650 3.950.290.250.540.730.540 1.480 0 1.070-.010 1.930-.010 2.200 0 .210.150.460.550.380A8 8 0 0 0 16 8c0-4.420-3.580-8-8-8Z" /></svg>
)
export const LinkedIn = ({ size = 18, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}><circle cx="5" cy="5" r="2.300" /><path d="M3 9h4v12H3zM9.500 9h3.800v1.700C14 9.500 15.300 8.700 17 8.700c3 0 4.300 1.900 4.300 5.200V21h-4v-6.300c0-1.700-.6-2.600-1.900-2.600s-2 .9-2 2.600V21h-3.900z" /></svg>
)
export const XLogo = ({ size = 18, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden {...p}><path d="M5 4h3.500L19 20h-3.500Z" strokeWidth="1.900" /><path d="M19 4 13.200 10.500M10.600 13.400 5 20" strokeWidth="2" /></svg>
)

import { createTheme, type MantineColorsTuple } from '@mantine/core';

/**
 * SecureVault design tokens.
 *
 * Direction: a physical bank vault, not a hacker terminal. Graphite steel
 * surfaces, a brushed-brass accent (the colour of a vault dial), and a
 * muted verdigris for "verified / safe" states. Numbers, hashes and IDs are
 * always set in mono, like the readout on a combination lock.
 */

const graphite: MantineColorsTuple = [
  '#eef0f2',
  '#dcdfe4',
  '#b6bcc6',
  '#8d96a5',
  '#6a7488',
  '#525d74',
  '#3d4658', // surface-hover
  '#262c39', // surface
  '#191e28', // surface-deep
  '#0e1117', // background
];

const brass: MantineColorsTuple = [
  '#fbf5e6',
  '#f3e6bd',
  '#eace8c',
  '#e2b45c',
  '#d9a03a',
  '#c9a24b', // primary accent
  '#b3893a',
  '#8f6c2c',
  '#6d5220',
  '#4d3915',
];

const verdigris: MantineColorsTuple = [
  '#e9f6f1',
  '#cdeadf',
  '#a6dac9',
  '#7cc9b1',
  '#5fae96', // success / verified
  '#4a9280',
  '#3a7669',
  '#2c5a51',
  '#1f403a',
  '#132824',
];

const ember: MantineColorsTuple = [
  '#fdecec',
  '#f8cfcf',
  '#f0a9a9',
  '#e58080',
  '#d96c6c', // danger
  '#c25555',
  '#a34444',
  '#7d3535',
  '#582626',
  '#361818',
];

export const theme = createTheme({
  primaryColor: 'brass',
  colors: { graphite, brass, verdigris, ember },
  primaryShade: { light: 5, dark: 5 },
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
  fontFamilyMonospace: '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace',
  headings: {
    fontFamily: '"Space Grotesk", Inter, sans-serif',
    fontWeight: '600',
  },
  defaultRadius: 'md',
  radius: { xs: '4px', sm: '6px', md: '10px', lg: '16px', xl: '24px' },
  black: '#0e1117',
  white: '#f5f4f0',
  autoContrast: true,
  components: {
    Card: {
      defaultProps: { withBorder: true },
    },
    Button: {
      defaultProps: { radius: 'md' },
    },
  },
  other: {
    dialGold: '#c9a24b',
    vaultBg: '#0e1117',
    vaultSurface: '#191e28',
    vaultSurfaceRaised: '#262c39',
    vaultBorder: '#2f3644',
  },
});

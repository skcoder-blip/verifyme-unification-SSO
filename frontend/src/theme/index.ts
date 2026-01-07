import type { Theme, ThemeOptions } from '@mui/material';
import { createTheme, responsiveFontSizes } from '@mui/material';
import { themeConfig } from './constants';
import { deepMerge } from '../utils';
export * from './constants';

declare module '@mui/material/styles' {
  interface Palette {
    hover: Palette['primary'];
  }

  interface PaletteOptions {
    hover?: PaletteOptions['primary'];
  }
}

const commonThemeOptions: ThemeOptions = {
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 1000,
      xl: 1920,
      lg: 1200,
    },
  },
  palette: {
    grey: {
      100: '#777777',
      200: '#707070',
      300: '#AFAFAF',
      400: '#D6D7DD',
      500: '#9E9E9E',
      600: '#757575',
      700: '#616161',
      800: '#424242',
      900: '#333333',
    },
  },
  typography: {
    fontFamily: themeConfig.FONT_FAMILY_MAIN,
    h1: {
      fontSize: '24px',
      fontWeight: 600,
      lineHeight: 1.2,
    },
    h2: {
      fontSize: '20px',
      fontWeight: 600,
      lineHeight: 1.2,
    },
    h3: {
      fontSize: '18px',
      fontWeight: 600,
      lineHeight: 1.2,
    },
    h4: {
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.2,
    },
    h5: {
      fontSize: '14px',
      fontWeight: 600,
      lineHeight: 1.2,
    },
    h6: {
      fontSize: '12px',
      fontWeight: 600,
      lineHeight: 1.2,
    },
    subtitle1: {
      fontSize: '14px',
      fontWeight: 500,
      lineHeight: 1.2,
    },
    subtitle2: {
      fontSize: '12px',
      fontWeight: 500,
      lineHeight: 1.2,
    },
    body1: {
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    body2: {
      fontSize: '12px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    button: {
      fontSize: '14px',
      fontWeight: 600,
      textTransform: 'none',
    },
    caption: {
      fontSize: '12px',
      fontWeight: 400,
    },
    overline: {
      fontSize: '10px',
      fontWeight: 400,
      textTransform: 'uppercase',
    },
  },
  shape: {
    borderRadius: 4,
  },
  spacing: 8,
};

const lightThemeOptions: ThemeOptions = {
  palette: {
    mode: 'light',
    common: {
      white: themeConfig.WHITE_COLOR,
      black: themeConfig.BLACK_COLOR,
    },
    hover: {
      main: themeConfig.HOVER_MAIN_COLOR,
    },
    primary: {
      main: themeConfig.PRIMARY_MAIN_COLOR,
    },
    secondary: {
      main: themeConfig.SECONDARY_MAIN_COLOR,
    },
    error: {
      main: themeConfig.VALIDATION_ERROR_COLOR,
    },
    success: {
      main: themeConfig.VALIDATION_MAIN_COLOR,
    },
    warning: {
      main: themeConfig.VALIDATION_SECONDARY_COLOR,
    },
    info: {
      main: themeConfig.PRIMARY_MAIN_COLOR,
    },
    text: {
      primary: themeConfig.TEXT_PRIMARY_COLOR,
      secondary: themeConfig.TEXT_SECONDARY_COLOR,
    },
    background: {
      default: themeConfig.WHITE_COLOR,
      paper: '#F5F5F5',
    },
  },
};

const darkThemeOptions: ThemeOptions = {
  palette: {
    mode: 'dark',
    common: {
      white: themeConfig.WHITE_COLOR,
      black: themeConfig.BLACK_COLOR,
    },
    hover: {
      main: themeConfig.HOVER_MAIN_COLOR,
    },
    primary: {
      main: themeConfig.PRIMARY_MAIN_COLOR,
    },
    secondary: {
      main: themeConfig.SECONDARY_MAIN_COLOR,
    },
    error: {
      main: themeConfig.VALIDATION_ERROR_COLOR,
    },
    success: {
      main: themeConfig.VALIDATION_MAIN_COLOR,
    },
    warning: {
      main: themeConfig.VALIDATION_SECONDARY_COLOR,
    },
    info: {
      main: themeConfig.PRIMARY_MAIN_COLOR,
    },
    text: {
      primary: themeConfig.PRIMARY_MAIN_COLOR,
      secondary: themeConfig.SECONDARY_MAIN_COLOR,
    },
    background: {
      default: '#151519',
      paper: '#24252B',
    },
  },
};

export const getAppTheme = (
  mode: typeof themeConfig.LIGHT_MODE_THEME | typeof themeConfig.DARK_MODE_THEME
): Theme => {
  const resolvedOptions = deepMerge(
    commonThemeOptions,
    mode === themeConfig.DARK_MODE_THEME ? darkThemeOptions : lightThemeOptions
  );
  let theme = createTheme(resolvedOptions);

  theme.components = deepMerge(theme.components || {}, {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: '4px',
          padding: '8px 16px',
        },
        containedPrimary: {
          '&:hover': {
            backgroundColor: theme.palette.hover.main,
          },
        },
        containedSecondary: {
          '&:hover': {
            backgroundColor: theme.palette.hover.main,
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: theme.palette.primary.main,
            },
            '&.Mui-focused fieldset': {
              borderColor: theme.palette.primary.main,
            },
            paddingRight: theme.typography.pxToRem(10),
            paddingLeft: theme.typography.pxToRem(10),
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main,
          },
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          '&.Mui-checked': {
            color: theme.palette.primary.main,
          },
        },
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: {
          '&.Mui-checked': {
            color: theme.palette.primary.main,
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: theme.typography.pxToRem(16),
        },
      },
    },
    MuiTable: {
      styleOverrides: {
        root: {
          borderCollapse: 'separate',
          borderSpacing: '0 4px',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: 'none',
          padding: theme.typography.pxToRem(16),
        },
        head: {
          backgroundColor: theme.palette.background.paper,
          fontWeight: 600,
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:nth-of-type(odd)': {
            backgroundColor: theme.palette.background.default,
          },
          '&:nth-of-type(even)': {
            backgroundColor: theme.palette.background.paper,
          },
          '&:hover': {
            backgroundColor: theme.palette.hover.main,
          },
        },
      },
    },
  });
  theme = responsiveFontSizes(theme);
  return theme;
};

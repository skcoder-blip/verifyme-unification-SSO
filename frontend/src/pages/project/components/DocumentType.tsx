import { Box, Paper, Typography } from '@mui/material';
import DocumentIcon from './icons/document';
import { themeConfig } from '../../../theme';

const DocumentType = ({
  documentType,
  description,
  ...props
}: {
  documentType: string;
  description: string;
}) => {
  return (
    <Box sx={{ display: 'inline-block' }}>
      <Box
        component={Paper}
        sx={{
          minWidth: '12rem',
          width: 'fit-content',
          height: '3rem',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '1.5rem 0.6rem',
          backgroundColor: themeConfig.WHITE_COLOR,
        }}
        {...props}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', padding: '1em' }}>
          <DocumentIcon />
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'left',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <Box>
            <Typography
              variant="body1"
              sx={{
                color: themeConfig.PRIMARY_MAIN_COLOR,
                fontWeight: '500',
              }}
            >
              {documentType}
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: themeConfig.TEXT_SECONDARY_COLOR }}
            >
              {description}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default DocumentType;

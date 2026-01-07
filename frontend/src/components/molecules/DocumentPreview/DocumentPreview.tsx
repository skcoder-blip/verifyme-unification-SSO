import { Box, Checkbox, Paper, Stack, Typography, styled } from '@mui/material';
import React from 'react';
import DoneIcon from '@mui/icons-material/Done';

interface DocumentPreviewProps {
  doctype: string;
  imageUrl: string;
  pageNumber: number;
  state: 'pending' | 'verified';
  isSelected: boolean;
  isActive: boolean;
  onStateChange: (newState: 'pending' | 'verified') => void;
  onSelectionChange: (isSelected: HTMLInputElement) => void;
  onClick: () => void;
  documentActionPreview: boolean;
  pageVerified: boolean;
  rotation: number;
}

const PreviewContainer = styled(Paper)<{ isActive: boolean }>(
  ({ theme, isActive }) => ({
    width: 200,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    cursor: 'pointer',
    boxShadow: isActive ? `0 0 0 8px ${theme.palette.primary.light}` : 'none',
  })
);

const DocTypeHeader = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.grey[800],
  color: theme.palette.common.white,
  padding: theme.spacing(0.5, 1),
}));

const ImageWrapper = styled(Box)<{
  state: 'pending' | 'verified';
  isActive: boolean;
}>(({ isActive }) => ({
  position: 'relative',
  borderLeft: `4px solid ${isActive ? '#DDE0F1' : '#DDE0F1'}`,
  borderRight: `4px solid ${isActive ? '#DDE0F1' : '#DDE0F1'}`,
  borderBottom: `4px solid ${isActive ? '#DDE0F1' : '#DDE0F1'}`,
}));

const CheckboxWrapper = styled(Box)({
  position: 'absolute',
  top: 5,
  right: 2,
  zIndex: 1,
});

const ImagePreview = styled('img')({
  width: '100%',
  height: '100%',
  display: 'block',
});

const PageNumber = styled(Typography)<{ isActive: boolean }>(
  ({ theme, isActive }) => ({
    backgroundColor: isActive ? theme.palette.primary.main : 'none',
    color: isActive ? theme.palette.common.white : theme.palette.common.black,
    width: '24px',
    height: '24px',
    marginTop: '0.5rem',
    borderRadius: '10%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '0.875rem',
    fontWeight: '700',
  })
);

const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  doctype,
  imageUrl,
  pageNumber,
  state,
  isActive,
  onSelectionChange,
  onClick,
  isSelected,
  documentActionPreview,
  pageVerified,
  rotation,
}) => {
  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    event.stopPropagation();
    onSelectionChange(event.target);
  };

  return (
    <Box sx={{ width: '125px' }}>
      <PreviewContainer
        isActive={isActive}
        onClick={onClick}
        sx={{ width: documentActionPreview ? '100px' : '125px' }}
      >
        <DocTypeHeader>
          <Typography variant="caption">{doctype}</Typography>
        </DocTypeHeader>
        <ImageWrapper state={state} isActive={isActive}>
          <CheckboxWrapper>
            <Checkbox
              checked={isSelected}
              onChange={handleCheckboxChange}
              color="secondary"
              size="small"
              onClick={(e) => e.stopPropagation()}
            />
          </CheckboxWrapper>
          <ImagePreview
            src={imageUrl}
            alt={`Page ${pageNumber}`}
            sx={{
              transform: `rotate(${rotation}deg)`,
            }}
          />
          {pageVerified && (
            <div
              style={{
                position: 'absolute',
                top: '40%',
                right: '35%',
              }}
            >
              <DoneIcon fontSize="large" color="success" />
            </div>
          )}
        </ImageWrapper>
      </PreviewContainer>
      <Stack justifyContent={'center'} alignItems={'center'}>
        <PageNumber isActive={isActive}>{pageNumber}</PageNumber>
      </Stack>
    </Box>
  );
};

export default DocumentPreview;

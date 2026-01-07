import React, { useRef, useEffect } from 'react';
import { Box, Typography, styled } from '@mui/material';
// ToggleButton,
//   ToggleButtonGroup,
//   IconButton,
//   Popover,
// import FormatBoldIcon from '@mui/icons-material/FormatBold';
// import FormatItalicIcon from '@mui/icons-material/FormatItalic';
// import StrikethroughSIcon from '@mui/icons-material/StrikethroughS';
// import MoreHorizIcon from '@mui/icons-material/MoreHoriz';

interface RichTextEditorProps {
  onChange?: (content: string) => void;
  placeholder?: string;
  reset: boolean;
}

const StyledContentEditable = styled('div')(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  borderTop: 'none',
  borderBottomLeftRadius: theme.shape.borderRadius,
  borderBottomRightRadius: theme.shape.borderRadius,
  minHeight: '100px',
  padding: theme.spacing(1),
  '&:focus': {
    outline: 'none',
  },
}));

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  onChange,
  placeholder = 'Enter Description',
  reset,
}) => {
  // const [formats] = useState<string[]>([]);
  const contentRef = useRef<HTMLDivElement>(null);
  // const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  // const handleFormat = (
  //   event: React.MouseEvent<HTMLElement>,
  //   newFormats: string[]
  // ) => {
  //   setFormats(newFormats);
  //   document.execCommand(newFormats[newFormats.length - 1]);
  // };

  const handleChange = () => {
    if (onChange && contentRef.current) {
      onChange(contentRef.current.innerHTML);
    }
  };

  // const handleMoreClick = (event: React.MouseEvent<HTMLButtonElement>) => {
  //   setAnchorEl(event.currentTarget);
  // };

  // const handleMoreClose = () => {
  //   setAnchorEl(null);
  // };

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.innerHTML = '';
    }
  }, [reset]);

  // const open = Boolean(anchorEl);

  return (
    <Box>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
        {placeholder}
      </Typography>
      <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
        {/* <ToggleButtonGroup
          value={formats}
          // onChange={handleFormat}
          aria-label="text formatting"
          size="small"
          sx={{ visibility: 'hidden' }}
        >
          <ToggleButton value="bold" aria-label="bold">
            <FormatBoldIcon />
          </ToggleButton>
          <ToggleButton value="italic" aria-label="italic">
            <FormatItalicIcon />
          </ToggleButton>
          <ToggleButton value="strikethrough" aria-label="strikethrough">
            <StrikethroughSIcon />
          </ToggleButton>
          <IconButton onClick={handleMoreClick}>
            <MoreHorizIcon />
          </IconButton>
        </ToggleButtonGroup>
        <Popover
          open={open}
          anchorEl={anchorEl}
          onClose={handleMoreClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}
        >
          <Typography sx={{ p: 2 }}>
            Additional options would go here
          </Typography>
        </Popover> */}
        <StyledContentEditable
          ref={contentRef}
          contentEditable
          onInput={handleChange}
          suppressContentEditableWarning={true}
          role="textbox"
          aria-multiline="true"
        />
      </Box>
    </Box>
  );
};

export default RichTextEditor;

import Typography from '@mui/material/Typography';
import { themeConfig } from '../../../theme';
// import { Tags } from '../types';

const FileMetaTagPanel = ({
  fileMetaTag,
}: {
  fileMetaTag: Record<string, string>;
}) => {
  return (
    <div style={{ margin: '16px' }}>
      <Typography
        color={themeConfig.PRIMARY_MAIN_COLOR}
        variant="subtitle1"
        sx={{ textDecoration: 'underline' }}
      >
        File Metadata
      </Typography>
      {Object.keys(fileMetaTag).length
        ? Object.keys(fileMetaTag).map((item) => (
            <div key={item} style={{ display: 'flex' }}>
              <Typography sx={{ marginTop: '5px' }}>{item}: </Typography>
              <Typography sx={{ marginTop: '5px', marginLeft: '0.5rem' }}>
                {fileMetaTag[item]}
              </Typography>
            </div>
          ))
        : ''}
    </div>
  );
};

export default FileMetaTagPanel;

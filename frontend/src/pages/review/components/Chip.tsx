// import { Theme } from '@mui/material';
import { makeStyles, createStyles } from '@mui/styles';
import Typography from '@mui/material/Typography';

type StatusType = 'inProgress' | 'completed' | 'pending' | 'mark_for_review';

interface IChipProps {
  mode: StatusType;
}

const ColorComboBasedOnTitle = {
  inProgress: {
    backgroundColor: `#EDEDFC`,
    color: '#023EA1',
    title: 'In Progress',
  },
  completed: {
    backgroundColor: '#DBF2DB',
    color: '#038200',
    title: 'Completed',
  },
  pending: {
    backgroundColor: '#FBEEDD',
    color: '#894C03',
    title: 'Pending',
  },
  mark_for_review: {
    backgroundColor: '#FBEEDD',
    color: '#894C03',
    title: 'Mark For Review',
  },
};

const useStyles = makeStyles(() =>
  createStyles({
    root: {
      padding: '8px',
      borderRadius: '12px',
      // width: '150px',
      height: '21px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    },
  })
);

const Chip = ({ mode }: IChipProps) => {
  const classes = useStyles();
  return (
    <div
      style={{
        backgroundColor: ColorComboBasedOnTitle[mode]['backgroundColor'],
        color: ColorComboBasedOnTitle[mode]['color'],
      }}
      className={classes.root}
    >
      <Typography
        variant="subtitle2"
        sx={{
          fontSize: '12px',
          lineHeight: '24px',
          fontWeight: '500',
        }}
      >
        {ColorComboBasedOnTitle[mode]['title']}
      </Typography>
    </div>
  );
};

export default Chip;

import './loader.css'; // Import the CSS file

const Loader = ({ size = 'large' }: { size?: 'large' | 'small' }) => {
  return <div className={size === 'large' ? 'loader' : 'loader'}></div>;
};

export default Loader;

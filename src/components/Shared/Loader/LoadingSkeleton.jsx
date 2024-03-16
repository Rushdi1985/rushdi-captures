import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Skeleton from "@mui/material/Skeleton";
import PropTypes from "prop-types";

const MediaItem = ({ width, height, imageHeight, textLines }) => {
  return (
    <Box
      sx={{
        width: {
          lg: width,
          xs: 1000,
        },
        height,
        overflow: "hidden",
        marginRight: 0.5,
        my: 5,
      }}
    >
      <Skeleton variant="rectangular" width={"100%"} height={imageHeight} />
      <Box sx={{ pt: 0.5 }}>
        <Skeleton width="60%" />
        {Array.from(new Array(textLines)).map((_, index) => (
          <Skeleton key={index} width={"100%"} />
        ))}
      </Box>
    </Box>
  );
};

const LoadingSkeleton = ({
  loading,
  itemCount,
  width,
  imageHeight,
  textLines,
}) => {
  return loading ? (
    <Grid container wrap={"wrap"} justifyContent="center" gap={10}>
      {Array.from(new Array(itemCount)).map((_, index) => (
        <MediaItem
          key={index}
          width={width}
          imageHeight={imageHeight || 280}
          textLines={textLines || 3}
        />
      ))}
    </Grid>
  ) : null;
};

LoadingSkeleton.propTypes = {
  loading: PropTypes.bool,
  itemCount: PropTypes.number.isRequired,
  width: PropTypes.string,
  imageHeight: PropTypes.number,
  textLines: PropTypes.number,
};

export default LoadingSkeleton;

import { useState, useRef, useEffect } from 'react';
import {
  Stage,
  Layer,
  Rect,
  Image as KonvaImage,
  Transformer,
} from 'react-konva';
import useImage from 'use-image';
import { useDispatch } from 'react-redux';
import { Stage as KonvaStage } from 'konva/lib/Stage';
import { updateFieldBoundingBox } from '../../../store/Slice/reviewDocumentDetailsSlice';

const Rectangle = ({
  shapeProps,
  isSelected,
  onSelect,
  onChange,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  shapeProps: any;
  isSelected: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSelect: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange: any;
}) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const shapeRef = useRef<any>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const trRef = useRef<any>();

  useEffect(() => {
    if (isSelected) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  return (
    <>
      <Rect
        onClick={onSelect}
        onTap={onSelect}
        ref={shapeRef}
        {...shapeProps}
        draggable
        onDragEnd={(e) => {
          onChange({
            ...shapeProps,
            x: e.target.x(),
            y: e.target.y(),
          });
        }}
        onTransformEnd={() => {
          // transformer is changing scale of the node
          // and NOT its width or height
          // but in the store we have only width and height
          // to match the data better we will reset scale on transform end
          const node = shapeRef.current;
          const scaleX = node.scaleX();
          const scaleY = node.scaleY();

          // we will reset it back
          node.scaleX(1);
          node.scaleY(1);
          onChange({
            ...shapeProps,
            x: node.x(),
            y: node.y(),
            // set minimal value
            width: Math.max(5, node.width() * scaleX),
            height: Math.max(node.height() * scaleY),
          });
        }}
      />
      {isSelected && (
        <Transformer
          ref={trRef}
          flipEnabled={false}
          boundBoxFunc={(oldBox, newBox) => {
            // limit resize
            if (Math.abs(newBox.width) < 5 || Math.abs(newBox.height) < 5) {
              return oldBox;
            }
            return newBox;
          }}
        />
      )}
    </>
  );
};

const percentageToScale = (percentage: number) => {
  return percentage / 100;
};

const degreesToRadians = (degrees: number) => (degrees * Math.PI) / 180;

const calculateRotateImage = (
  width: number,
  height: number,
  rotation: number
) => {
  const radians = degreesToRadians(rotation);
  const rotatedWidth =
    Math.abs(width * Math.cos(radians)) + Math.abs(height * Math.sin(radians));
  const rotatedHeight =
    Math.abs(width * Math.sin(radians)) + Math.abs(height * Math.cos(radians));
  return { rotatedWidth, rotatedHeight };
};

const KonvaCanvas = ({
  isDrawingMode,
  setIsDrawingMode,
  fieldsCoordinates,
  selectedPage,
  documentDetails,
  zoom,
  isCollectionViewOpen,
  imageUrl,
  rotation,
  canvasHeight,
}: {
  isDrawingMode: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fieldsCoordinates: any | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  selectedPage: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  documentDetails: any;
  zoom: number;
  isCollectionViewOpen: boolean;
  imageUrl: string;
  rotation: number;
  setIsDrawingMode: (value: boolean) => void;
  canvasHeight: number;
}) => {
  const dispatch = useDispatch();
  const [image] = useImage(imageUrl);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [rectangles, setRectangles] = useState<Record<string, any> | null>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    fill: '',
    stroke: 'blue',
    strokeWidth: 2,
    id: 'inital1',
  });
  const [zoomScale, setZoomScale] = useState(1);
  const [selectedRectId, setSelectedRectId] = useState<string | null>(null);
  const [canvasSize, setCanvasSize] = useState<{
    width: number;
    height: number;
  }>({ width: 0, height: 0 });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [newRect, setNewRect] = useState<any>(null);
  const stageRef = useRef<KonvaStage | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [imageWidthAndHeight, setImageWidthAndHeight] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedRectId(null);
      }
    };
    window.addEventListener('keydown', handleEsc);

    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleScrollToBoundingBox = () => {
    const stage = stageRef.current;
    const container = document.getElementById('canvasContainer');

    if (!stage || !container || !rectangles) return;

    const zoomScale = stage.scaleX(); // Assuming uniform scaling (scaleX === scaleY)

    // Center the bounding box in the container
    const scrollLeft =
      rectangles.x * zoomScale +
      (rectangles.width * zoomScale) / 2 - // Center of the bounding box (scaled)
      container.clientWidth / 2; // Offset to center in the viewport

    const scrollTop =
      rectangles.y * zoomScale +
      (rectangles.height * zoomScale) / 2 - // Center of the bounding box (scaled)
      container.clientHeight / 2; // Offset to center in the viewport

    container.scrollTo({
      left: scrollLeft,
      top: scrollTop,
      behavior: 'smooth', // Smooth scrolling for better UX
    });
  };

  useEffect(() => {
    handleScrollToBoundingBox();
  }, [rectangles]); // Run on mount

  useEffect(() => {
    setZoomScale(() => percentageToScale(zoom));
  }, [zoom]);

  useEffect(() => {
    if (fieldsCoordinates !== null && stageRef.current) {
      // const stage = stageRef.current;
      if (fieldsCoordinates.type !== 'collection-row') {
        if (fieldsCoordinates.qc_updated_bbox) {
          const coordinates = fieldsCoordinates.qc_updated_bbox;
          const fieldRectangle = {
            x: coordinates[0],
            y: coordinates[1],
            width: coordinates[2],
            height: coordinates[3],
            fill: '',
            stroke: 'blue',
            strokeWidth: 2,
            id: 'inital1',
          };
          setRectangles(fieldRectangle);
          document
            .querySelector('#canvasContainer')
            ?.scrollTo(
              coordinates[0],
              coordinates[1] + coordinates[3] * zoomScale
            );
          return;
        }
        setRectangles(null);
      } else {
        if (fieldsCoordinates.type === 'collection-row') {
          if (fieldsCoordinates.row_coordinates.length) {
            const coordinates = fieldsCoordinates.row_coordinates[0];
            console.log(coordinates);
            const fieldRectangle = {
              x: coordinates[0],
              y: coordinates[1],
              width: coordinates[2],
              height: coordinates[3],
              fill: '',
              stroke: 'blue',
              strokeWidth: 2,
              id: 'inital1',
            };
            setRectangles(fieldRectangle);
            document
              .querySelector('#canvasContainer')
              ?.scrollTo(
                coordinates[0],
                coordinates[1] + coordinates[3] * zoomScale
              );
            return;
          }
          setRectangles(null);
        }
      }
      return;
    }
    setRectangles({
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      fill: '',
      stroke: 'blue',
      strokeWidth: 2,
      id: 'inital1',
    });
  }, [fieldsCoordinates]);

  useEffect(() => {
    if (image) {
      const { rotatedWidth, rotatedHeight } = calculateRotateImage(
        image.width,
        image.height,
        rotation
      );
      console.log(rotatedWidth, rotatedHeight);
      console.log(
        rotatedWidth * (zoomScale > 1 ? zoomScale : 1),
        rotatedHeight * (zoomScale > 1 ? zoomScale : 1)
      );
      setImageWidthAndHeight({ width: rotatedWidth, height: rotatedHeight });
      setCanvasSize({
        width: rotatedWidth * (zoomScale > 1 ? zoomScale : 1),
        height: rotatedHeight * (zoomScale > 1 ? zoomScale : 1),
      });
    }
  }, [image, zoomScale, rotation]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getRelativePointerPosition = (stage: any) => {
    const transform = stage.getAbsoluteTransform().copy();
    transform.invert();
    const pos = stage.getPointerPosition();
    return transform.point(pos);
  };

  // Drawing bounding box
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleMouseDown = (e: any) => {
    const isOnShape = e.target.hasName('shape');
    if (!isOnShape) {
      setSelectedRectId(null);
      if (newRect) return;
      const stage = stageRef.current;
      const { x, y } = getRelativePointerPosition(stage);
      setNewRect({
        x,
        y,
        width: 0,
        height: 0,
        key: `rect_1`,
        fill: '',
        stroke: 'blue',
        strokeWidth: 2,
      });
    }
  };

  const handleMouseMove = () => {
    if (!newRect || !isDrawingMode) return;
    const stage = stageRef.current;
    const { x, y } = getRelativePointerPosition(stage);
    setNewRect({
      ...newRect,
      width: x - newRect.x,
      height: y - newRect.y,
    });
  };

  const handleMouseUp = () => {
    if (newRect && isDrawingMode) {
      setRectangles((prev) => ({
        ...prev,
        x: newRect.x,
        y: newRect.y,
        width: newRect.width,
        height: newRect.height,
      }));
      dispatch(
        updateFieldBoundingBox({
          focusFieldDetails: fieldsCoordinates,
          selectedPageDetails: selectedPage,
          documentDetails: documentDetails,
          boundingBoxUpdate: [
            newRect.x,
            newRect.y,
            newRect.width,
            newRect.height,
          ],
        })
      );
      setNewRect(null);
      setIsDrawingMode(false);
    }
  };

  return (
    <div ref={containerRef}>
      <div>
        {image && (
          <Stage
            width={image ? canvasSize?.width : 650}
            height={image ? canvasSize?.height : 600}
            scaleX={zoomScale}
            scaleY={zoomScale}
            style={{
              overflowX: 'scroll',
              height: isCollectionViewOpen
                ? canvasHeight === 73
                  ? `${canvasHeight - 5}vh`
                  : `${canvasHeight - 2}vh`
                : '70vh',
            }}
            id="canvasContainer"
            ref={stageRef}
            onMouseDown={isDrawingMode ? handleMouseDown : () => {}}
            onMouseMove={isDrawingMode ? handleMouseMove : () => {}}
            onMouseUp={isDrawingMode ? handleMouseUp : () => {}}
          >
            <Layer>
              <KonvaImage
                image={image}
                x={imageWidthAndHeight.width} // Set pivot point to center
                y={imageWidthAndHeight.height}
                offsetX={
                  rotation === 90 || rotation === 180 || rotation === 270
                    ? rotation === 180
                      ? 0
                      : rotation === 90
                        ? imageWidthAndHeight.height
                        : 0
                    : imageWidthAndHeight.width
                }
                offsetY={
                  rotation === 90 || rotation === 180 || rotation === 270
                    ? rotation === 180
                      ? 0
                      : rotation === 90
                        ? 0
                        : imageWidthAndHeight.width
                    : imageWidthAndHeight.height
                }
                rotation={rotation}
              />
              {rectangles && (
                <Rectangle
                  key={rectangles.id}
                  shapeProps={rectangles}
                  isSelected={rectangles.id === selectedRectId}
                  onSelect={() => {
                    setSelectedRectId(rectangles.id);
                  }}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  onChange={(newAttrs: any) => {
                    setRectangles(newAttrs);
                    dispatch(
                      updateFieldBoundingBox({
                        focusFieldDetails: fieldsCoordinates,
                        selectedPageDetails: selectedPage,
                        documentDetails: documentDetails,
                        boundingBoxUpdate: [
                          newAttrs.x,
                          newAttrs.y,
                          newAttrs.width,
                          newAttrs.height,
                        ],
                      })
                    );
                  }}
                />
              )}
              {newRect && (
                <Rect
                  x={newRect.x}
                  y={newRect.y}
                  width={newRect.width}
                  height={newRect.height}
                  stroke="blue"
                />
              )}
            </Layer>
          </Stage>
        )}
      </div>
    </div>
  );
};

export default KonvaCanvas;
